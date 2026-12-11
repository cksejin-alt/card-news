/*
 * 📚 오늘의 공부 퀘스트 — 1등만 보는 비밀서재(../library/)의 읽기 기록을 읽어서 보여준다.
 * 기록은 서재가 이 기기 브라우저(localStorage 'secretlib.study')에 남긴다. (같은 주소라 함께 씀)
 * 1개 = 짧은 책(15장 이하)은 오늘 모든 장을 읽기, 긴 책은 10장마다. 한 장은 3초 넘게 봐야 인정.
 * 이 숫자들은 서재(library/index.html)의 SHORT_MAX·LONG_UNIT과 같아야 한다.
 */
var Study = (function () {
  var GOAL = 1;
  var SHORT_MAX = 15, PICKS = 3;
  var STUDY_KEY = 'secretlib.study', LIB_KEY = 'secretlib.v1', CHEER_KEY = 'tq_study_cheered';
  var LIB = '../library/';
  var $ = UI.$;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function localDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function read(key) { try { return JSON.parse(localStorage.getItem(key)) || null; } catch (e) { return null; } }

  function books() {
    var now = Date.now();
    return (window.BOOKS || []).filter(function (b) { return !b.until || now <= new Date(b.until + 'T23:59:59').getTime(); });
  }
  function dayRecord(date) { var s = read(STUDY_KEY); return (s && s.days && s.days[date]) || {}; }
  // 이 기기에서 그날 한 것 {책id: 개수}
  function localMap(date) {
    var day = dayRecord(date), o = {};
    Object.keys(day).forEach(function (k) { if (day[k].u > 0) o[k] = day[k].u; });
    return o;
  }
  // 휴대폰·PC 합치기 (사용자 "휴대폰에서 한거랑 PC에서 한거랑 합산해주세요"): 서버 기록과 이 기기 기록 중 책마다 큰 값
  function mergedMap(date, server) {
    var o = Object.assign({}, server || {}), l = localMap(date);
    Object.keys(l).forEach(function (k) { o[k] = Math.max(o[k] || 0, l[k]); });
    return o;
  }
  function sum(o) { return Object.keys(o).reduce(function (a, k) { return a + (o[k] || 0); }, 0); }
  // 그날 공부 개수: 서버가 아는 개수(serverUnits)와 이 기기 개수 중 큰 값
  function unitsOn(date, serverUnits) { return Math.max(sum(localMap(date)), serverUnits || 0); }
  // 서버보다 이 기기가 더 많이 한 책이 있으면 그것만 → 서버로 보냄. 없으면 null
  function unsynced(s) {
    if (!s) return null;
    var srv = s.todayStudy || {}, l = localMap(s.today), out = {}, any = false;
    Object.keys(l).forEach(function (k) { if (l[k] > (srv[k] || 0)) { out[k] = l[k]; any = true; } });
    return any ? out : null;
  }
  function today() { return localDate(new Date()); }

  // 오늘 추천 책: 오늘 읽은 책 먼저, 그다음 아직 안 읽은 책(이달 특집 → 새 책 → 짧은 책 순)
  function picks() {
    var all = books(), day = dayRecord(today());
    var lib = read(LIB_KEY) || { read: {} };
    var started = all.filter(function (b) { return day[b.id]; });
    var rest = all.filter(function (b) { return !day[b.id]; });
    var unread = rest.filter(function (b) { return !(lib.read || {})[b.id]; });
    var pool = (unread.length ? unread : rest).slice().sort(function (a, b) {
      var am = a.until ? 0 : 1, bm = b.until ? 0 : 1;
      if (am !== bm) return am - bm;
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return a.pages - b.pages;
    });
    return started.concat(pool).slice(0, Math.max(PICKS, started.length));
  }

  function ruleText(b) { return b.pages <= SHORT_MAX ? b.pages + '장 · 끝까지 읽으면 1개' : b.pages + '장 · 10장마다 1개'; }
  function progressText(b, rec) {
    var n = rec.p.length;
    if (b.pages <= SHORT_MAX) return rec.u ? '완료' : '오늘 ' + n + ' / ' + b.pages + '장';
    return (rec.u ? rec.u + '개 완료 · ' : '') + '오늘 ' + n + '장';
  }

  function render(s) {
    var merged = mergedMap(today(), s && s.today === today() ? s.todayStudy : null);
    var done = sum(merged);
    var pct = Math.min(100, Math.round(done / GOAL * 100));
    $('#stCnt').textContent = done;
    $('#stGoal').textContent = GOAL;
    $('#stBar').style.width = pct + '%';
    $('#stGauge').classList.toggle('done', done >= GOAL);
    $('#stCheer').textContent = done >= GOAL
      ? (done > GOAL ? '목표 넘었어요! +' + (done - GOAL) + ' 보너스 📚' : '오늘 공부 완료! 🎉')
      : '책 한 권만 읽어도 오늘 공부 끝이에요';
    var list = picks(), day = dayRecord(today());
    $('#stList').innerHTML = list.length ? list.map(function (b) {
      var rec = day[b.id], ok = merged[b.id] > 0;
      return '<li><a class="book-row' + (ok ? ' ok' : '') + '" href="' + LIB + '?quest=1#' + encodeURIComponent(b.id) + '">' +
        '<img src="' + LIB + 'books/' + encodeURIComponent(b.id) + '/01.jpg" alt="" loading="lazy">' +
        '<span class="bt"><b>' + UI.esc(b.title) + '</b><small>' + UI.esc(ruleText(b)) + '</small>' +
        (rec ? '<em>' + UI.esc(progressText(b, rec)) + '</em>' : '') + '</span>' +
        '<span class="go" aria-hidden="true">' + (ok ? '✓' : '›') + '</span></a></li>';
    }).join('') : '<li class="muted small">서재 목록을 불러오지 못했어요. 아래 버튼으로 서재에 들어가 주세요.</li>';
    if (done >= GOAL) cheerOnce();
    return { done: done, goal: GOAL };
  }

  function cheerOnce() {
    var t = today();
    try { if (localStorage.getItem(CHEER_KEY) === t) return; localStorage.setItem(CHEER_KEY, t); } catch (e) { return; }
    UI.toast('📚 오늘의 공부 완료! 잘했어요');
  }

  return { GOAL: GOAL, render: render, unitsOn: unitsOn, unsynced: unsynced, today: today };
})();
