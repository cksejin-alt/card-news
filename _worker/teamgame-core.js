/* 아침 한판(팀게임) 방 규칙 — 서버 종류와 상관없는 순수 계산만 둔다.
 * 방 하나 = room 객체 하나. 누가 들어오고, 게임을 시작하고, 점수를 모아 팀 순위를 내는지 여기서 정한다.
 * (Cloudflare 쪽 연결은 teamgame.js, 시험은 tools/teamgame/core.test.mjs) */

export const TEAMS = [
  { emoji: '🔥', name: '불꽃', color: '#EF4444' },
  { emoji: '⚡', name: '번개', color: '#F59E0B' },
  { emoji: '🌊', name: '파도', color: '#3B82F6' },
  { emoji: '🍀', name: '클로버', color: '#10B981' },
  { emoji: '🚀', name: '로켓', color: '#8B5CF6' },
  { emoji: '⭐', name: '별빛', color: '#EC4899' },
  { emoji: '🌪️', name: '태풍', color: '#14B8A6' },
  { emoji: '💎', name: '다이아', color: '#6366F1' },
];

/* sec = 게임 시간(초), cap = 한 사람이 낼 수 있는 최고 점수(장난 점수 막기), once = 한 번만 제출 */
export const GAMES = {
  bak: { name: '박 터트리기', sec: 15, cap: 15 * 20, once: false },
  tap: { name: '두드려라!', sec: 12, cap: 12 * 20, once: false },
  stop: { name: '7.77초에 멈춰라', sec: 20, cap: 1000, once: true },
  order: { name: '1부터 16까지', sec: 16, cap: 16 * 50 + 16 * 20, once: false },
  quiz: { name: '보험 OX 스피드', sec: 45, cap: 6 * 150, once: false },
  tug: { name: '줄다리기', sec: 10, cap: 10 * 20, once: false }, // sec = 한 경기. 전체 시간은 경기 수에 따라 달라짐
  // server: true = 점수를 폰이 아니라 서버가 계산 (팀원끼리 답을 비교해야 해서)
  same: { name: '이구동성', sec: 32, cap: 500, once: false, server: true },
  surv: { name: 'OX 서바이벌', sec: 60, cap: 8 * 100 + 200, once: false },
  memory: { name: '순서 기억하기', sec: 30, cap: 750, once: false }, // 3~12개를 모두 맞히면 750점
  bomb: { name: '폭탄 돌리기', sec: 40, cap: 5000, once: false, server: true },
  relay: { name: '이어달리기', sec: 35, cap: 35 * 20, once: false, server: true },
  nunchi: { name: '숫자 눈치게임', sec: 30, cap: 3 * (50 * 10 + 100), once: false, server: true },
};

export const SAME_ROUNDS = 5;        // 이구동성 문제 수
export const SAME_ROUND_MS = 6000;   // 한 문제: 3초 고르기 + 3초 결과 보기
export const SAME_PICK_MS = 3000;
export const SURV_ROUND_MS = 7500;   // 서바이벌 한 문제: 5초 답하기 + 2.5초 결과 보기
export const SURV_POINT = 100;       // 한 문제 살아남을 때마다

export const NUN_ROUNDS = 3;         // 눈치게임 판 수
export const NUN_ROUND_MS = 10000;   // 한 판: 6초 고르기 + 4초 결과 보기
export const NUN_PICK_MS = 6000;
export const NUN_LATE_MS = 500;      // 늦게 도착한 선택을 기다리는 시간
export const NUN_POINT = 10;         // 고른 숫자 1마다 (같은 숫자를 고른 사람끼리 나눠 가짐)
export const NUN_KING = 100;         // 눈치왕(혼자만 고른 가장 큰 숫자) 덤
const NUN_MIN_NUMBERS = 10;
const NUN_MAX_NUMBERS = 50;

export const RELAY_SKIP_MS = 3000;   // 이어달리기: 주자가 이만큼 가만히 있으면 다음 사람에게 넘어감
export const RELAY_MIN_LEG = 5;      // 한 사람이 달리는 구간(두드리는 횟수)의 최소·최대
export const RELAY_MAX_LEG = 20;
const RELAY_HANDOFF_SEC = 0.8;       // 바통 넘기는 데 드는 시간 어림
const RELAY_TAPS_PER_SEC = 6;        // 보통 사람이 1초에 두드리는 횟수 어림
const RELAY_FASTEST_PER_SEC = 16;    // 이보다 빠르면 사람이 아님 (장난 막기)
const RELAY_BURST = 4;
const RELAY_MSG_MAX = 8;
const RELAY_GOAL_SEC = 28;           // 보통 팀이 이쯤이면 결승선에 닿게 거리를 잡는다
const RELAY_EARLY_POINT_MS = 100;    // 결승선에 일찍 닿을수록 덤: 남은 0.1초마다 1점

export const TUG_PLAY_MS = 10000;     // 줄다리기 한 경기
export const TUG_BREAK_MS = 3000;     // 경기 사이: 결과 보고 다음 팀 준비
export const TUG_WIN_BONUS = [200, 100, 0]; // 경기 안에서 1·2·3등이 받는 덤 (2팀 경기는 1등만)

export const BOMB_TAPS = 5;           // 폭탄 돌리기: 이만큼 두드리면 다른 팀으로 넘어감
export const BOMB_BASE = 500;        // 팀 기본 점수
export const BOMB_PASS_POINT = 10;   // 넘길 때마다 +
export const BOMB_BOOM_POINT = 50;   // 우리 팀에서 터질 때마다 -
export const BOMB_IDLE_MS = 4000;    // 폭탄을 들고 이만큼 가만히 있으면 같은 팀 다른 사람에게 옮김 (자리 비운 사람 대비)
export const BOMB_FUSE_MIN_MS = 6000;   // 폭탄이 터지기까지: 6~14초 사이, 아무도 모름
export const BOMB_FUSE_MAX_MS = 14000;
const BOMB_PEOPLE_PER_BOMB = 4;      // 네 명에 폭탄 하나
const BOMB_MAX = 40;
const BOMB_NEWS = 6;                 // 화면에 알려 줄 최근 폭발 수

export const COUNTDOWN_MS = 4000;   // 시작 누른 뒤 3·2·1
export const GRACE_MS = 1500;       // 끝난 뒤 늦게 도착하는 점수를 기다리는 시간
export const MAX_PLAYERS = 300;
export const MIN_TEAMS = 2;
export const MAX_TEAMS = TEAMS.length;
export const TEAM_NAME_MAX = 8;
const RANK_POINTS = [100, 70, 50, 40, 30, 20, 10, 10];

export function newRoom(code, hostPid, hostName, now) {
  return {
    code, hostPid, hostName, createdAt: now, touchedAt: now,
    teamCount: 2, players: {}, phase: 'lobby', game: null, last: null,
    totals: {}, round: 0, seq: 0,
    // 이구동성 문제 순서: 방마다 한 번 섞고(deck), 판마다 다음 묶음(sameTurn)을 써서 같은 문제가 다시 안 나오게
    deck: Math.floor(Math.random() * 2147483647), sameTurn: 0,
  };
}

function teamSizes(room) {
  const sizes = Array.from({ length: room.teamCount }, () => 0);
  for (const p of Object.values(room.players)) if (p.team < room.teamCount) sizes[p.team] += 1;
  return sizes;
}

function smallestTeam(room) {
  const sizes = teamSizes(room);
  return sizes.indexOf(Math.min(...sizes));
}

/* 들어오기: 처음이면 사람이 가장 적은 팀에 넣고, 다시 들어온 사람은 원래 팀 그대로 */
export function join(room, pid, info, now) {
  const old = room.players[pid];
  if (old) {
    room.players[pid] = { ...old, name: info.name || old.name, bonbu: info.bonbu || old.bonbu, on: true };
  } else {
    if (Object.keys(room.players).length >= MAX_PLAYERS) return { error: '방이 가득 찼어요.' };
    room.seq += 1; // no = 화면에 내보내는 번호 (사번이 들어 있는 pid 는 밖으로 안 보냄)
    room.players[pid] = { no: room.seq, name: info.name, bonbu: info.bonbu || '', team: smallestTeam(room), on: true };
  }
  room.touchedAt = now;
  return { ok: true };
}

export function setOnline(room, pid, on) {
  const p = room.players[pid];
  if (!p || p.on === on) return false;
  room.players[pid] = { ...p, on };
  return true;
}

/* 팀 수를 줄이면 없어진 팀 사람들을 남은 팀에 고르게 다시 넣는다 */
function setTeamCount(room, n) {
  room.teamCount = Math.min(Math.max(Math.round(n) || MIN_TEAMS, MIN_TEAMS), MAX_TEAMS);
  for (const [pid, p] of Object.entries(room.players)) {
    if (p.team >= room.teamCount) room.players[pid] = { ...p, team: smallestTeam(room) };
  }
}

/* 팀 이름 다듬기: 화면이 뒤에 "팀"을 붙이므로 끝의 "팀"은 떼고, 화면을 깨는 기호는 뺀다. 비면 원래 이름으로 */
export function cleanTeamName(raw) {
  const text = String(raw == null ? '' : raw).replace(/[\u0000-\u001f<>&"'`]/g, '').replace(/\s+/g, ' ').trim().replace(/\s*팀$/, '');
  return Array.from(text).slice(0, TEAM_NAME_MAX).join('').trim();
}

function shuffleTeams(room, rand) {
  const pids = Object.keys(room.players);
  for (let i = pids.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pids[i], pids[j]] = [pids[j], pids[i]];
  }
  pids.forEach((pid, i) => { room.players[pid] = { ...room.players[pid], team: i % room.teamCount }; });
}

function startGame(room, id, now, rand) {
  const g = GAMES[id];
  if (!g) return { error: '없는 게임이에요.' };
  if (Object.keys(room.players).length < 1) return { error: '참가자가 없어요.' };
  const startAt = now + COUNTDOWN_MS;
  room.phase = 'play';
  room.round += 1;
  room.game = { id, seed: Math.floor(rand() * 2147483647), startAt, endAt: startAt + g.sec * 1000, scores: {}, picks: {} };
  if (id === 'same') {
    room.game.deck = room.deck || 1;
    room.game.turn = room.sameTurn || 0;
    room.sameTurn = room.game.turn + 1;
  }
  if (id === 'tug') {
    room.game.bouts = tugBouts(room, rand);
    room.game.endAt = startAt + room.game.bouts.length * (TUG_PLAY_MS + TUG_BREAK_MS) - TUG_BREAK_MS;
  }
  if (id === 'relay') startRelay(room, rand);
  if (id === 'bomb') startBomb(room, rand);
  if (id === 'nunchi') room.game.max = nunchiMax(Object.values(room.players).filter((p) => p.on).length);
  return { ok: true };
}

/* 점수 받기: 게임 중에만, 숫자만, 최고 한도까지만. 여러 번 보내는 게임은 가장 높은 값만 남긴다 */
export function submitScore(room, pid, value, now) {
  const game = room.game;
  if (room.phase !== 'play' || !game || !room.players[pid]) return false;
  if (now < game.startAt || now > game.endAt + GRACE_MS) return false;
  const g = GAMES[game.id];
  if (g.server) return false;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return false;
  const v = Math.floor(value);
  const capped = Math.min(v, g.cap);
  const prev = game.scores[pid];
  if (prev !== undefined && (g.once || capped <= prev)) return false;
  game.scores[pid] = capped;
  return true;
}

/* 이구동성: 문제마다 둘 중 하나 고르기. 그 문제 시간 안에, 한 번만 */
export function submitPick(room, pid, q, a, now) {
  const game = room.game;
  if (room.phase !== 'play' || !game || !room.players[pid]) return false;
  if (game.id === 'nunchi') return nunchiPick(game, pid, q, a, now);
  if (game.id !== 'same') return false;
  if (!Number.isInteger(q) || q < 0 || q >= SAME_ROUNDS || (a !== 0 && a !== 1)) return false;
  const open = game.startAt + q * SAME_ROUND_MS;
  if (now < open || now > open + SAME_PICK_MS + 500) return false;
  const round = game.picks[q] || (game.picks[q] = {});
  if (round[pid] !== undefined) return false;
  round[pid] = a;
  game.scores = sameScores(room);
  return true;
}

/* 문제별·팀별로 [앞 답 고른 사람 수, 뒤 답 고른 사람 수] */
export function sameTally(room) {
  const picks = (room.game && room.game.picks) || {};
  return Array.from({ length: SAME_ROUNDS }, (_, q) => {
    const teams = Array.from({ length: room.teamCount }, () => [0, 0]);
    for (const [pid, a] of Object.entries(picks[q] || {})) {
      const p = room.players[pid];
      if (p && p.team < room.teamCount) teams[p.team][a] += 1;
    }
    return teams;
  });
}

/* 내 점수 = 문제마다 "나와 같은 답을 고른 우리 팀원 비율" × 100 을 더한 것. 팀 평균이 곧 팀의 한마음 점수 */
function sameScores(room) {
  const tally = sameTally(room);
  const scores = {};
  for (let q = 0; q < SAME_ROUNDS; q++) {
    for (const [pid, a] of Object.entries(room.game.picks[q] || {})) {
      const p = room.players[pid];
      if (!p || p.team >= room.teamCount) continue;
      const [x, y] = tally[q][p.team];
      scores[pid] = (scores[pid] || 0) + Math.round((100 * (a === 0 ? x : y)) / (x + y));
    }
  }
  return scores;
}

/* ---------- 숫자 눈치게임 ----------
 * 모두 1~max 중 하나를 몰래 고른다. 점수 = 숫자 × 10 ÷ 같은 숫자를 고른 사람 수.
 * 혼자만 고른 숫자 중 가장 큰 수를 고른 사람이 눈치왕(덤 100점). 고르는 동안에는 아무것도 밖으로 안 나간다 */

/* 숫자 범위는 사람 수에 맞춘다 (5단위, 10~50): 사람이 많을수록 숫자도 많아야 혼자 고를 틈이 생김 */
export function nunchiMax(people) {
  return Math.min(NUN_MAX_NUMBERS, Math.max(NUN_MIN_NUMBERS, Math.ceil(people / 5) * 5));
}

/* 고르는 시간 안에서는 바꿀 수 있다 (마지막에 누른 숫자가 남음) */
function nunchiPick(game, pid, q, a, now) {
  if (!Number.isInteger(q) || q < 0 || q >= NUN_ROUNDS || !Number.isInteger(a) || a < 1 || a > game.max) return false;
  const open = game.startAt + q * NUN_ROUND_MS;
  if (now < open || now > open + NUN_PICK_MS + NUN_LATE_MS) return false;
  const round = game.picks[q] || (game.picks[q] = {});
  if (round[pid] === a) return false;
  round[pid] = a;
  return true;
}

/* 고르기가 끝난 판 수 */
function nunchiClosed(game, now) {
  const done = Math.floor((now - game.startAt - NUN_PICK_MS - NUN_LATE_MS) / NUN_ROUND_MS) + 1;
  return Math.min(NUN_ROUNDS, Math.max(0, done));
}

/* 한 판 집계: counts[숫자] = 고른 사람 수, king = 혼자만 고른 가장 큰 숫자(없으면 0) */
function nunchiRound(room, q) {
  const game = room.game;
  const counts = Array.from({ length: game.max + 1 }, () => 0);
  const picks = Object.entries(game.picks[q] || {}).filter(([pid]) => room.players[pid] && room.players[pid].team < room.teamCount);
  for (const [, a] of picks) counts[a] += 1;
  const king = Math.max(0, counts.lastIndexOf(1));
  const kingPid = king ? picks.find(([, a]) => a === king)[0] : '';
  return { counts, king, kingPid, picks };
}

/* 끝난 판만 점수에 넣는다 (고르는 중인 판이 팀 점수로 새어 나가지 않게) */
function nunchiScores(room, now) {
  const scores = {};
  const closed = nunchiClosed(room.game, now);
  for (let q = 0; q < closed; q++) {
    const r = nunchiRound(room, q);
    for (const [pid, a] of r.picks) {
      scores[pid] = (scores[pid] || 0) + Math.round((a * NUN_POINT) / r.counts[a]) + (a === r.king ? NUN_KING : 0);
    }
  }
  return scores;
}

/* ---------- 이어달리기 ----------
 * 팀마다 한 번에 한 사람만 달린다(두드린다). 구간(leg)을 다 채우면 다음 사람에게 바통이 넘어간다.
 * 한 번에 한 명만 뛰므로 팀 인원이 달라도 공평하다. 팀 점수 = 팀이 달린 거리(두드린 횟수 합) */

/* 구간 길이: 가장 큰 팀도 시간 안에 모두 한 번씩 뛸 수 있게 사람이 많을수록 짧게 */
export function relayLeg(biggestTeam, sec) {
  const perRunnerSec = sec / Math.max(1, biggestTeam) - RELAY_HANDOFF_SEC;
  return Math.min(RELAY_MAX_LEG, Math.max(RELAY_MIN_LEG, Math.floor(perRunnerSec * RELAY_TAPS_PER_SEC)));
}

function startRelay(room, rand) {
  const game = room.game;
  game.relay = Array.from({ length: room.teamCount }, (_, team) => {
    const order = Object.keys(room.players).filter((pid) => room.players[pid].on && room.players[pid].team === team);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return { order, idx: 0, leg: 0, dist: 0, begin: game.startAt, since: game.startAt };
  });
  game.leg = relayLeg(Math.max(...game.relay.map((r) => r.order.length)), GAMES.relay.sec);
  // 결승선까지 거리: 구간 몇 개를 이어 달리면 되는지 (구간 길이의 배수)
  game.goal = Math.max(2, Math.floor(RELAY_GOAL_SEC / (game.leg / RELAY_TAPS_PER_SEC + RELAY_HANDOFF_SEC))) * game.leg;
  game.personal = {};
}

const relayRunner = (r, step = 0) => (r.order.length ? r.order[(r.idx + step) % r.order.length] : '');

function relayPass(r, now) {
  r.idx += 1;
  r.begin = now;
  r.since = now;
}

/* 주자가 가만히 있으면(폰을 내려놨거나 끊김) 다음 사람에게 넘긴다. 달리던 구간은 이어서 뛴다 */
function relaySkip(game, now) {
  for (const r of game.relay) {
    if (!r.done && r.order.length > 1 && now - r.since > RELAY_SKIP_MS) relayPass(r, now);
  }
}

function relayScores(room) {
  const scores = {};
  for (const [pid, p] of Object.entries(room.players)) {
    const r = room.game.relay[p.team];
    // 결승선에 닿은 팀은 일찍 닿은 만큼 덤 → 먼저 들어온 팀이 반드시 위
    if (r && r.order.length) scores[pid] = r.dist + (r.done ? Math.round((room.game.endAt - r.done) / RELAY_EARLY_POINT_MS) : 0);
  }
  return scores;
}

/* 달리기(두드림 n번): 지금 우리 팀 주자만, 사람이 낼 수 있는 빠르기까지만, 자기 구간 끝까지만 */
export function submitRun(room, pid, n, now, rand = Math.random) {
  const game = room.game;
  const p = room.players[pid];
  if (room.phase === 'play' && game && game.id === 'bomb') return bombToss(room, pid, n, now, rand);
  if (room.phase !== 'play' || !game || game.id !== 'relay' || !p) return false;
  if (now < game.startAt || now > game.endAt || !Number.isInteger(n) || n < 1) return false;
  const r = game.relay[p.team];
  if (!r) return false;
  relaySkip(game, now);
  if (r.done || relayRunner(r) !== pid) return false;
  const human = Math.floor(((now - r.begin) / 1000) * RELAY_FASTEST_PER_SEC) + RELAY_BURST - r.leg;
  const add = Math.min(n, RELAY_MSG_MAX, game.leg - r.leg, human, game.goal - r.dist);
  if (add < 1) return false;
  r.leg += add;
  r.dist += add;
  r.since = now;
  game.personal[pid] = (game.personal[pid] || 0) + add;
  if (r.dist >= game.goal) { r.done = now; r.place = game.relay.filter((x) => x.done).length; }
  else if (r.leg >= game.leg) { r.leg = 0; relayPass(r, now); }
  game.scores = relayScores(room);
  return true;
}

function relayLive(room) {
  const who = (pid) => (room.players[pid] ? room.players[pid] : { no: 0, name: '' });
  return room.game.relay.map((r) => ({
    dist: r.dist, leg: r.leg, lap: r.idx, size: r.order.length, since: r.since, place: r.place || 0,
    no: who(relayRunner(r)).no, name: who(relayRunner(r)).name,
    nextNo: who(relayRunner(r, 1)).no, next: who(relayRunner(r, 1)).name,
  }));
}

/* ---------- 줄다리기 대진 ----------
 * 한 번에 두 팀만 1:1로 붙고 나머지는 구경한다. 팀 수가 홀수면 마지막 경기는 세 팀이 함께 */
export function tugBouts(room, rand) {
  const teams = Array.from({ length: room.teamCount }, (_, i) => i)
    .filter((i) => Object.values(room.players).some((p) => p.on && p.team === i));
  for (let i = teams.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [teams[i], teams[j]] = [teams[j], teams[i]];
  }
  const bouts = [];
  while (teams.length > 3) bouts.push(teams.splice(0, 2));
  bouts.push(teams);
  return bouts;
}

/* 경기마다 이긴 팀에 덤을 준다 → 1:1에서 이긴 팀이 진 팀보다 반드시 위에 온다. 에이스는 덤을 빼고 당긴 횟수로 */
function tugSettle(room) {
  const game = room.game;
  game.personal = { ...game.scores };
  const avg = teamAverages(room).map((t) => t.avg);
  for (const bout of game.bouts || []) {
    if (bout.length < 2) continue;
    const order = bout.slice().sort((a, b) => avg[b] - avg[a]);
    order.forEach((team, i) => {
      const place = order.findIndex((t) => avg[t] === avg[team]); // 동점이면 같은 등수
      const bonus = avg[team] > 0 ? TUG_WIN_BONUS[bout.length === 2 && place > 0 ? 2 : place] : 0;
      if (!bonus || i < 0) return;
      for (const [pid, p] of Object.entries(room.players)) {
        if (p.team === team && (game.scores[pid] !== undefined || p.on)) game.scores[pid] = (game.scores[pid] || 0) + bonus;
      }
    });
  }
}

/* ---------- 폭탄 돌리기 ----------
 * 폭탄 여러 개가 사람 손에 있다. 든 사람이 5번 두드리면 다른 팀의 아무에게나 넘어간다.
 * 폭탄마다 터지는 때가 숨겨져 있고(밖으로 안 나감), 터지면 그때 들고 있던 사람의 팀이 감점. 터진 폭탄은 다른 팀에서 다시 시작 */

function bombFuse(now, rand) {
  return now + BOMB_FUSE_MIN_MS + Math.floor(rand() * (BOMB_FUSE_MAX_MS - BOMB_FUSE_MIN_MS));
}

/* 그 팀에서 폭탄 받을 사람: 들어와 있는 사람 중, 되도록 빈손인 사람 */
function bombMember(room, team, rand, notPid) {
  const busy = new Set((room.game.bombs || []).map((b) => b.holder));
  const members = Object.keys(room.players).filter((pid) => room.players[pid].on && room.players[pid].team === team && pid !== notPid);
  const free = members.filter((pid) => !busy.has(pid));
  const pool = free.length ? free : members;
  return pool.length ? pool[Math.floor(rand() * pool.length)] : '';
}

/* 다른 팀의 누군가. 다른 팀에 사람이 없으면 우리 팀 다른 사람, 그것도 없으면 그대로 */
function bombNext(room, pid, rand) {
  const team = room.players[pid].team;
  const others = Array.from({ length: room.teamCount }, (_, i) => i).filter((i) => i !== team && bombMember(room, i, rand, ''));
  const to = others.length ? bombMember(room, others[Math.floor(rand() * others.length)], rand, '') : '';
  return to || bombMember(room, team, rand, pid) || pid;
}

function bombGive(b, pid, now) {
  b.holder = pid;
  b.taps = 0;
  b.recv = now;
  b.touch = now;
}

function startBomb(room, rand) {
  const game = room.game;
  const people = Object.values(room.players).filter((p) => p.on && p.team < room.teamCount).length;
  const count = Math.min(BOMB_MAX, people, Math.max(1, Math.ceil(people / BOMB_PEOPLE_PER_BOMB)));
  game.bombs = [];
  game.stat = Array.from({ length: room.teamCount }, () => ({ boom: 0, pass: 0 }));
  game.news = [];
  game.newsSeq = 0;
  game.personal = {};
  const teams = Array.from({ length: room.teamCount }, (_, i) => i).filter((i) => bombMember(room, i, rand, ''));
  for (let i = 0; i < count; i++) {
    const b = { holder: '', taps: 0, recv: 0, touch: 0, boomAt: bombFuse(game.startAt, rand) };
    bombGive(b, bombMember(room, teams[i % teams.length], rand, ''), game.startAt);
    game.bombs.push(b);
  }
  game.scores = bombScores(room);
}

function bombScores(room) {
  const scores = {};
  for (const [pid, p] of Object.entries(room.players)) {
    const s = room.game.stat[p.team];
    if (s) scores[pid] = Math.max(0, BOMB_BASE + s.pass * BOMB_PASS_POINT - s.boom * BOMB_BOOM_POINT);
  }
  return scores;
}

/* 시간이 지나 터진 폭탄과, 들고 가만히 있는 사람의 폭탄을 처리한다 */
function bombTick(room, now, rand) {
  const game = room.game;
  for (const [id, b] of game.bombs.entries()) {
    const p = room.players[b.holder];
    if (!p) continue;
    if (now >= b.boomAt) {
      game.stat[p.team].boom += 1;
      game.newsSeq += 1;
      game.news = game.news.concat({ k: game.newsSeq, b: id, no: p.no, name: p.name, team: p.team }).slice(-BOMB_NEWS);
      bombGive(b, bombNext(room, b.holder, rand), now);
      b.boomAt = bombFuse(now, rand);
    } else if (now - b.touch > BOMB_IDLE_MS) {
      const mate = bombMember(room, p.team, rand, b.holder);
      if (mate) { const taps = b.taps; bombGive(b, mate, now); b.taps = taps; }
    }
  }
}

/* 폭탄 두드리기: 폭탄을 든 사람만, 사람이 낼 수 있는 빠르기까지만 */
function bombToss(room, pid, n, now, rand) {
  const game = room.game;
  if (!room.players[pid] || now < game.startAt || now > game.endAt || !Number.isInteger(n) || n < 1) return false;
  bombTick(room, now, rand);
  const b = game.bombs.find((x) => x.holder === pid);
  if (!b) return false;
  const human = Math.floor(((now - b.recv) / 1000) * RELAY_FASTEST_PER_SEC) + RELAY_BURST - b.taps;
  const add = Math.min(n, RELAY_MSG_MAX, BOMB_TAPS - b.taps, human);
  if (add < 1) return false;
  b.taps += add;
  b.touch = now;
  if (b.taps >= BOMB_TAPS) {
    game.stat[room.players[pid].team].pass += 1;
    game.personal[pid] = (game.personal[pid] || 0) + 1;
    bombGive(b, bombNext(room, pid, rand), now);
  }
  game.scores = bombScores(room);
  return true;
}

function bombLive(room) {
  const game = room.game;
  return {
    // id = 폭탄 번호 (화면이 같은 폭탄이 어디로 날아갔는지 따라가려고)
    bombs: game.bombs.map((b, id) => ({ id, holder: b.holder, taps: b.taps })).filter((b) => room.players[b.holder])
      .map((b) => ({ id: b.id, no: room.players[b.holder].no, team: room.players[b.holder].team, taps: b.taps })),
    stat: game.stat, news: game.news,
  };
}

/* 서버가 점수를 내는 게임은 시간이 흘러야 바뀌는 게 있다 → 알리기 전에 한 번씩 부른다. 그런 게임 중이면 true */
export function refresh(room, now, rand = Math.random) {
  const game = room.game;
  if (room.phase !== 'play' || !game) return false;
  if (game.id === 'nunchi') { game.scores = nunchiScores(room, now); return true; }
  if (game.id === 'relay') {
    if (now >= game.startAt && now <= game.endAt) relaySkip(game, now);
    game.scores = relayScores(room);
    return true;
  }
  if (game.id === 'bomb') {
    if (now >= game.startAt) bombTick(room, Math.min(now, game.endAt), rand);
    game.scores = bombScores(room);
    return true;
  }
  return false;
}

function nunchiLive(room, now) {
  const game = room.game;
  const closed = nunchiClosed(game, now);
  const rounds = [];
  for (let q = 0; q < closed; q++) {
    const r = nunchiRound(room, q);
    const who = room.players[r.kingPid];
    rounds.push({ counts: r.counts.slice(1), king: r.king, kingName: who ? who.name : '', kingTeam: who ? who.team : -1 });
  }
  return { rounds, picked: closed < NUN_ROUNDS ? Object.keys(game.picks[closed] || {}).length : 0 };
}

/* 서바이벌: 지금까지 끝난 문제를 모두 맞힌(=살아 있는) 사람 수, 팀별 */
function survAlive(room, now) {
  const game = room.game;
  const closed = Math.max(0, Math.floor((now - game.startAt) / SURV_ROUND_MS));
  const alive = Array.from({ length: room.teamCount }, () => 0);
  for (const [pid, p] of Object.entries(room.players)) {
    if (p.team >= room.teamCount || !p.on) continue;
    if ((game.scores[pid] || 0) >= closed * SURV_POINT) alive[p.team] += 1;
  }
  return alive;
}

/* 팀 점수 = 그 팀에서 점수를 낸 사람들의 평균 (인원이 달라도 공평하게). 자리를 비운 사람은 평균에서 뺀다 */
export function teamAverages(room) {
  const sum = Array.from({ length: room.teamCount }, () => 0);
  const cnt = Array.from({ length: room.teamCount }, () => 0);
  const scores = (room.game && room.game.scores) || {};
  for (const [pid, p] of Object.entries(room.players)) {
    if (p.team >= room.teamCount) continue;
    const s = scores[pid];
    if (s === undefined && !p.on) continue;
    sum[p.team] += s || 0;
    cnt[p.team] += 1;
  }
  return sum.map((s, i) => ({ team: i, avg: cnt[i] ? Math.round((s / cnt[i]) * 10) / 10 : 0, members: cnt[i] }));
}

/* 게임 끝: 팀 평균으로 순위를 매겨 순위 점수를 준다. 동점이면 같은 순위·같은 점수 */
export function finishGame(room) {
  const game = room.game;
  if (room.phase !== 'play' || !game) return false;
  refresh(room, game.endAt + GRACE_MS);
  if (game.id === 'tug') tugSettle(room);
  const ranked = teamAverages(room).filter((t) => t.members > 0).sort((a, b) => b.avg - a.avg);
  let rank = 0;
  const ranks = ranked.map((t, i) => {
    if (i === 0 || t.avg < ranked[i - 1].avg) rank = i;
    const pts = t.avg > 0 ? RANK_POINTS[rank] || 10 : 0;
    room.totals[t.team] = (room.totals[t.team] || 0) + pts;
    return { team: t.team, avg: t.avg, rank: rank + 1, pts };
  });
  // 에이스: 이어달리기는 팀 점수가 모두 같으므로 각자 달린 거리(personal)로 뽑는다
  const best = Object.entries(game.personal || game.scores).sort((a, b) => b[1] - a[1]).slice(0, 3)
    .filter(([pid]) => room.players[pid])
    .map(([pid, score]) => ({ name: room.players[pid].name, team: room.players[pid].team, score }));
  room.last = { id: game.id, round: room.round, ranks, best };
  room.phase = 'result';
  room.game = null;
  return true;
}

export function finishIfDue(room, now) {
  if (room.phase === 'play' && room.game && now >= room.game.endAt + GRACE_MS) return finishGame(room);
  return false;
}

/* 참가자·진행자가 보낸 요청 처리. 바뀐 게 있으면 { ok: true } */
export function action(room, pid, msg, now, rand = Math.random) {
  const isHost = pid === room.hostPid;
  const lobby = room.phase === 'lobby';
  room.touchedAt = now;
  switch (msg.t) {
    case 'team': {
      const p = room.players[pid];
      const team = Math.floor(Number(msg.team));
      if (!p || !lobby || !(team >= 0 && team < room.teamCount)) return { error: '지금은 팀을 바꿀 수 없어요.' };
      room.players[pid] = { ...p, team };
      return { ok: true };
    }
    case 'move': { // 진행자가 다른 사람을 옮김 (no = 화면에 보이는 번호)
      if (!isHost || !lobby) break;
      const team = Math.floor(Number(msg.team));
      const found = Object.entries(room.players).find(([, p]) => p.no === msg.no);
      if (!found || !(team >= 0 && team < room.teamCount)) return { error: '옮기지 못했어요. 다시 눌러 주세요.' };
      room.players[found[0]] = { ...found[1], team };
      return { ok: true };
    }
    case 'name': { // 진행자는 모든 팀, 참가자는 자기 팀 이름만
      const team = Math.floor(Number(msg.team));
      const mine = room.players[pid] && room.players[pid].team === team;
      if (!lobby || !(team >= 0 && team < room.teamCount)) return { error: '팀 이름은 대기실에서 바꿀 수 있어요.' };
      if (!isHost && !mine) return { error: '우리 팀 이름만 바꿀 수 있어요.' };
      room.names = { ...(room.names || {}), [team]: cleanTeamName(msg.name) };
      return { ok: true };
    }
    case 'teams': if (!isHost || !lobby) break; setTeamCount(room, msg.n); return { ok: true };
    case 'shuffle': if (!isHost || !lobby) break; shuffleTeams(room, rand); return { ok: true };
    case 'start': if (!isHost || !lobby) break; return startGame(room, msg.game, now, rand);
    case 'lobby': if (!isHost || room.phase === 'play') break; room.phase = 'lobby'; return { ok: true };
    case 'final': if (!isHost || room.phase === 'play') break; room.phase = 'final'; return { ok: true };
    case 'reset':
      if (!isHost || room.phase === 'play') break;
      room.totals = {}; room.round = 0; room.last = null; room.phase = 'lobby';
      return { ok: true };
    default: return { error: '모르는 요청이에요.' };
  }
  return { error: '진행자만 할 수 있어요.' };
}

/* 화면에 보낼 모습 (모든 사람에게 같은 내용) */
export function view(room, now) {
  return {
    t: 'state', now, code: room.code, hostName: room.hostName,
    hostNo: room.players[room.hostPid] ? room.players[room.hostPid].no : 0,
    phase: room.phase, round: room.round, teamCount: room.teamCount,
    players: Object.entries(room.players).map(([, p]) => ({ no: p.no, name: p.name, bonbu: p.bonbu, team: p.team, on: p.on })),
    game: room.game ? { id: room.game.id, seed: room.game.seed, startAt: room.game.startAt, endAt: room.game.endAt, deck: room.game.deck, turn: room.game.turn, max: room.game.max, leg: room.game.leg, goal: room.game.goal, bouts: room.game.bouts } : null,
    last: room.last,
    names: Array.from({ length: room.teamCount }, (_, i) => (room.names && room.names[i]) || ''),
    totals: Array.from({ length: room.teamCount }, (_, i) => room.totals[i] || 0),
  };
}

export function liveView(room, now) {
  const scores = (room.game && (room.game.personal || room.game.scores)) || {};
  // top = 지금 가장 점수가 높은 세 사람 (이름·팀·점수만, 사번은 안 나감)
  const top = Object.entries(scores).filter(([pid]) => room.players[pid]).sort((a, b) => b[1] - a[1]).slice(0, 3)
    .map(([pid, score]) => ({ name: room.players[pid].name, team: room.players[pid].team, score }));
  const live = { t: 'live', now, teams: teamAverages(room).map((x) => x.avg), top, done: Object.keys(scores).length };
  if (room.game && room.game.id === 'same') live.tally = sameTally(room);
  if (room.game && room.game.id === 'relay') live.relay = relayLive(room);
  if (room.game && room.game.id === 'bomb') live.bomb = bombLive(room);
  if (room.game && room.game.id === 'nunchi') live.nun = nunchiLive(room, now);
  if (room.game && room.game.id === 'surv') live.alive = survAlive(room, now);
  return live;
}
