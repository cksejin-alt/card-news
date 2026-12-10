/*
 * 연습용 저장소: 구글 시트를 설치하기 전, 이 브라우저(localStorage)에 저장해서 화면을 시험한다.
 * 서버 규칙은 server.js 그대로 쓴다.
 */
var MockServer = (function () {
  var PREFIX = 'tq_mock_';
  var TABLES = ['Members', 'Sessions', 'Days', 'Deals', 'Gifts', 'Weeks', 'Monthly'];
  var DELAY_MS = 150;
  var memory = {}; // localStorage를 못 쓰는 환경용

  function load(table) {
    try {
      var raw = localStorage.getItem(PREFIX + table);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return memory[table] ? memory[table].slice() : []; }
  }
  function save(table, rows) {
    try { localStorage.setItem(PREFIX + table, JSON.stringify(rows)); }
    catch (e) { memory[table] = rows.slice(); }
  }

  var store = {
    all: function (t) { return load(t).map(function (r) { return Object.assign({}, r); }); },
    insert: function (t, row) { var rows = load(t); rows.push(Object.assign({}, row)); save(t, rows); },
    update: function (t, match, patch) {
      var rows = load(t), n = 0;
      rows.forEach(function (r, i) { if (match(r)) { rows[i] = Object.assign({}, r, patch); n++; } });
      save(t, rows);
      return n;
    },
    remove: function (t, match) {
      var rows = load(t), kept = rows.filter(function (r) { return !match(r); });
      save(t, kept);
      return rows.length - kept.length;
    },
    withLock: function (fn) { return fn(); }
  };

  function randomHex(n) {
    var a = new Uint8Array(n);
    crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  var server = createServer(store, { now: function () { return new Date(); }, randomHex: randomHex, log: function (e) { console.error(e); } });

  function call(body) {
    var copy = JSON.parse(JSON.stringify(body || {}));
    return new Promise(function (resolve) {
      setTimeout(function () { resolve(JSON.parse(JSON.stringify(server.handle(copy)))); }, DELAY_MS);
    });
  }

  function reset() { TABLES.forEach(function (t) { try { localStorage.removeItem(PREFIX + t); } catch (e) { delete memory[t]; } }); }

  // 시험용 사람들: 최고관리자 ADMIN/0000, 본부별 설계사 3명 (비밀번호 1111)
  function seedDemo() {
    if (store.all('Members').length) return false;
    var people = [
      ['ADMIN', '최고관리자', '천안본부', 'super', 12],
      ['CA01', '김하늘', '천안본부', 'head', 23], ['CA02', '이바다', '천안본부', 'member', 7], ['CA03', '박구름', '천안본부', 'member', 2],
      ['DS01', '최솔', '천안다솔본부', 'head', 31], ['DS02', '정다솜', '천안다솔본부', 'member', 11], ['DS03', '한별', '천안다솔본부', 'member', 4],
      ['TP01', '오탑', '천안탑본부', 'head', 42], ['TP02', '윤산', '천안탑본부', 'member', 9], ['TP03', '장미', '천안탑본부', 'member', 1],
      ['GR01', '강가람', '천안가람본부', 'head', 19], ['GR02', '서나래', '천안가람본부', 'member', 5], ['GR03', '임새봄', '천안가람본부', 'member', 3]
    ];
    var now = new Date().toISOString(), today = TQ.todayKST(), week = TQ.weekStartOf(today);
    people.forEach(function (p, i) {
      var salt = randomHex(8), pin = p[0] === 'ADMIN' ? '0000' : '1111';
      store.insert('Members', { code: p[0], name: p[1], hq: p[2], role: p[3], level: p[4], pinHash: sha256(salt + pin), salt: salt,
        failCount: 0, lockUntil: '', lastLevelUpWeek: '', createdAt: now });
      TQ.weekDates(week).filter(function (d) { return d < today; }).forEach(function (date, k) {
        var goal = TQ.goalFor(p[4]), count = (i + k) % 3 === 0 ? 0 : goal + ((i + k) % 2);
        if (!count) return;
        store.insert('Days', { date: date, code: p[0], count: count, goal: goal, met: count >= goal, '우체통': count, '돈되는정보': 0, '운세': 0 });
      });
      if (p[3] === 'member' && i % 2 === 0) {
        store.insert('Deals', { id: 'D' + randomHex(6), code: p[0], name: p[1], hq: p[2], date: today, product: '운전자보험',
          premium: 30000 + i * 1000, memo: '', status: 'pending', reviewer: '', reviewedAt: '', note: '', createdAt: now });
      }
    });
    store.insert('Gifts', { code: 'DS02', name: '정다솜', hq: '천안다솔본부', level: 10, reachedAt: now, given: false, givenBy: '', givenAt: '' });
    return true;
  }

  return { call: call, reset: reset, seedDemo: seedDemo, settle: function () { return server.weeklySettle(); } };
})();
