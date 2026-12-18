/* 아침 한판(팀게임) 서버 — 방 하나가 Durable Object 하나(TeamRoom).
 * 참가자 폰은 웹소켓으로 방에 붙어 있고, 방이 점수를 모아 모두에게 알려 준다. 규칙 계산은 teamgame-core.js.
 * 주소: POST /api/tg/new (방 만들기, 로그인 필요) · GET /api/tg/me · GET /api/tg/info?room= · GET /api/tg/ws (웹소켓) */
import { DurableObject } from 'cloudflare:workers';
import { activeUser } from './api.js';
import * as core from './teamgame-core.js';

const ROOM_IDLE_MS = 3 * 3600000;  // 3시간 조용하면 방 번호를 다시 쓸 수 있음
const LIVE_EVERY_MS = 400;         // 게임 중 팀 점수 알림 간격
const SAVE_EVERY_MS = 3000;        // 게임 중 점수 임시 저장 간격
const MAX_MSG_CHARS = 300;
const STALE_MS = 70000;            // 이만큼 ping 이 없으면 자리 비움으로 봄 (폰은 25초마다 보냄)
const CODE_TRIES = 8;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
const fail = (msg, status = 400) => json({ ok: false, error: msg }, status);

function clean(s, max) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max);
}

export class TeamRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.room = null;
    this.lastLive = 0;
    this.lastSave = 0;
    this.liveTimer = null;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => { this.room = (await ctx.storage.get('room')) || null; });
  }

  alive(now) {
    return !!this.room && now - this.room.touchedAt < ROOM_IDLE_MS;
  }

  async save() {
    this.lastSave = Date.now();
    await this.ctx.storage.put('room', this.room);
  }

  send(ws, data) {
    try { ws.send(JSON.stringify(data)); } catch (e) { /* 이미 끊긴 폰 */ }
  }

  broadcast(data) {
    const text = JSON.stringify(data);
    for (const ws of this.ctx.getWebSockets()) {
      try { ws.send(text); } catch (e) { /* 이미 끊긴 폰 */ }
    }
  }

  /* 폰이 꺼지거나 인터넷이 끊겨도 "끊겼다"는 신호가 안 올 때가 있다.
   * 폰은 25초마다 ping 을 보내므로, 70초 넘게 소식이 없는 사람은 자리 비움으로 바꿔 팀 평균에서 뺀다 */
  sweep(now) {
    let changed = false;
    for (const [pid, p] of Object.entries(this.room.players)) {
      if (!p.on) continue;
      const fresh = this.ctx.getWebSockets(pid + '|player').some((ws) => {
        const at = (ws.deserializeAttachment() || {}).at || 0;
        const ping = this.ctx.getWebSocketAutoResponseTimestamp(ws);
        return ws.readyState === 1 && now - Math.max(at, ping ? ping.getTime() : 0) < STALE_MS;
      });
      if (!fresh && core.setOnline(this.room, pid, false)) changed = true;
    }
    return changed;
  }

  /* 팀 현황 알림: 너무 자주 보내지 않되(0.4초 간격), 마지막 변화는 반드시 한 번 더 보낸다 */
  queueLive(now) {
    const wait = LIVE_EVERY_MS - (now - this.lastLive);
    if (wait <= 0) {
      this.lastLive = now;
      this.broadcast(core.liveView(this.room, now));
      return;
    }
    if (this.liveTimer) return;
    this.liveTimer = setTimeout(() => {
      this.liveTimer = null;
      if (!this.room || this.room.phase !== 'play') return;
      this.lastLive = Date.now();
      core.refresh(this.room, this.lastLive);
      this.broadcast(core.liveView(this.room, this.lastLive));
    }, wait);
  }

  async fetch(request) {
    const url = new URL(request.url);
    const now = Date.now();
    if (url.pathname === '/init') {
      if (this.alive(now)) return fail('쓰는 중인 방 번호예요.', 409);
      const b = await request.json();
      // 오래된 방 번호를 다시 쓸 때: 예전 방에 붙어 있던 폰은 모두 내보낸다
      for (const old of this.ctx.getWebSockets()) {
        this.send(old, { t: 'bye', why: '방이 끝났어요.' });
        try { old.close(4002, 'room closed'); } catch (e) { /* 이미 닫힘 */ }
      }
      this.room = core.newRoom(b.code, b.hostPid, b.hostName, now);
      await this.save();
      return json({ ok: true });
    }
    if (url.pathname === '/info') {
      return json({ ok: true, exists: this.alive(now), host: this.alive(now) ? this.room.hostName : '' });
    }
    if (url.pathname !== '/ws' || request.headers.get('Upgrade') !== 'websocket') return fail('없는 주소예요.', 404);
    if (!this.alive(now)) return fail('없는 방이에요. 방 번호를 확인해 주세요.', 404);

    const pid = request.headers.get('X-TG-Pid');
    const name = decodeURIComponent(request.headers.get('X-TG-Name') || '');
    const bonbu = decodeURIComponent(request.headers.get('X-TG-Bonbu') || '');
    const isHost = pid === this.room.hostPid;
    // 큰 화면(TV·PC)은 진행자만. 참가자로 세지 않고 보기·진행만 한다
    const role = request.headers.get('X-TG-Role') === 'screen' && isHost ? 'screen' : 'player';
    if (role === 'player') {
      const r = core.join(this.room, pid, { name, bonbu }, now);
      if (r.error) return fail(r.error, 409);
    }
    const tag = pid + '|' + role;
    // 같은 기기에서 다시 들어온 것만 예전 연결을 끊는다 (PC로 진행하면서 폰으로 같이 뛸 수 있게)
    const dev = request.headers.get('X-TG-Dev') || '';
    for (const old of this.ctx.getWebSockets(tag)) {
      if (((old.deserializeAttachment() || {}).dev || '') !== dev) continue;
      this.send(old, { t: 'bye', why: '다른 화면에서 다시 들어왔어요.' });
      try { old.close(4001, 'replaced'); } catch (e) { /* 이미 닫힘 */ }
    }
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1], [tag]);
    pair[1].serializeAttachment({ pid, role, dev, at: now });
    this.sweep(now);
    this.send(pair[1], { t: 'hello', no: role === 'player' ? this.room.players[pid].no : 0, host: isHost, role });
    await this.save();
    this.broadcast(core.view(this.room, now));
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  async webSocketMessage(ws, raw) {
    if (!this.room || typeof raw !== 'string' || raw.length > MAX_MSG_CHARS) return;
    let msg;
    try { msg = JSON.parse(raw); } catch (e) { return; }
    if (!msg || typeof msg.t !== 'string') return;
    const { pid, role } = ws.deserializeAttachment() || {};
    if (!pid) return;
    const now = Date.now();
    // 자리 비움으로 바뀌었던 사람이 다시 누르면 바로 참가자로 되돌린다
    if (role === 'player') core.setOnline(this.room, pid, true);

    if (core.finishIfDue(this.room, now)) {
      await this.save();
      this.broadcast(core.view(this.room, now));
    }
    if (msg.t === 'score') {
      if (!core.submitScore(this.room, pid, msg.v, now)) return;
      this.queueLive(now);
      if (now - this.lastSave >= SAVE_EVERY_MS) await this.save();
      return;
    }
    if (msg.t === 'run') {
      if (!core.submitRun(this.room, pid, msg.n, now)) return;
      this.queueLive(now);
      if (now - this.lastSave >= SAVE_EVERY_MS) await this.save();
      return;
    }
    if (msg.t === 'pick') {
      if (!core.submitPick(this.room, pid, msg.q, msg.a, now)) return;
      core.refresh(this.room, now);
      this.queueLive(now);
      if (now - this.lastSave >= SAVE_EVERY_MS) await this.save();
      return;
    }
    // 눈치게임·이어달리기: 폰들이 "지금 상황 알려 줘"를 보낸다 → 그때 계산해 모두에게 알림
    if (msg.t === 'peek') {
      if (core.refresh(this.room, now)) this.queueLive(now);
      return;
    }
    if (msg.t === 'start') this.sweep(now);
    const r = core.action(this.room, pid, msg, now);
    if (r.error) return this.send(ws, { t: 'error', error: r.error });
    if (this.room.phase === 'play' && this.room.game) {
      await this.ctx.storage.setAlarm(this.room.game.endAt + core.GRACE_MS + 50);
    }
    await this.save();
    this.broadcast(core.view(this.room, now));
  }

  /* 게임 시간이 끝나면 아무도 점수를 안 보내도 결과로 넘어가게 */
  async alarm() {
    if (!this.room) return;
    const now = Date.now();
    if (core.finishIfDue(this.room, now)) {
      await this.save();
      this.broadcast(core.view(this.room, now));
    } else if (this.room.phase === 'play' && this.room.game) {
      await this.ctx.storage.setAlarm(this.room.game.endAt + core.GRACE_MS + 50);
    }
  }

  async webSocketClose(ws) {
    await this.left(ws);
  }

  async webSocketError(ws) {
    await this.left(ws);
  }

  async left(ws) {
    const { pid, role } = ws.deserializeAttachment() || {};
    if (!this.room || !pid || role !== 'player') return;
    const others = this.ctx.getWebSockets(pid + '|player').filter((w) => w !== ws && w.readyState === 1);
    if (others.length) return;
    if (core.setOnline(this.room, pid, false)) {
      await this.save();
      this.broadcast(core.view(this.room, Date.now()));
    }
  }
}

function roomStub(env, code) {
  return env.ROOMS.get(env.ROOMS.idFromName('room-' + code));
}

async function me(request, env) {
  const id = await activeUser(request, env, true);
  if (!id) return null;
  const u = await env.DB.prepare('SELECT name, bonbu FROM users WHERE id = ?').bind(id).first();
  return u ? { id, name: clean(u.name, 12), bonbu: clean(u.bonbu, 20) } : null;
}

async function newRoom(request, env, url) {
  if (request.headers.get('Origin') !== url.origin) return fail('잘못된 요청이에요.', 403);
  const user = await me(request, env);
  if (!user) return fail('방은 스영툴에 로그인한 분만 만들 수 있어요.', 401);
  for (let i = 0; i < CODE_TRIES; i++) {
    const code = String(1000 + Math.floor(Math.random() * 9000));
    const r = await roomStub(env, code).fetch('https://room/init', {
      method: 'POST', body: JSON.stringify({ code, hostPid: 'u' + user.id, hostName: user.name }),
    });
    if (r.ok) return json({ ok: true, code });
  }
  return fail('지금 방이 너무 많아요. 잠시 뒤 다시 눌러 주세요.', 503);
}

async function connect(request, env, url) {
  if (request.headers.get('Upgrade') !== 'websocket') return fail('잘못된 요청이에요.', 426);
  // 다른 사이트가 내 로그인으로 몰래 붙지 못하게 같은 주소에서 온 연결만
  if (request.headers.get('Origin') !== url.origin) return fail('잘못된 요청이에요.', 403);
  const code = url.searchParams.get('room') || '';
  if (!/^\d{4}$/.test(code)) return fail('방 번호 4자리를 확인해 주세요.');
  const user = await me(request, env);
  let pid;
  let name;
  if (user) {
    pid = 'u' + user.id;
    name = user.name;
  } else {
    // 로그인 안 한 손님: 이 폰이 정한 임시 번호 + 직접 적은 이름
    const guest = url.searchParams.get('pid') || '';
    name = clean(url.searchParams.get('name'), 12);
    if (!/^[a-f0-9]{16,32}$/.test(guest) || !name) return fail('이름을 넣어 주세요.');
    pid = 'g' + guest;
  }
  const headers = new Headers({
    Upgrade: 'websocket',
    'X-TG-Pid': pid,
    'X-TG-Name': encodeURIComponent(name),
    'X-TG-Bonbu': encodeURIComponent(user ? user.bonbu : ''),
    'X-TG-Dev': /^[a-f0-9]{16}$/.test(url.searchParams.get('dev') || '') ? url.searchParams.get('dev') : '',
    'X-TG-Role': url.searchParams.get('role') === 'screen' ? 'screen' : 'player',
  });
  return roomStub(env, code).fetch('https://room/ws', { headers });
}

export async function handleTeamGame(request, env, path) {
  const url = new URL(request.url);
  if (!env.ROOMS) return fail('팀게임 서버가 아직 준비되지 않았어요.', 503);
  if (request.method === 'GET' && path === '/api/tg/me') {
    const user = await me(request, env);
    return json({ ok: true, login: !!user, name: user ? user.name : '', bonbu: user ? user.bonbu : '' });
  }
  if (request.method === 'GET' && path === '/api/tg/info') {
    const code = url.searchParams.get('room') || '';
    if (!/^\d{4}$/.test(code)) return fail('방 번호 4자리를 확인해 주세요.');
    return roomStub(env, code).fetch('https://room/info');
  }
  if (request.method === 'POST' && path === '/api/tg/new') return newRoom(request, env, url);
  if (request.method === 'GET' && path === '/api/tg/ws') return connect(request, env, url);
  return fail('없는 주소예요.', 404);
}
