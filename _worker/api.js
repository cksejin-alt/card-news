/* 가입·로그인·관리자 승인 API (모두 JSON) */
import { newPinRecord, hashPin, sameText, makeSessionCookie, clearSessionCookie, sessionId, isAdminId } from './auth.js';
import { handleAsk } from './ask.js';
import { hqOf } from './hq.js';
import { rankMembers } from './usage-level.js';
import { HOME_TOOL } from './rules.js';

const MAX_FAILS = 5;
const LOCK_MINUTES = 10;
const CARRIERS = ['SKT', 'KT', 'LG U+', '알뜰폰'];

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra },
  });
}
const fail = (msg, status = 400) => json({ ok: false, error: msg }, status);

function clean(s, max) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max);
}

async function readBody(request) {
  try { return await request.json(); } catch (e) { return null; }
}

async function signup(request, env) {
  const b = await readBody(request);
  if (!b) return fail('입력 내용을 읽지 못했어요.');
  if (b.isFc !== true) return fail('메리츠화재 설계사만 가입할 수 있어요.');
  const id = clean(b.id, 9);
  const pin = String(b.pin || '');
  const name = clean(b.name, 20);
  const bonbu = hqOf(clean(b.bonbu, 30));   // 정해진 4개 본부 이름으로만 저장 (2026-12-17 사용자)
  const phone = clean(b.phone, 13).replace(/[^\d]/g, '');
  const carrier = clean(b.carrier, 10);
  if (!/^\d{9}$/.test(id)) return fail('사번은 숫자 9자리로 넣어 주세요.');
  if (!/^\d{4}$/.test(pin)) return fail('비밀번호는 숫자 4자리로 넣어 주세요.');
  if (name.length < 2) return fail('이름을 넣어 주세요.');
  if (!bonbu) return fail('본부를 천안본부·천안다솔본부·천안탑본부·천안가람본부 중에서 골라 주세요.');
  if (!/^01\d{8,9}$/.test(phone)) return fail('휴대폰 번호를 확인해 주세요.');
  if (!CARRIERS.includes(carrier)) return fail('통신사를 골라 주세요.');
  if (b.consent !== true) return fail('개인정보 수집·이용에 동의해 주세요.');

  const old = await env.DB.prepare('SELECT status FROM users WHERE id = ?').bind(id).first();
  if (old && (old.status === 'approved' || old.status === 'pending')) {
    return fail(old.status === 'approved' ? '이미 가입된 사번이에요. 로그인해 주세요.' : '이미 가입 신청한 사번이에요. 승인을 기다려 주세요.', 409);
  }
  const rec = await newPinRecord(pin);
  const now = Date.now();
  const status = isAdminId(env, id) ? 'approved' : 'pending';
  await env.DB.prepare(
    `INSERT INTO users (id, pin_hash, salt, name, bonbu, phone, carrier, status, fails, locked_until, created_at, approved_at, consent_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 0, 0, ?9, ?10, ?9)
     ON CONFLICT(id) DO UPDATE SET pin_hash=?2, salt=?3, name=?4, bonbu=?5, phone=?6, carrier=?7, status=?8,
       fails=0, locked_until=0, created_at=?9, approved_at=?10, consent_at=?9`
  ).bind(id, rec.hash, rec.salt, name, bonbu, phone, carrier, status, now, status === 'approved' ? now : null).run();
  return json({ ok: true, status });
}

async function login(request, env) {
  const b = await readBody(request);
  const id = clean(b && b.id, 9);
  const pin = String((b && b.pin) || '');
  if (!/^\d{9}$/.test(id) || !/^\d{4}$/.test(pin)) return fail('사번 9자리와 비밀번호 4자리를 넣어 주세요.');
  const u = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();
  const wrong = '사번 또는 비밀번호가 맞지 않아요.';
  if (!u) return fail(wrong, 401);
  const now = Date.now();
  if (u.locked_until > now) {
    const min = Math.ceil((u.locked_until - now) / 60000);
    return fail('비밀번호를 여러 번 틀려 ' + min + '분 동안 잠겼어요.', 429);
  }
  const ok = sameText(await hashPin(pin, u.salt), u.pin_hash);
  if (!ok) {
    const fails = u.fails + 1;
    const lock = fails >= MAX_FAILS ? now + LOCK_MINUTES * 60000 : 0;
    await env.DB.prepare('UPDATE users SET fails = ?, locked_until = ? WHERE id = ?')
      .bind(lock ? 0 : fails, lock, id).run();
    return fail(lock ? '비밀번호를 ' + MAX_FAILS + '번 틀려 ' + LOCK_MINUTES + '분 동안 잠겼어요.' : wrong + ' (' + fails + '/' + MAX_FAILS + ')', 401);
  }
  if (u.status === 'pending') return fail('가입 승인을 기다리는 중이에요. 승인되면 사용할 수 있어요.', 403);
  if (u.status === 'rejected') return fail('가입이 승인되지 않았어요. 관리자에게 문의해 주세요.', 403);
  if (u.status === 'reset') return fail('비밀번호가 초기화되었어요. 다시 가입해 주세요.', 403);
  await env.DB.prepare('UPDATE users SET fails = 0, locked_until = 0, last_login = ? WHERE id = ?').bind(now, id).run();
  return json({ ok: true }, 200, { 'Set-Cookie': await makeSessionCookie(env, id) });
}

async function requireAdmin(request, env) {
  const id = await sessionId(request, env);
  return id && isAdminId(env, id) ? id : null;
}

async function adminList(request, env) {
  if (!(await requireAdmin(request, env))) return fail('관리자만 볼 수 있어요.', 403);
  const { results } = await env.DB.prepare(
    'SELECT id, name, bonbu, phone, carrier, status, created_at, approved_at, last_login, locked_until FROM users ORDER BY created_at DESC'
  ).all();
  return json({ ok: true, users: results.map((u) => ({ ...u, hq: hqOf(u.bonbu) })) });
}

/* 사용 현황: 기간(오늘/7일/30일) 안에 누가 어떤 도구를 몇 번 열었는지. 첫 화면만 연 것은 사용으로 세지 않음 */
async function adminUsage(request, env) {
  if (!(await requireAdmin(request, env))) return fail('관리자만 볼 수 있어요.', 403);
  const days = Math.min(Math.max(parseInt(new URL(request.url).searchParams.get('days'), 10) || 7, 1), 90);
  // 한국 시간 기준 오늘 0시부터 거꾸로 days일
  const KST = 9 * 3600000;
  const todayStart = Math.floor((Date.now() + KST) / 86400000) * 86400000 - KST;
  const since = todayStart - (days - 1) * 86400000;
  const day = "date((ts + 32400000) / 1000, 'unixepoch')";
  const [people, tools, daily, members] = await env.DB.batch([
    env.DB.prepare(`SELECT user_id, SUM(tool <> ?2) n, SUM(tool = ?2) home, MAX(CASE WHEN tool <> ?2 THEN ts END) last,
      COUNT(DISTINCT CASE WHEN tool <> ?2 THEN ${day} END) days FROM visits WHERE ts >= ?1 GROUP BY user_id`).bind(since, HOME_TOOL),
    env.DB.prepare('SELECT user_id, tool, COUNT(*) n FROM visits WHERE ts >= ?1 AND tool <> ?2 GROUP BY user_id, tool').bind(since, HOME_TOOL),
    env.DB.prepare(`SELECT ${day} d, COUNT(*) n, COUNT(DISTINCT user_id) u FROM visits WHERE ts >= ?1 AND tool <> ?2 GROUP BY d ORDER BY d`).bind(since, HOME_TOOL),
    env.DB.prepare("SELECT id, name, bonbu, status, last_login FROM users WHERE status IN ('approved', 'pending')"),
  ]);
  const withHq = members.results.map((u) => ({ ...u, hq: hqOf(u.bonbu) }));
  const ranked = rankMembers(withHq.filter((u) => u.status === 'approved'), people.results, days, (id) => isAdminId(env, id));
  return json({
    ok: true, days, since, ...ranked, tools: tools.results, daily: daily.results,
    pending: withHq.filter((u) => u.status === 'pending'),
  });
}

const ACTIONS = {
  approve: "UPDATE users SET status='approved', approved_at=?2 WHERE id=?1",
  reject: "UPDATE users SET status='rejected' WHERE id=?1 AND ?2 > 0",
  unlock: 'UPDATE users SET fails=0, locked_until=0 WHERE id=?1 AND ?2 > 0',
  reset: "UPDATE users SET status='reset' WHERE id=?1 AND ?2 > 0",
  remove: 'DELETE FROM users WHERE id=?1 AND ?2 > 0',
};

async function adminAction(request, env) {
  const me = await requireAdmin(request, env);
  if (!me) return fail('관리자만 할 수 있어요.', 403);
  const b = await readBody(request);
  const id = clean(b && b.id, 9);
  const sql = ACTIONS[b && b.action];
  if (!sql || !/^\d{9}$/.test(id)) return fail('잘못된 요청이에요.');
  if (id === me && b.action !== 'unlock') return fail('내 계정은 여기서 바꿀 수 없어요.');
  await env.DB.prepare(sql).bind(id, Date.now()).run();
  return json({ ok: true });
}

/* 터치 퀘스트 입장권 (2026-12-14 사용자 "스영툴 회원가입한 아이디로 바로 등록되게 해서 별도 회원가입없이")
 * 로그인·승인된 설계사에게 "사번|이름|본부|만료" 글을 문지기만 가진 개인키(TQ_SIGN_KEY, wrangler secret)로 서명해 줌.
 * 터치 퀘스트 구글 서버는 공개키로 서명만 확인 → 비밀 열쇠를 구글 쪽에 둘 필요 없음. 5분 지나면 못 씀 */
const TQ_TICKET_MS = 5 * 60000;
let tqKey = null;
function b64urlBytes(buf) {
  let s = '';
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function tqTicket(request, env) {
  const id = await activeUser(request, env, true);
  if (!id) return fail('스영툴에 로그인해 주세요.', 401);
  if (!env.TQ_SIGN_KEY) return fail('입장권을 만들 수 없어요. 관리자에게 알려 주세요.', 503);
  const u = await env.DB.prepare('SELECT name, bonbu FROM users WHERE id = ?').bind(id).first();
  if (!u) return fail('스영툴에 로그인해 주세요.', 401);
  if (!tqKey) {
    tqKey = await crypto.subtle.importKey('jwk', JSON.parse(env.TQ_SIGN_KEY),
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  }
  const noBar = (s, n) => clean(s, n).replace(/\|/g, ' ');
  const payload = ['tq1', id, noBar(u.name, 20), noBar(u.bonbu, 30), Date.now() + TQ_TICKET_MS].join('|');
  const sig = b64urlBytes(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', tqKey, new TextEncoder().encode(payload)));
  return json({ ok: true, payload, sig });
}

/* 다른 사이트에서 몰래 보내는 요청 막기: 같은 주소에서 온 JSON 요청만 받음 */
function sameOrigin(request) {
  const origin = request.headers.get('Origin');
  const type = request.headers.get('Content-Type') || '';
  return origin === new URL(request.url).origin && type.startsWith('application/json');
}

export async function handleApi(request, env, path) {
  if (path === '/api/logout') {
    return new Response(null, { status: 302, headers: { Location: '/login', 'Set-Cookie': clearSessionCookie() } });
  }
  if (request.method === 'GET' && path === '/api/admin/users') return adminList(request, env);
  if (request.method === 'GET' && path === '/api/admin/usage') return adminUsage(request, env);
  if (request.method === 'GET' && path === '/api/tq-ticket') return tqTicket(request, env);
  if (request.method !== 'POST') return fail('잘못된 요청이에요.', 405);
  if (!sameOrigin(request)) return fail('잘못된 요청이에요.', 403);
  if (path === '/api/signup') return signup(request, env);
  if (path === '/api/login') return login(request, env);
  if (path === '/api/admin/action') return adminAction(request, env);
  // 보상 지식 'AI에게 질문하기': 지금도 승인된 회원만
  if (path === '/api/ask') {
    const me = await activeUser(request, env, true);
    if (!me) return fail('로그인이 필요해요.', 401);
    return handleAsk(request, env, me);
  }
  return fail('없는 주소예요.', 404);
}

/* 잠긴 화면 들어올 때: 쿠키가 맞고, 지금도 승인 상태인지 */
export async function activeUser(request, env, checkDb) {
  const id = await sessionId(request, env);
  if (!id) return null;
  if (!checkDb) return id;
  const u = await env.DB.prepare('SELECT status FROM users WHERE id = ?').bind(id).first();
  return u && u.status === 'approved' ? id : null;
}
