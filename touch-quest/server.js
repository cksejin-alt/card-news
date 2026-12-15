/*
 * 오늘의 터치 퀘스트 — 서버 핵심 (저장소와 상관없이 같은 코드)
 * 구글 Apps Script(Server.gs)와 브라우저 연습 저장소(mock.js)가 함께 쓴다. 약속은 API.md.
 *
 * store 약속 (표 이름 = API.md 시트 이름, 줄 = 열 이름을 키로 한 객체)
 *   store.all(table)                   → 줄 객체 배열 (복사본)
 *   store.insert(table, row)
 *   store.update(table, matchFn, patch) → 바뀐 줄 수
 *   store.remove(table, matchFn)        → 지운 줄 수
 *   store.withLock(fn)                  → fn을 혼자 실행하고 결과를 돌려줌
 * deps 약속: { now: () => Date, randomHex: (nBytes) => string, log: (err) => void }
 */
function createServer(store, deps) {
  var MAX_FAILS = 5;
  var LOCK_MS = 10 * 60 * 1000;
  var SESSION_DAYS = 90;
  var DEAL_BACK_DAYS = 13; // 오늘 포함 14일
  var MSG = {
    relogin: '다시 로그인해 주세요.',
    denied: '권한이 없어요.',
    wrongLogin: '코드번호나 비밀번호가 맞지 않아요.',
    locked: '비밀번호를 여러 번 틀려서 10분 동안 잠겼어요.',
    unknown: '알 수 없는 요청이에요.',
    retry: '잠시 후 다시 해주세요.'
  };
  var ADMIN_ROLES = ['admin', 'head', 'super'];
  var SUPER_CODES = ['524000085'];   // 스영툴 관리자(_worker ADMIN_IDS)와 같은 사번 → 퀘스트 최고관리자

  function UserError(message) { this.message = message; }

  function fail(message) { throw new UserError(message); }
  function nowIso() { return deps.now().toISOString(); }
  function today() { return TQ.todayKST(deps.now()); }
  function thisWeek() { return TQ.weekStartOf(today()); }
  function up(code) { return String(code || '').trim().toUpperCase(); }
  function isTrue(v) { return v === true || v === 'TRUE' || v === 'true'; }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }

  // ---------- 회원·세션 ----------
  function findMember(code) {
    var c = up(code);
    var rows = store.all('Members').filter(function (m) { return up(m.code) === c; });
    return rows.length ? rows[0] : null;
  }
  function publicMe(m) {
    return { code: up(m.code), name: m.name, hq: m.hq, role: m.role || 'member', level: num(m.level) || 1 };
  }
  function hashPin(salt, pin) { return sha256(String(salt) + String(pin)); }

  function newSession(code) {
    var token = deps.randomHex(24);
    store.insert('Sessions', { token: token, code: up(code), createdAt: nowIso() });
    return token;
  }
  function memberFromToken(token) {
    if (!token) fail(MSG.relogin);
    var s = store.all('Sessions').filter(function (x) { return x.token === token; })[0];
    if (!s) fail(MSG.relogin);
    var ageDays = (deps.now().getTime() - Date.parse(s.createdAt)) / 86400000;
    if (!(ageDays <= SESSION_DAYS)) { store.remove('Sessions', function (x) { return x.token === token; }); fail(MSG.relogin); }
    var m = findMember(s.code);
    if (!m) fail(MSG.relogin);
    // 스영툴 관리자 사번은 퀘스트에서도 최고관리자 (사용자 "제가 볼 수 있는 사용자별 현황 대쉬보드")
    if (SUPER_CODES.indexOf(up(m.code)) >= 0 && m.role !== 'super') {
      store.update('Members', byCode(m.code), { role: 'super' });
      m.role = 'super';
    }
    return m;
  }

  function signup(req) {
    var f = { hq: req.hq, name: String(req.name || '').trim(), code: up(req.code), pin: String(req.pin || '') };
    var bad = TQ.validateSignup(f);
    if (bad) fail(bad);
    if (findMember(f.code)) fail('이미 가입된 코드번호예요.');
    var salt = deps.randomHex(8);
    var m = { code: f.code, name: f.name, hq: f.hq, role: 'member', level: 1, pinHash: hashPin(salt, f.pin), salt: salt,
      failCount: 0, lockUntil: '', lastLevelUpWeek: '', createdAt: nowIso() };
    store.insert('Members', m);
    // state까지 같이 보내서 화면이 서버를 한 번 더 부르지 않게 (응답 한 번에 2~4초라서)
    return { token: newSession(f.code), me: publicMe(m), state: state(m) };
  }

  function login(req) {
    var m = findMember(req.code);
    if (!m) fail(MSG.wrongLogin);
    if (m.lockUntil && Date.parse(m.lockUntil) > deps.now().getTime()) fail(MSG.locked);
    if (hashPin(m.salt, String(req.pin || '')) !== m.pinHash) {
      var fails = num(m.failCount) + 1;
      var patch = fails >= MAX_FAILS
        ? { failCount: 0, lockUntil: new Date(deps.now().getTime() + LOCK_MS).toISOString() }
        : { failCount: fails };
      store.update('Members', byCode(m.code), patch);
      fail(fails >= MAX_FAILS ? MSG.locked : MSG.wrongLogin);
    }
    // 틀린 기록이 있을 때만 지움 (매번 시트에 쓰면 로그인이 느려짐)
    if (num(m.failCount) || m.lockUntil) store.update('Members', byCode(m.code), { failCount: 0, lockUntil: '' });
    return { token: newSession(m.code), me: publicMe(m), state: state(m) };
  }
  function byCode(code) { var c = up(code); return function (r) { return up(r.code) === c; }; }

  // ---------- 하루·주 계산 ----------
  function dayRow(code, date) {
    var c = up(code);
    return store.all('Days').filter(function (d) { return up(d.code) === c && d.date === date; })[0] || null;
  }
  function weekStats(code, week) {
    var c = up(code), dates = TQ.weekDates(week);
    var days = store.all('Days').filter(function (d) { return up(d.code) === c && dates.indexOf(d.date) >= 0; });
    var deals = store.all('Deals').filter(function (d) { return up(d.code) === c && TQ.weekStartOf(d.date) === week; });
    return {
      days: days,
      daysMet: days.filter(function (d) { return isTrue(d.met); }).length,
      touches: days.reduce(function (s, d) { return s + num(d.count); }, 0),
      approvedDeals: deals.filter(function (d) { return d.status === 'approved'; }).length,
      pendingDeals: deals.filter(function (d) { return d.status === 'pending'; }).length
    };
  }

  function tryLevelUp(code, week) {
    var m = findMember(code);
    if (!m) return { leveledUp: false, level: 0, giftLevel: null };
    var level = num(m.level) || 1, w = week || thisWeek();
    var st = weekStats(code, w);
    var ok = TQ.canLevelUp({ level: level, daysMet: st.daysMet, approvedDeals: st.approvedDeals,
      lastLevelUpWeek: m.lastLevelUpWeek || '', week: w });
    if (!ok) return { leveledUp: false, level: level, giftLevel: null };
    var next = level + 1;
    store.update('Members', byCode(code), { level: next, lastLevelUpWeek: w });
    var gift = TQ.isGiftLevel(next) ? next : null;
    if (gift) store.insert('Gifts', { code: up(code), name: m.name, hq: m.hq, level: next, reachedAt: nowIso(),
      given: false, givenBy: '', givenAt: '' });
    return { leveledUp: true, level: next, giftLevel: gift };
  }

  function state(m) {
    var fresh = findMember(m.code), level = num(fresh.level) || 1;
    var t = today(), w = thisWeek(), st = weekStats(fresh.code, w), row = dayRow(fresh.code, t);
    var byDate = {};
    st.days.forEach(function (d) { byDate[d.date] = d; });
    var byType = {};
    TQ.TOUCH_TYPES.forEach(function (k) { byType[k] = row ? num(row[k]) : 0; });
    return {
      me: publicMe(fresh), today: t,
      goal: row ? num(row.goal) : TQ.goalFor(level),
      todayCount: row ? num(row.count) : 0, todayByType: byType, todayLog: parseLog(row && row.log),
      todayPlan: row ? num(row[TQ.PLAN_TYPE]) : 0, planGoal: TQ.PLAN_GOAL,
      todayStudy: parseStudy(row && row.study),
      month: t.slice(0, 7), monthP: monthP(fresh.code, t.slice(0, 7)),
      week: {
        start: w,
        days: TQ.weekDates(w).map(function (date) {
          var d = byDate[date];
          return d ? { date: date, count: num(d.count), goal: num(d.goal), met: isTrue(d.met), study: studyUnits(d.study) }
                   : { date: date, count: 0, goal: null, met: false, study: 0 };
        }),
        daysMet: st.daysMet, approvedDeals: st.approvedDeals, pendingDeals: st.pendingDeals
      },
      dealsNeeded: TQ.dealsNeededFor(level),
      leveledThisWeek: fresh.lastLevelUpWeek === w
    };
  }

  // ---------- 터치 시간 기록 (Days.log = "10:12 우체통, 10:15 운세") ----------
  var LOG_SEP = ', ';
  function kstTime() {
    var d = new Date(deps.now().getTime() + 9 * 3600000);
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return p(d.getUTCHours()) + ':' + p(d.getUTCMinutes());
  }
  function parseLog(s) {
    return String(s || '').split(LOG_SEP).filter(Boolean).map(function (x) {
      var i = x.indexOf(' ');
      return { t: x.slice(0, i), type: x.slice(i + 1) };
    });
  }
  function logWith(s, type, delta) {
    var items = parseLog(s);
    if (delta > 0) items.push({ t: kstTime(), type: type });
    else for (var i = items.length - 1; i >= 0; i--) if (items[i].type === type) { items.splice(i, 1); break; }
    return items.map(function (x) { return x.t + ' ' + x.type; }).join(LOG_SEP);
  }

  // type: 고객 터치 3종(TQ.TOUCH_TYPES) 또는 보장 제안서 발송(TQ.PLAN_TYPE).
  // 제안서는 '오늘 할 일' 따로 — 터치 개수·하루 목표 달성(met)에는 안 들어감
  // date: 그 터치가 실제로 있었던 날 (도구에서 보냈는데 저장 못 해 나중에 다시 보낸 것은 그날로)
  // sid : 보낸 것마다 붙는 고유 번호 — 같은 번호가 다시 오면(응답만 끊겨 재전송) 한 번만 셈. Days.sids에 그날 것만 보관
  function changeTouch(m, type, delta, date, sid) {
    var isPlan = type === TQ.PLAN_TYPE;
    if (!isPlan && TQ.TOUCH_TYPES.indexOf(type) < 0) fail('터치 종류를 다시 골라주세요.');
    var t = date || today(), row = dayRow(m.code, t);
    if (row && sid && String(row.sids || '').split(',').indexOf(sid) >= 0) return;
    if (!row) {
      if (delta < 0) return;
      row = newDayRow(m, t);
    }
    var typeCount = num(row[type]) + delta;
    if (typeCount < 0) return;
    var patch = { log: logWith(row.log, type, delta) };
    if (sid) patch.sids = (row.sids ? row.sids + ',' : '') + sid;
    if (!isPlan) {
      var count = Math.max(0, num(row.count) + delta);
      patch.count = count;
      patch.met = count >= num(row.goal);
    }
    patch[type] = typeCount;
    var c = up(m.code);
    store.update('Days', function (d) { return up(d.code) === c && d.date === t; }, patch);
  }

  function newDayRow(m, t) {
    var row = { date: t, code: up(m.code), count: 0, goal: TQ.goalFor(num(m.level) || 1), met: false, log: '', sids: '', study: '' };
    TQ.TOUCH_TYPES.concat(TQ.PLAN_TYPE).forEach(function (k) { row[k] = 0; });
    store.insert('Days', row);
    return row;
  }

  // ---------- 보험 공부 (서재 읽기) — 휴대폰·PC 기록을 아이디로 합침 (사용자 "휴대폰에서 한거랑 PC에서 한거랑 합산해주세요") ----------
  // Days.study = "책id:개수,책id:개수" — 책마다 기기들 중 가장 많이 한 개수를 남김 (같은 책을 두 기기에서 읽어도 두 번 세지 않음)
  var BOOK_RE = /^[A-Za-z0-9_-]{1,40}$/, MAX_UNITS = 50, MAX_BOOKS = 80;
  function parseStudy(s) {
    var o = {};
    String(s || '').split(',').forEach(function (x) {
      var i = x.lastIndexOf(':');
      if (i > 0) o[x.slice(0, i)] = num(x.slice(i + 1));
    });
    return o;
  }
  function studyText(o) { return Object.keys(o).sort().map(function (k) { return k + ':' + o[k]; }).join(','); }
  function studyUnits(s) { var o = parseStudy(s); return Object.keys(o).reduce(function (a, k) { return a + o[k]; }, 0); }
  function study(m, req) {
    var t = today(), date = String(req.date || t);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > t || date < TQ.addDays(t, -BACKFILL_DAYS)) return state(m);
    var units = req.units && typeof req.units === 'object' ? req.units : {};
    var row = dayRow(m.code, date), cur = parseStudy(row && row.study), changed = false;
    Object.keys(units).slice(0, MAX_BOOKS).forEach(function (id) {
      var u = Math.floor(num(units[id]));
      if (!BOOK_RE.test(id) || u < 1) return;
      u = Math.min(u, MAX_UNITS);
      if (u > (cur[id] || 0)) { cur[id] = u; changed = true; }
    });
    if (changed) {
      if (!row) newDayRow(m, date);
      var c = up(m.code);
      store.update('Days', function (d) { return up(d.code) === c && d.date === date; }, { study: studyText(cur) });
    }
    return state(m);
  }

  var BACKFILL_DAYS = 2; // 다시 보낸 기록은 이틀 전까지만 그날로 인정
  var SID_RE = /^[A-Za-z0-9_-]{6,40}$/;
  function touch(m, req) {
    var date = null, t = today();
    if (req.date !== undefined && req.date !== null && req.date !== '') {
      date = String(req.date);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > t || date < TQ.addDays(t, -BACKFILL_DAYS)) return state(m); // 너무 오래된 것은 조용히 버림
    }
    var sid = req.sid && SID_RE.test(String(req.sid)) ? String(req.sid) : '';
    changeTouch(m, req.type, 1, date, sid);
    var lv = tryLevelUp(m.code, thisWeek());
    var s = state(m);
    s.leveledUp = lv.leveledUp;
    s.giftLevel = lv.giftLevel;
    return s;
  }
  function undoTouch(m, req) { changeTouch(m, req.type, -1); return state(m); }

  // ---------- 이번 달 수정P (본인이 적음, 시트 Monthly: month | code | name | hq | p | updatedAt) ----------
  var MAX_P = 1000000000;
  function thisMonth() { return today().slice(0, 7); }
  function monthP(code, month) {
    var c = up(code);
    var r = store.all('Monthly').filter(function (x) { return up(x.code) === c && x.month === month; })[0];
    return r ? num(r.p) : null;
  }
  function setMonthP(m, req) {
    var p = Math.round(Number(String(req.p == null ? '' : req.p).replace(/[,\s원]/g, '')));
    if (!isFinite(p) || p < 0 || p > MAX_P) fail('수정P를 숫자로 적어주세요.');
    var mo = thisMonth(), c = up(m.code), row = { p: p, updatedAt: nowIso(), name: m.name, hq: m.hq };
    var n = store.update('Monthly', function (x) { return up(x.code) === c && x.month === mo; }, row);
    if (!n) store.insert('Monthly', Object.assign({ month: mo, code: c }, row));
    return state(m);
  }

  // ---------- 체결 ----------
  function publicDeal(d) {
    return { id: d.id, code: up(d.code), name: d.name, hq: d.hq, date: d.date, product: d.product, premium: num(d.premium),
      memo: d.memo || '', status: d.status, reviewer: d.reviewer || '', reviewedAt: d.reviewedAt || '', note: d.note || '',
      createdAt: d.createdAt };
  }
  function submitDeal(m, req) {
    var f = { date: String(req.date || ''), product: String(req.product || '').trim(), premium: req.premium,
      memo: String(req.memo || '').trim() };
    var bad = TQ.validateDeal(f);
    if (bad) fail(bad);
    var t = today();
    if (f.date > t || f.date < TQ.addDays(t, -DEAL_BACK_DAYS)) fail('체결일은 최근 2주 안으로 골라주세요.');
    var d = { id: 'D' + deps.randomHex(6), code: up(m.code), name: m.name, hq: m.hq, date: f.date, product: f.product,
      premium: Math.round(Number(f.premium)), memo: f.memo, status: 'pending', reviewer: '', reviewedAt: '', note: '',
      createdAt: nowIso() };
    store.insert('Deals', d);
    return { deal: publicDeal(d) };
  }
  function myDeals(m) {
    var c = up(m.code);
    var list = store.all('Deals').filter(function (d) { return up(d.code) === c; });
    list.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    return { deals: list.slice(0, 30).map(publicDeal) };
  }

  // ---------- 비밀번호 ----------
  function changePin(m, req) {
    if (hashPin(m.salt, String(req.oldPin || '')) !== m.pinHash) fail('지금 비밀번호가 맞지 않아요.');
    var bad = TQ.validatePin(req.newPin);
    if (bad) fail(bad);
    var salt = deps.randomHex(8);
    store.update('Members', byCode(m.code), { salt: salt, pinHash: hashPin(salt, String(req.newPin)) });
    return {};
  }
  function logout(token) {
    store.remove('Sessions', function (s) { return s.token === token; });
    return {};
  }

  // ---------- 관리자 ----------
  function requireAdmin(m) { if (ADMIN_ROLES.indexOf(m.role) < 0) fail(MSG.denied); }
  function canSeeHq(m, hq) { return m.role === 'super' || m.hq === hq; }
  function visibleHqs(m) { return m.role === 'super' ? TQ.HQ_LIST.slice() : [m.hq]; }

  function adminOverview(m, req) {
    requireAdmin(m);
    var hqs = visibleHqs(m);
    var hq = req.hq && hqs.indexOf(req.hq) >= 0 ? req.hq : hqs[0];
    var w = thisWeek(), t = today();
    var members = store.all('Members').filter(function (x) { return x.hq === hq; }).map(function (x) {
      var st = weekStats(x.code, w), row = dayRow(x.code, t);
      return { code: up(x.code), name: x.name, role: x.role || 'member', level: num(x.level) || 1,
        todayCount: row ? num(row.count) : 0, todayLog: parseLog(row && row.log), monthP: monthP(x.code, t.slice(0, 7)), daysMet: st.daysMet, approvedDeals: st.approvedDeals,
        pendingDeals: st.pendingDeals, weekTouches: st.touches };
    });
    members.sort(function (a, b) { return b.level - a.level || String(a.name).localeCompare(String(b.name), 'ko'); });
    var pending = store.all('Deals').filter(function (d) { return d.hq === hq && d.status === 'pending'; });
    pending.sort(function (a, b) { return String(a.createdAt).localeCompare(String(b.createdAt)); });
    var gifts = store.all('Gifts').filter(function (g) { return g.hq === hq && !isTrue(g.given); })
      .map(function (g) { return { code: up(g.code), name: g.name, level: num(g.level), reachedAt: g.reachedAt }; });
    return { hqs: hqs, hq: hq, myRole: m.role, members: members, pending: pending.map(publicDeal), gifts: gifts };
  }

  // ---------- 현황판: 사람별 오늘·이번 주·이번 달 (사용자 "제가 볼 수 있는 사용자별 현황 대쉬보드") ----------
  // 최고관리자는 '전체'(모든 본부, 목록에 없는 본부 포함), 본부장·관리자는 자기 본부만
  var ALL_HQ = '전체';
  function dashboard(m, req) {
    requireAdmin(m);
    var members = store.all('Members');
    var hqs = visibleHqs(m);
    if (m.role === 'super') {
      members.forEach(function (x) { if (x.hq && hqs.indexOf(x.hq) < 0) hqs.push(x.hq); });
      hqs = [ALL_HQ].concat(hqs);
    }
    var hq = req.hq && hqs.indexOf(req.hq) >= 0 ? req.hq : hqs[0];
    var t = today(), w = thisWeek(), dates = TQ.weekDates(w), mo = t.slice(0, 7);
    var days = store.all('Days').filter(function (d) { return dates.indexOf(d.date) >= 0; });
    var monthly = store.all('Monthly').filter(function (r) { return r.month === mo; });
    var deals = store.all('Deals').filter(function (d) { return TQ.weekStartOf(d.date) === w; });
    var rows = members.filter(function (x) { return hq === ALL_HQ || x.hq === hq; })   // '전체'는 최고관리자에게만 있음
      .map(function (x) {
        var c = up(x.code), mine = days.filter(function (d) { return up(d.code) === c; });
        var row = mine.filter(function (d) { return d.date === t; })[0] || null;
        var log = parseLog(row && row.log), byType = {};
        TQ.TOUCH_TYPES.forEach(function (k) { byType[k] = row ? num(row[k]) : 0; });
        var mp = monthly.filter(function (r) { return up(r.code) === c; })[0];
        return {
          code: c, name: x.name, hq: x.hq, role: x.role || 'member', level: num(x.level) || 1,
          todayCount: row ? num(row.count) : 0, goal: row ? num(row.goal) : TQ.goalFor(num(x.level) || 1), byType: byType,
          todayPlan: row ? num(row[TQ.PLAN_TYPE]) : 0, todayStudy: studyUnits(row && row.study),
          lastTime: log.length ? log[log.length - 1].t : '',
          daysMet: mine.filter(function (d) { return isTrue(d.met); }).length,
          weekTouches: mine.reduce(function (s, d) { return s + num(d.count); }, 0),
          studyDays: mine.filter(function (d) { return studyUnits(d.study) > 0; }).length,
          approvedDeals: deals.filter(function (d) { return up(d.code) === c && d.status === 'approved'; }).length,
          monthP: mp ? num(mp.p) : null
        };
      });
    return { today: t, week: w, hqs: hqs, hq: hq, myRole: m.role, rows: rows };
  }

  function reviewDeal(m, req) {
    requireAdmin(m);
    var d = store.all('Deals').filter(function (x) { return x.id === req.id; })[0];
    if (!d || !canSeeHq(m, d.hq)) fail(MSG.denied);
    if (d.status !== 'pending') fail('이미 처리된 체결이에요.');
    if (req.decision !== 'approve' && req.decision !== 'reject') fail(MSG.unknown);
    var patch = { status: req.decision === 'approve' ? 'approved' : 'rejected', reviewer: m.name,
      reviewedAt: nowIso(), note: String(req.note || '').slice(0, 100) };
    store.update('Deals', function (x) { return x.id === d.id; }, patch);
    var lv = { leveledUp: false, level: 0, giftLevel: null };
    if (patch.status === 'approved' && TQ.weekStartOf(d.date) === thisWeek()) lv = tryLevelUp(d.code, thisWeek());
    var after = store.all('Deals').filter(function (x) { return x.id === d.id; })[0];
    return { deal: publicDeal(after), leveledUp: lv.leveledUp, level: lv.level, giftLevel: lv.giftLevel };
  }

  function targetInScope(m, code) {
    var target = findMember(code);
    if (!target || !canSeeHq(m, target.hq)) fail(MSG.denied);
    return target;
  }

  function resetPin(m, req) {
    requireAdmin(m);
    var target = targetInScope(m, req.code);
    if (target.role === 'super' && m.role !== 'super') fail(MSG.denied);
    var pin = String(parseInt(deps.randomHex(2), 16) % 10000);
    while (pin.length < 4) pin = '0' + pin;
    var salt = deps.randomHex(8);
    store.update('Members', byCode(target.code), { salt: salt, pinHash: hashPin(salt, pin), failCount: 0, lockUntil: '' });
    var c = up(target.code);
    store.remove('Sessions', function (s) { return up(s.code) === c; });
    return { tempPin: pin };
  }

  function setRole(m, req) {
    requireAdmin(m);
    var target = targetInScope(m, req.code), role = req.role;
    if (up(target.code) === up(m.code) || target.role === 'super') fail(MSG.denied);
    if (m.role === 'head') {
      var allowed = (role === 'admin' || role === 'member') && (target.role === 'admin' || target.role === 'member' || !target.role);
      if (!allowed) fail(MSG.denied);
    } else if (m.role === 'super') {
      if (['member', 'admin', 'head'].indexOf(role) < 0) fail(MSG.denied);
    } else {
      fail(MSG.denied);
    }
    store.update('Members', byCode(target.code), { role: role });
    return { code: up(target.code), role: role };
  }

  function giftDone(m, req) {
    requireAdmin(m);
    var c = up(req.code), lv = num(req.level);
    var g = store.all('Gifts').filter(function (x) { return up(x.code) === c && num(x.level) === lv; })[0];
    if (!g || !canSeeHq(m, g.hq)) fail(MSG.denied);
    store.update('Gifts', function (x) { return up(x.code) === c && num(x.level) === lv; },
      { given: true, givenBy: m.name, givenAt: nowIso() });
    return {};
  }

  // ---------- 주간 정산 ----------
  function weeklySettle() {
    return store.withLock(function () {
      var lastWeek = TQ.addDays(thisWeek(), -7);
      var done = {};
      store.all('Weeks').forEach(function (r) { if (r.week === lastWeek) done[up(r.code)] = true; });
      var count = 0;
      store.all('Members').forEach(function (m) {
        var c = up(m.code);
        if (done[c]) return;
        var before = num(m.level) || 1;
        var lv = tryLevelUp(c, lastWeek);
        var st = weekStats(c, lastWeek);
        var afterUp = lv.leveledUp ? lv.level : before;
        var after = TQ.levelAfterIdleCheck(afterUp, st.touches);
        if (after !== afterUp) store.update('Members', byCode(c), { level: after });
        store.insert('Weeks', { week: lastWeek, code: c, levelBefore: before, levelAfter: after, weekTouches: st.touches,
          daysMet: st.daysMet, dealsApproved: st.approvedDeals,
          result: after > before ? 'up' : after < before ? 'down' : 'keep', settledAt: nowIso() });
        count++;
      });
      return count;
    });
  }

  // ---------- 요청 처리 ----------
  // ---------- 스영툴 아이디로 바로 입장 (사용자 "스영툴 회원가입한 아이디로 바로 등록되게 해서 별도 회원가입없이") ----------
  // 스영툴 문지기가 서명한 입장권 "tq1|사번|이름|본부|만료(ms)" + 서명. 서명 확인은 deps.verifyTicket (구글 쪽은 공개키만 가짐)
  // 처음 온 사번이면 퀘스트 회원을 자동으로 만든다 (비밀번호 없음 → 옛 번호 로그인은 못 함)
  var TICKET_MAX_MS = 10 * 60000, SSO_MSG = '스영툴에서 다시 들어와 주세요.';
  function sso(req) {
    var payload = String(req.payload || ''), parts = payload.split('|');
    if (parts.length !== 5 || parts[0] !== 'tq1' || !/^\d{9}$/.test(parts[1])) fail(SSO_MSG);
    if (typeof deps.verifyTicket !== 'function' || !deps.verifyTicket(payload, String(req.sig || ''))) fail(SSO_MSG);
    var exp = Number(parts[4]), now = deps.now().getTime();
    if (!(exp > now && exp <= now + TICKET_MAX_MS)) fail(SSO_MSG);
    var code = up(parts[1]), m = findMember(code), hq = TQ.normalizeHq(parts[3]) || '기타';
    // 예전에 제각각으로 들어온 본부명도 들어올 때 4개 본부로 맞춤
    if (m && m.hq !== hq && TQ.HQ_LIST.indexOf(hq) >= 0 && TQ.HQ_LIST.indexOf(m.hq) < 0) {
      store.update('Members', byCode(code), { hq: hq });
      m.hq = hq;
    }
    if (!m) {
      m = { code: code, name: String(parts[2]).trim() || code, hq: hq, role: 'member', level: 1, pinHash: '', salt: '',
        failCount: 0, lockUntil: '', lastLevelUpWeek: '', createdAt: nowIso() };
      store.insert('Members', m);
    }
    return { token: newSession(code), me: publicMe(m), state: state(m) };
  }

  var PUBLIC = { signup: signup, login: login, sso: sso };
  var PRIVATE = { state: state, touch: touch, undoTouch: undoTouch, study: study, submitDeal: submitDeal, myDeals: myDeals,
    setMonthP: setMonthP, changePin: changePin, adminOverview: adminOverview, dashboard: dashboard, reviewDeal: reviewDeal, resetPin: resetPin,
    setRole: setRole, giftDone: giftDone };
  var READ_ONLY = { state: true, myDeals: true, adminOverview: true, dashboard: true };

  function handle(req) {
    try {
      req = req || {};
      var action = req.action;
      var run;
      if (PUBLIC[action]) {
        run = function () { return PUBLIC[action](req); };
      } else if (action === 'logout') {
        run = function () { return logout(req.token); };
      } else if (PRIVATE[action]) {
        run = function () { return PRIVATE[action](memberFromToken(req.token), req); };
      } else {
        fail(MSG.unknown);
      }
      var data = READ_ONLY[action] ? run() : store.withLock(run);
      return { ok: true, data: data };
    } catch (e) {
      if (e instanceof UserError) return { ok: false, error: e.message };
      deps.log(e);
      return { ok: false, error: MSG.retry };
    }
  }

  return { handle: handle, weeklySettle: weeklySettle, tryLevelUp: tryLevelUp };
}

/* 순수 자바스크립트 SHA-256 (16진수). Apps Script와 브라우저에서 똑같이 동작. */
function sha256(text) {
  var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,
    0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,
    0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,
    0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,
    0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  var bytes = [], s = unescape(encodeURIComponent(String(text)));
  for (var i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i));
  var bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  var hi = Math.floor(bitLen / 0x100000000), lo = bitLen >>> 0;
  bytes.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255,
    (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
  var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  var W = new Array(64);
  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
  for (var off = 0; off < bytes.length; off += 64) {
    for (var t = 0; t < 16; t++) {
      var j = off + t * 4;
      W[t] = ((bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3]) >>> 0;
    }
    for (t = 16; t < 64; t++) {
      var s0 = rotr(W[t - 15], 7) ^ rotr(W[t - 15], 18) ^ (W[t - 15] >>> 3);
      var s1 = rotr(W[t - 2], 17) ^ rotr(W[t - 2], 19) ^ (W[t - 2] >>> 10);
      W[t] = (W[t - 16] + s0 + W[t - 7] + s1) >>> 0;
    }
    var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (t = 0; t < 64; t++) {
      var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      var ch = (e & f) ^ (~e & g);
      var t1 = (h + S1 + ch + K[t] + W[t]) >>> 0;
      var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      var maj = (a & b) ^ (a & c) ^ (b & c);
      var t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H.map(function (x) { return ('00000000' + x.toString(16)).slice(-8); }).join('');
}
