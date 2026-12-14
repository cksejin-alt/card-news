/* 저장소 — 시안 단계: 이 기기(localStorage)에 가상 데이터 저장.
   2단계에서 구글 시트(Apps Script) 연결로 같은 함수 이름 그대로 바꿉니다. */
(function () {
  'use strict';
  const KEY = 'tc.demo.v1';
  const DAY = 864e5;
  const now = Date.now();
  const iso = (daysAgo) => new Date(now - daysAgo * DAY).toISOString().slice(0, 10);
  const ts = (daysAgo, h = 11) => { const d = new Date(now - daysAgo * DAY); d.setHours(h, 20, 0, 0); return d.getTime(); };

  function seed() {
    const me = { id: 'yoonseo.ha', name: '하윤서', branch: '천안본부', role: 'admin', status: 'ok', joined: iso(40), phone: '010-0000-0000' };
    const C = (id, name, gender, age, job, region, address, products, premium, ago, memo) =>
      ({ id, name, gender, age, job, region, address, products, premium, phone: '010-0000-' + String(1000 + id.length * 37 + age).slice(-4), transferDate: iso(ago), memo, owner: me.id, createdAt: ts(ago) });
    const customers = [
      C('c01', '박도현', 'M', 67, '은퇴', '천안 동남구', '천안시 동남구 신부동', ['실손', '종신·정기'], 148000, 12, '전 담당자와 10년 넘게 거래. 무릎 수술 이력.'),
      C('c02', '이서진', 'F', 34, '직장인', '천안 서북구', '천안시 서북구 불당동', ['실손', '암·건강'], 86000, 4, '삼성 디스플레이 근무, 교대 근무.'),
      C('c03', '김하늘', 'F', 41, '주부', '아산', '아산시 배방읍', ['어린이', '실손'], 112000, 9, '자녀 2명 (7세, 4세).'),
      C('c04', '정민준', 'M', 52, '자영업', '천안 동남구', '천안시 동남구 신방동', ['화재·재물', '운전자'], 97000, 2, '신방동 음식점 운영. 오후 3~5시 한가.'),
      C('c05', '오예린', 'F', 28, '사회초년생', '세종', '세종시 나성동', ['실손'], 32000, 0, ''),
      C('c06', '최시우', 'M', 45, '공무원·교사', '천안 서북구', '천안시 서북구 쌍용동', ['종신·정기', '연금·저축'], 254000, 33, '중학교 교사.'),
      C('c07', '한지원', 'F', 72, '은퇴', '평택', '평택시 비전동', ['실손', '암·건강'], 131000, 6, '딸이 대신 전화 받는 경우 많음.'),
      C('c08', '윤가람', 'M', 38, '전문직', '서울·경기', '수원시 영통구', ['운전자', '암·건강'], 74000, 18, '약사. 점심시간에만 통화 가능.'),
      C('c09', '서민재', 'M', 59, '자영업', '아산', '아산시 온양동', ['화재·재물', '실손'], 165000, 40, '온양 전통시장 상가.'),
      C('c10', '장은솔', 'F', 47, '직장인', '청주', '청주시 흥덕구', ['암·건강', '연금·저축'], 189000, 1, ''),
      C('c11', '문태호', 'M', 63, '자영업', '천안 서북구', '천안시 서북구 성정동', ['종신·정기', '화재·재물'], 302000, 95, '공업사 운영.'),
      C('c12', '권나래', 'F', 31, '직장인', '대전', '대전시 유성구', ['어린이', '실손'], 68000, 24, '육아휴직 중.')
    ];
    const T = (cid, step, method, result, ago, memo = '', h = 11) => ({ id: cid + '-' + step + '-' + ago, cid, step, method, result, memo, at: ts(ago, h), uid: me.id });
    const touches = [
      T('c01', 1, 'call', 'good', 12, '반갑게 받으심. 무릎 수술 청구 문의.'),
      T('c01', 2, 'sms', 'ok', 9, '연락처 문자 보냄.'),
      T('c01', 3, 'visit', 'good', 2, '집 방문, 증권 정리해 드림. 차 대접 받음.', 15),
      T('c02', 1, 'sms', 'ok', 4, '답장: "네 감사합니다"'),
      T('c03', 1, 'sms', 'good', 9, '아이 실손 청구 방법 물어보심.', 20),
      T('c03', 2, 'call', 'good', 6, '통화 10분. 둘째 진료비 청구 도와드림.'),
      T('c06', 1, 'sms', 'ok', 33), T('c06', 2, 'call', 'miss', 30), T('c06', 3, 'policy', 'good', 22, '학교 앞에서 증권 전달.'),
      T('c06', 4, 'call', 'ok', 3, '연금 납입 현황 안내.'),
      T('c07', 1, 'call', 'miss', 6, '부재. 딸이 받음.'),
      T('c08', 1, 'sms', 'ok', 18), T('c08', 2, 'call', 'good', 15, '점심시간 통화.'),
      T('c09', 1, 'call', 'no', 40, '바쁘다고 끊으심.'), T('c09', 2, 'sms', 'ok', 37, '연락처만 남김.'), T('c09', 3, 'letter', 'good', 28, '편지 받고 먼저 전화 주심!'),
      T('c09', 4, 'visit', 'good', 8, '상가 방문, 화재 주소 확인.'),
      T('c11', 1, 'call', 'good', 95), T('c11', 2, 'sms', 'ok', 92), T('c11', 3, 'visit', 'good', 84), T('c11', 4, 'check', 'good', 64), T('c11', 5, 'season', 'good', 5, '송년 안부 문자.'),
      T('c12', 1, 'sms', 'miss', 24), T('c12', 2, 'call', 'ok', 20)
    ];
    // 관리자 화면용 가상 설계사
    const names = [['하윤서', '천안본부'], ['박도윤', '천안본부'], ['김서아', '천안다솔본부'], ['이준호', '천안다솔본부'], ['정하린', '천안탑본부'], ['최지안', '천안탑본부'], ['강민서', '천안가람본부'], ['조은우', '천안가람본부'], ['윤채원', '천안다솔본부'], ['임도하', '천안가람본부'], ['송지우', '천안탑본부'], ['배서윤', '천안본부']];
    const users = names.map(([name, branch], i) => {
      const status = i === 10 || i === 11 ? 'wait' : i === 9 ? 'off' : 'ok';
      const cust = status === 'wait' ? 0 : [12, 23, 17, 8, 31, 14, 19, 5, 11, 3][i] || 0;
      const t30 = status === 'wait' ? 0 : [24, 41, 22, 6, 58, 17, 33, 2, 15, 0][i] || 0;
      const seen = status === 'wait' ? null : now - [0.02, 0.1, 0.4, 6, 0.05, 1.3, 0.2, 12, 2, 40][i] * DAY;
      const spark = Array.from({ length: 14 }, (_, k) => status === 'ok' ? Math.max(0, Math.round((t30 / 30) * (0.4 + ((i * 7 + k * 13) % 10) / 7))) : 0);
      return { id: i === 0 ? me.id : 'fc' + (i + 1), name, branch, status, customers: cust, touches30: t30, firstDone: Math.min(cust, Math.round(cust * [1, .87, .76, .5, .94, .64, .84, .4, .73, .33][i] || 0)), lastSeen: seen, spark, joined: iso(60 - i * 3) };
    });
    return { me, customers, touches, users, session: null, v: 1 };
  }

  const API = ((window.TC_CONFIG || {}).API_URL || '').trim();
  if (API) { window.Store = remoteStore(API); return; }

  let db;
  try { db = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { db = null; }
  if (!db || db.v !== 1) db = seed();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* 사생활 보호 모드 등: 화면은 계속 동작 */ } };

  window.Store = {
    remote: false,
    boot() { return Promise.resolve(); },
    event() { /* 시안: 기록 안 함 */ },
    checkin() {   // 시안: 이 기기에만 저장
      const kst = (t) => new Date(t + 9 * 36e5).toISOString().slice(0, 10), today = kst(Date.now()), yest = kst(Date.now() - 864e5);
      const m = db.me, before = m.xp || 0;
      if (m.xpDay === today) return Promise.resolve({ already: true, xp: before, gains: [] });
      const streak = m.xpDay === yest ? (m.streak || 0) + 1 : 1;
      const gains = [{ label: '오늘의 출석', n: 10 }, { label: `연속 ${streak}일 접속`, n: Math.min(streak, 7) * 2 }, { label: '행운 보너스', n: 1 + Math.floor(Math.random() * 10) }];
      const xp = before + gains.reduce((a, g) => a + g.n, 0);
      db.me = { ...m, xp, xpDay: today, streak }; save();
      return Promise.resolve({ already: false, before, xp, streak, gains });
    },
    get me() { return db.me; },
    get session() { return db.session; },
    login(branch, name, id) {
      db.me = { ...db.me, branch: branch || db.me.branch, name: name || db.me.name, id: id || db.me.id };
      db.users[0] = { ...db.users[0], name: db.me.name, branch: db.me.branch, lastSeen: Date.now() };
      db.session = { at: Date.now() }; save();
    },
    logout() { db.session = null; save(); },
    setMe(patch) { db.me = { ...db.me, ...patch }; save(); },
    customers() { return db.customers.slice(); },
    customer(id) { return db.customers.find(c => c.id === id); },
    addCustomer(c) {
      const id = 'c' + Date.now().toString(36), gains = window.TC?.customerAward ? TC.customerAward(c, db.customers) : [];
      db.customers = [{ ...c, id, owner: db.me.id, createdAt: Date.now() }, ...db.customers];
      const before = db.me.xp || 0, xp = before + gains.reduce((a, g) => a + g.n, 0);
      db.me = { ...db.me, xp }; save();
      if (gains.length) setTimeout(() => window.XP?.show({ before, xp, gains }, db.me, { eyebrow: 'New Client', title: '고객 등록 <em>보너스!</em>', button: '로드맵 보기' }), 400);
      return id;
    },
    touches() { return db.touches.slice(); },
    addTouch(t) {
      const gains = window.TC?.touchAward ? TC.touchAward(t, db.touches) : [];
      db.touches = [...db.touches, { ...t, id: t.cid + '-' + Date.now(), at: Date.now(), uid: db.me.id }];
      const before = db.me.xp || 0, xp = before + gains.reduce((a, g) => a + g.n, 0);
      db.me = { ...db.me, xp }; save();
      if (gains.length) setTimeout(() => window.XP?.pop({ before, xp, gains }, db.me), 400);
    },
    shares() { return (db.shares || []).slice(); },
    addShare(s) {   // 스영툴 자료 보냄 (보장 제안서·돈되는 정보·우체통) → 경험치
      const gains = window.TC?.shareAward ? TC.shareAward(s, db.shares) : [];
      const open = !!window.TC?.SHARE_OPEN_KINDS?.[s.kind];   // 시안: 보장 제안서·돈되는 정보는 '열람 대기'로만 남음
      if (open && (db.shares || []).some(x => x.ref && x.ref === s.ref)) return Promise.resolve({ gains: [], status: 'sent' });
      db.shares = [...(db.shares || []), { id: s.cid + '-' + s.kind + '-' + Date.now(), cid: s.cid, kind: s.kind, at: Date.now(), ref: s.ref || '', status: open ? 'sent' : 'done', xp: gains[0]?.n || 0 }];
      const before = db.me.xp || 0, xp = before + gains.reduce((a, g) => a + g.n, 0);
      db.me = { ...db.me, xp }; save();
      return Promise.resolve({ before, xp, gains, status: open ? 'sent' : 'done' });
    },
    users() { return db.users.slice(); },
    adminCustomers() {   // 시안: 내 고객만 (담당자 = 나)
      const ts = db.touches;
      return Promise.resolve({
        customers: db.customers.map(c => { const mine = ts.filter(t => t.cid === c.id); return { ...c, owner: db.me.id, ownerName: db.me.name, steps: new Set(mine.map(t => t.step)).size, last: mine.sort((a, b) => b.at - a.at)[0] || null }; }),
        users: db.users.filter(u => u.status === 'ok').map(u => ({ id: u.id, name: u.name, branch: u.branch }))
      });
    },
    reassign(cids, to) {   // 시안: 다른 설계사에게 넘기면 내 목록에서 빠짐
      const before = db.customers.length;
      if (to !== db.me.id) db.customers = db.customers.filter(c => !cids.includes(c.id));
      save(); return Promise.resolve({ moved: before - db.customers.length });
    },
    adminUser(uid) {   // 시안: 내 계정만 실제 기록, 다른 설계사는 빈 기록
      const u = db.users.find(x => x.id === uid) || {};
      const mine = uid === db.me.id;
      return Promise.resolve({ user: { ...u, title: mine ? db.me.title : '' }, lastSeen: u.lastSeen,
        customers: mine ? db.customers : [], touches: mine ? db.touches : [],
        logs: mine ? [{ at: Date.now(), action: 'login', detail: '' }] : [] });
    },
    setUserStatus(id, status) { db.users = db.users.map(u => u.id === id ? { ...u, status } : u); save(); },
    reset() { db = seed(); save(); }
  };

  /* ── 구글 시트 연결 모드 ─────────────────────────
     화면은 그대로 동기식으로 읽고, 쓰기는 바로 화면에 반영한 뒤 시트로 보냄.
     고객정보는 이 기기에 저장하지 않음(로그인 토큰만 저장). */
  function remoteStore(url) {
    const TOKEN = 'tc.token.v1';
    let token = null;
    try { token = localStorage.getItem(TOKEN); } catch (e) { token = null; }
    let me = null, customers = [], touches = [], shares = [], users = [], feed = [];
    const say = (msg) => window.UI?.toast?.(msg, 'solar:danger-triangle-linear');

    async function call(action, payload = {}) {
      let res;
      try {
        res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, token, ...payload }), redirect: 'follow' });
      } catch (e) { throw new Error('인터넷 연결을 확인해 주세요'); }
      let j; try { j = await res.json(); } catch (e) { throw new Error('서버 응답을 읽지 못했어요'); }
      if (!j.ok) {
        if (/다시 로그인|이용이 중지/.test(j.error || '')) { clearToken(); me = null; }
        throw new Error(j.error || '처리하지 못했어요');
      }
      return j.data;
    }
    const setToken = (t) => { token = t; try { localStorage.setItem(TOKEN, t); } catch (e) { /* 저장 불가 */ } };
    const clearToken = () => { token = null; saveProfile(null); try { localStorage.removeItem(TOKEN); } catch (e) { /* 저장 불가 */ } };
    let loading = false, pending = false;
    const PROFILE = 'tc.me.v1';   // 이름·본부·직급만 저장 (고객정보는 저장 안 함)
    function loadProfile() { try { const p = JSON.parse(localStorage.getItem(PROFILE) || 'null'); return p && p.id ? p : null; } catch (e) { return null; } }
    function saveProfile(m) { try { if (m) localStorage.setItem(PROFILE, JSON.stringify({ id: m.id, name: m.name, branch: m.branch, role: m.role, title: m.title || '', signName: m.signName || '', phone: m.phone || '', xp: m.xp || 0, xpDay: m.xpDay || '', streak: m.streak || 0 })); else localStorage.removeItem(PROFILE); } catch (e) { /* 저장 불가 */ } }
    const done = (err) => window.dispatchEvent(new CustomEvent('tc:loaded', { detail: err ? err.message : '' }));
    // 시트가 숫자로 바꿔 0이 빠진 번호(1029851010)를 010-2985-1010 으로 되돌려 보여 줌
    const fixPhone = (o) => o && o.phone ? { ...o, phone: (window.UI?.fmtPhone || (x => x))(/^1\d{9}$/.test(String(o.phone).replace(/\D/g, '')) ? '0' + String(o.phone).replace(/\D/g, '') : o.phone) } : o;
    const fixAll = (d) => d && { ...d, ...(d.customers && { customers: d.customers.map(fixPhone) }), ...(d.users && { users: d.users.map(fixPhone) }), ...(d.me && { me: fixPhone(d.me) }), ...(d.user && { user: fixPhone(d.user) }) };
    function fill(d) { d = fixAll(d); saveProfile(d.me); me = d.me; customers = d.customers || []; touches = d.touches || []; shares = d.shares || []; users = d.users || []; feed = d.feed || []; }
    const newId = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

    return {
      remote: true,
      get loading() { return loading; },
      // 다시 들어올 때: 저장해 둔 이름만으로 바로 화면을 열고, 고객 정보는 뒤에서 받아 채움
      boot() {
        if (!token) return Promise.resolve();
        me = loadProfile();
        if (!me) return call('bootstrap').then(fill).catch(() => { clearToken(); me = null; });
        loading = true;
        call('bootstrap').then(d => { fill(d); loading = false; done(); })
          .catch(e => { loading = false; clearToken(); me = null; done(e); });
        return Promise.resolve();
      },
      async refresh() { if (token) fill(await call('bootstrap')); },
      // 처음 들어올 때: 문은 바로 열고, 서버 확인은 뒤에서. 틀리면 입장 화면으로 돌려보냄
      loginRemote(v) {
        me = { id: v.id, name: v.name, branch: v.branch, role: 'fc', phone: '', title: '', signName: '' };
        pending = true; loading = true;
        return call('login', { id: v.id, pw: v.pw, name: v.name, branch: v.branch })
          .then(async d => { setToken(d.token); fill(d.boot || await call('bootstrap')); })
          .then(() => { pending = false; loading = false; done(); },
                e => { pending = false; loading = false; me = null; done(e); throw e; });
      },
      register(f) { return call('register', f); },
      // 스영툴 주소(sytool…workers.dev)에서 열면: 스영툴 로그인으로 바로 입장 (사용자 "별도 회원가입 없이")
      ssoHost: /(^|\.)sytool\.[^.]+\.workers\.dev$/.test(location.hostname),
      async sso() {
        const r = await fetch('/api/tq-ticket', { credentials: 'same-origin', cache: 'no-store' });
        const j = await r.json().catch(() => null);
        if (!j || !j.ok) throw new Error((j && j.error) || '스영툴에 로그인해 주세요');
        pending = true; loading = true;
        try {
          const d = await call('sso', { payload: j.payload, sig: j.sig });
          setToken(d.token); fill(d.boot || await call('bootstrap'));
        } finally { pending = false; loading = false; }
        done();
      },
      get me() { return me || { id: '', name: '', branch: '', role: 'fc', phone: '' }; },
      get session() { return me && (token || pending) ? { token } : null; },
      logout() { call('logout').catch(() => {}); clearToken(); me = null; customers = []; touches = []; shares = []; users = []; feed = []; },
      setMe(patch) {
        me = { ...me, ...patch }; saveProfile(me);
        clearTimeout(this._t); this._t = setTimeout(() => call('setMe', patch).catch(e => say(e.message)), 800);
      },
      customers() { return customers.slice(); },
      customer(id) { return customers.find(c => c.id === id); },
      addCustomer(c) {
        const id = newId(), row = { ...c, id, createdAt: Date.now() };
        customers = [row, ...customers];
        call('addCustomer', { c: row }).then(r => {
          if (r.id !== id) customers = customers.map(x => x.id === id ? { ...x, id: r.id } : x);
          if (r.award?.gains?.length) { me = { ...me, xp: r.award.xp }; saveProfile(me); window.XP?.show(r.award, me, { eyebrow: 'New Client', title: '고객 등록 <em>보너스!</em>', button: '로드맵 보기' }); }
        }).catch(e => { customers = customers.filter(x => x.id !== id); say('고객이 저장되지 않았어요: ' + e.message); });
        return id;
      },
      touches() { return touches.slice(); },
      addTouch(t) {
        const tmp = { ...t, id: 'tmp' + Date.now(), at: Date.now(), uid: me.id };
        touches = [...touches, tmp];
        call('addTouch', { t }).then(saved => {
          touches = touches.map(x => x.id === tmp.id ? saved : x);
          if (saved.award?.gains?.length) { me = { ...me, xp: saved.award.xp }; saveProfile(me); window.XP?.pop(saved.award, me); }
        })
          .catch(e => { touches = touches.filter(x => x.id !== tmp.id); say('기록이 저장되지 않았어요: ' + e.message); });
      },
      shares() { return shares.slice(); },
      addShare(s) {   // 서버가 한 달 한 번 규칙으로 경험치를 정함
        return call('addShare', { s }).then(saved => {
          const row = { id: saved.id, cid: saved.cid, kind: saved.kind, at: saved.at, status: saved.status, openedAt: saved.openedAt, xp: saved.xp };
          shares = [...shares.filter(x => x.id !== row.id), row];
          if (saved.award?.gains?.length) { me = { ...me, xp: saved.award.xp }; saveProfile(me); }
          return { ...(saved.award || { gains: [] }), status: saved.status };
        });
      },
      users() { return users.slice(); },
      feed() { return feed.slice(); },
      adminUser(uid) { return call('adminUser', { uid }).then(fixAll); },
      adminCustomers() { return call('adminCustomers').then(fixAll); },
      async reassign(cids, to) { const r = await call('reassign', { cids, to }); await this.refresh(); return r; },
      setUserStatus(id, status) {
        users = users.map(u => u.id === id ? { ...u, status } : u);
        call('setStatus', { uid: id, status }).then(r => { users = r.users; window.UI?.render?.(); }).catch(e => say(e.message));
      },
      async checkin() {   // 하루 한 번 접속 경험치 (서버가 날짜 확인)
        const r = await call('checkin');
        me = { ...me, xp: r.xp, streak: r.streak, xpDay: new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10) }; saveProfile(me);
        return r;
      },
      event(name, detail) { if (token) call('event', { name, detail: String(detail || '').slice(0, 100) }).catch(() => {}); },
      reset() { /* 시트 모드에서는 지우지 않음 */ }
    };
  }
})();
