/* 퀘스트 화면: 오늘 게이지, 터치 버튼, 이번 주 */
var Quest = (function () {
  var $ = UI.$;
  var shownLevel = 0;
  var CHEERS = [
    [0, '첫 터치로 오늘 퀘스트를 시작해요'], [1, '좋아요, 시동 걸렸어요!'], [0.3, '벌써 30%! 흐름 탔어요'],
    [0.5, '절반 왔어요. 이대로 쭉!'], [0.7, '70% 돌파! 거의 다 왔어요'], [0.99, '마지막 한 분만 더!'], [1, '오늘 퀘스트 완료! 🎉']
  ];

  function cheerFor(count, goal) {
    if (count >= goal) return count > goal ? '목표 넘었어요! +' + (count - goal) + ' 보너스 🔥' : CHEERS[6][1];
    var ratio = count / goal, msg = CHEERS[0][1];
    if (count >= 1) msg = CHEERS[1][1];
    for (var i = 2; i < 6; i++) if (ratio >= CHEERS[i][0]) msg = CHEERS[i][1];
    if (goal - count === 1) msg = CHEERS[5][1];
    return msg;
  }

  function renderHero(s, celebrate) {
    var lv = s.me.level;
    if (lv !== shownLevel) {
      $('#heroBadge').replaceChildren(Badge.make(lv, { size: 'full', px: 150 }));
      $('#topMini').replaceChildren(Badge.make(lv, { size: 'mini', px: 40 }));
      shownLevel = lv;
    }
    var tier = TQ.tierOf(lv).name;
    $('#heroSub').textContent = 'Lv.' + lv + ' ' + tier + (lv >= TQ.MAX_LEVEL ? ' · 최고 레벨!' : '');
    if (celebrate) Badge.celebrate($('#heroBadge').firstChild, [[$('#banner'), 'go'], [$('.hero'), 'shake']]);
  }

  function renderToday(s) {
    var pct = Math.min(100, Math.round(s.todayCount / s.goal * 100));
    $('#cnt').textContent = s.todayCount;
    $('#goal').textContent = s.goal;
    $('#bar').style.width = pct + '%';
    $('#pct').textContent = pct + '%';
    var g = $('#gauge');
    g.setAttribute('aria-valuenow', pct);
    g.classList.toggle('mid', pct >= 70 && pct < 100);
    g.classList.toggle('done', pct >= 100);
    $('#cheer').textContent = cheerFor(s.todayCount, s.goal);
    $('#todayLabel').textContent = UI.mdLabel(s.today);
    TQ.TOUCH_TYPES.forEach(function (k) { $('[data-n="' + k + '"]').textContent = s.todayByType[k] || 0; });
  }

  function renderWeek(s) {
    var w = s.week, studyDays = 0;
    $('#weekLabel').textContent = UI.mdLabel(w.start).replace(/ \(.\)/, '') + ' ~';
    $('#week').innerHTML = w.days.map(function (d) {
      var cls = 'day' + (d.met ? ' met' : '') + (d.date === s.today ? ' today' : '') + (d.date > s.today ? ' future' : '');
      var studied = Study.unitsOn(d.date) >= Study.GOAL;
      if (studied) studyDays++;
      return '<div class="' + cls + '">' + UI.dow(d.date) + '<b>' + (d.met ? '✓' : d.count || '·') + '</b>' +
        '<i class="sd">' + (studied ? '📚' : '') + '</i></div>';
    }).join('');
    var rows = [];
    var daysOk = w.daysMet >= TQ.DAYS_TO_LEVEL_UP;
    rows.push(cond('목표 달성한 날', w.daysMet + ' / ' + TQ.DAYS_TO_LEVEL_UP + '일', daysOk));
    if (s.dealsNeeded > 0) {
      var dealOk = w.approvedDeals >= s.dealsNeeded;
      rows.push(cond('승인된 체결', w.approvedDeals + ' / ' + s.dealsNeeded + '건' +
        (w.pendingDeals ? ' (대기 ' + w.pendingDeals + ')' : ''), dealOk));
    }
    if (s.leveledThisWeek) rows.push('<li><span>이번 주 레벨업</span><span class="ok">완료! 다음 주에 또 도전 🔥</span></li>');
    else if (s.me.level >= TQ.MAX_LEVEL) rows.push('<li><span>최고 레벨</span><span class="ok">전설 달성 🏆</span></li>');
    rows.push('<li><span>📚 공부한 날</span><span>' + studyDays + '일</span></li>');
    $('#conds').innerHTML = rows.join('');
  }
  function cond(label, value, ok) {
    return '<li><span>' + label + '</span><span class="' + (ok ? 'ok' : '') + '">' + value + (ok ? ' ✓' : '') + '</span></li>';
  }

  // 오늘 해야 할 일 — 퀘스트를 늘릴 때 여기에 한 줄 추가 (target = 누르면 이동할 카드)
  var TODO = [
    { icon: '📞', name: '고객 터치', unit: '번', target: '#touchCard', hint: '전화·카톡·방문 누르기',
      progress: function (s, st) { return [s.todayCount, s.goal]; } },
    { icon: '📚', name: '보험 공부', unit: '개', target: '#studyCard', hint: '서재 책 읽기',
      progress: function (s, st) { return [st.done, st.goal]; } }
  ];
  function renderTodo(s, st) {
    var doneCount = 0;
    $('#todoList').innerHTML = TODO.map(function (q, i) {
      var p = q.progress(s, st), ok = p[0] >= p[1];
      if (ok) doneCount++;
      var pct = Math.min(100, Math.round(p[0] / p[1] * 100));
      return '<li><button type="button" class="todo-row' + (ok ? ' ok' : '') + '" data-todo="' + i + '">' +
        '<span class="ti" aria-hidden="true">' + (ok ? '✅' : q.icon) + '</span>' +
        '<span class="tt"><b>' + q.name + ' ' + p[1] + q.unit + '</b><small>' + (ok ? '완료!' : q.hint) + '</small>' +
        '<i class="tbar"><i style="width:' + pct + '%"></i></i></span>' +
        '<span class="tn">' + p[0] + '/' + p[1] + '</span><span class="go" aria-hidden="true">›</span></button></li>';
    }).join('');
    $('#todoLabel').textContent = doneCount === TODO.length ? '모두 완료 🎉' : doneCount + ' / ' + TODO.length + ' 완료';
  }
  function goTodo(i) {
    var el = $(TODO[i].target);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }

  var lastState = null;
  function render(s, celebrate) {
    lastState = s;
    renderHero(s, celebrate);
    renderToday(s);
    var st = Study.render();
    renderTodo(s, st);
    renderWeek(s);
    renderLog(s);
  }
  // 서재에서 돌아오면 공부 기록을 다시 읽는다 (서버는 다시 안 부름)
  function refreshStudy() {
    if (!lastState || $('#v-quest').hidden) return;
    renderTodo(lastState, Study.render());
    renderWeek(lastState);
  }

  // 서버 응답이 2~4초 걸려서: 이 폰에 남긴 지난 화면을 먼저 보여주고, 새 값이 오면 바꾼다
  var CACHE_KEY = 'tq_state_cache';
  function saveCache(s) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ code: s.me.code, s: s })); } catch (e) { /* 못 남겨도 화면은 정상 */ }
  }
  function cachedFor(code) {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY));
      return c && c.code === code && c.s && c.s.today === Study.today() ? c.s : null;
    } catch (e) { return null; }
  }
  function clearCache() {
    try { localStorage.removeItem(CACHE_KEY); localStorage.removeItem(LOG_KEY); } catch (e) { /* 무시 */ }
  }

  // pre = 이미 받아 둔 state (앱 시작 때 받은 것) → 서버를 다시 부르지 않음
  function load(pre, code) {
    if (pre) { render(pre, false); saveCache(pre); return Promise.resolve(pre); }
    var old = code && cachedFor(code);
    if (old) render(old, false);
    return API.call('state').then(function (s) { if (!pending) { render(s, false); saveCache(s); } return s; });
  }

  // ── 오늘 한 터치 기록 (이 폰에 시간까지 남김 = 내가 한 증거) ──
  var LOG_KEY = 'tq_touch_log', LOG_SHOW = 5, ICON = { '전화': '📞', '카톡': '💬', '방문': '🚶' };
  function readLog(s) {
    try {
      var l = JSON.parse(localStorage.getItem(LOG_KEY));
      if (l && l.code === s.me.code && l.date === s.today) return l;
    } catch (e) { /* 새로 시작 */ }
    return { code: s.me.code, date: s.today, items: [] };
  }
  function writeLog(l) { try { localStorage.setItem(LOG_KEY, JSON.stringify(l)); } catch (e) { /* 무시 */ } }
  function hhmm(d) { return (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes(); }
  var logOpen = false;
  function renderLog(s) {
    var l = readLog(s), items = l.items.slice().reverse();
    var shown = logOpen ? items : items.slice(0, LOG_SHOW);
    var unlogged = Math.max(0, s.todayCount - l.items.filter(function (x) { return x.st !== 'fail'; }).length);
    $('#logList').innerHTML = shown.map(function (x) {
      var mark = x.st === 'ok' ? '<span class="lk ok">저장됨 ✓</span>' : x.st === 'fail' ? '<span class="lk bad">저장 못함</span>' : '<span class="lk">저장 중…</span>';
      return '<li' + (x.st === 'fail' ? ' class="fail"' : '') + '><time>' + x.t + '</time><span>' + (ICON[x.type] || '') + ' ' + x.type + '</span>' + mark + '</li>';
    }).join('') + (unlogged ? '<li class="old"><span>기록 시작 전 터치 ' + unlogged + '번</span></li>' : '');
    $('#logEmpty').hidden = items.length > 0 || unlogged > 0;
    $('#logMore').hidden = items.length <= LOG_SHOW;
    $('#logMore').textContent = logOpen ? '접기' : '모두 보기 (' + items.length + ')';
  }

  // ── 터치: 누르면 바로 +1, 서버 저장은 뒤에서 차례로 ──
  var queue = Promise.resolve(), pending = 0;
  function bump(s, type, d) {
    s.todayCount = Math.max(0, s.todayCount + d);
    s.todayByType[type] = Math.max(0, (s.todayByType[type] || 0) + d);
  }
  function plusOne(btn) {
    var f = document.createElement('b');
    f.className = 'plus1'; f.textContent = '+1';
    btn.appendChild(f);
    setTimeout(function () { f.remove(); }, 900);
    if (navigator.vibrate) navigator.vibrate(30);
  }

  function onTouch(btn) {
    if (!lastState) { UI.toast('잠시만요, 불러오는 중이에요'); return; }
    var type = btn.getAttribute('data-type');
    btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
    plusOne(btn);
    // 1) 화면 먼저: 숫자·게이지·기록
    bump(lastState, type, 1);
    var l = readLog(lastState), item = { id: Date.now() + '' + Math.random(), t: hhmm(new Date()), type: type, st: 'wait' };
    l.items.push(item); writeLog(l);
    renderToday(lastState); renderTodo(lastState, Study.render()); renderLog(lastState);
    // 2) 서버 저장 (앞 터치가 끝난 뒤 차례로)
    pending++;
    queue = queue.then(function () {
      return API.call('touch', { type: type }).then(function (s) {
        setItem(item.id, 'ok');
        pending--;
        if (!pending || s.leveledUp) { render(s, s.leveledUp); saveCache(s); }
        if (s.leveledUp) UI.toast('레벨업! Lv.' + s.me.level + (s.giftLevel ? ' · 본부장님 선물 대상이에요 🎁' : ''));
      }).catch(function (e) {
        pending--;
        setItem(item.id, 'fail');
        bump(lastState, type, -1);
        renderToday(lastState); renderTodo(lastState, Study.render()); renderLog(lastState);
        UI.toast('저장 못 했어요: ' + e.message + ' 다시 눌러 주세요');
      });
    });
  }
  function setItem(id, st) {
    if (!lastState) return;
    var l = readLog(lastState);
    l.items.forEach(function (x) { if (x.id === id) x.st = st; });
    writeLog(l);
    renderLog(lastState);
  }

  function onUndo() {
    var types = TQ.TOUCH_TYPES.filter(function (k) { return Number($('[data-n="' + k + '"]').textContent) > 0; });
    if (!types.length) { UI.toast('오늘 뺄 터치가 없어요'); return; }
    var type = types.length === 1 ? types[0] : window.prompt('어느 것을 하나 뺄까요? (' + types.join(' / ') + ')', types[types.length - 1]);
    if (!type) return;
    if (types.indexOf(type.trim()) < 0) { UI.toast('전화, 카톡, 방문 중에서 적어주세요'); return; }
    type = type.trim();
    API.call('undoTouch', { type: type }).then(function (s) {
      // 기록에서도 그 종류의 마지막 것을 지움
      var l = readLog(s);
      for (var i = l.items.length - 1; i >= 0; i--) if (l.items[i].type === type && l.items[i].st !== 'fail') { l.items.splice(i, 1); break; }
      writeLog(l);
      render(s, false); saveCache(s); UI.toast(type + ' 하나 뺐어요');
    })
      .catch(function (e) { UI.toast(e.message); });
  }

  function init() {
    UI.$all('.touch').forEach(function (b) { b.addEventListener('click', function () { onTouch(b); }); });
    $('#undoBtn').addEventListener('click', onUndo);
    $('#logMore').addEventListener('click', function () { logOpen = !logOpen; if (lastState) renderLog(lastState); });
    // 아래로 내려가면 '오늘 할 일'로 돌아가는 버튼이 뜸
    var toTodo = $('#toTodo'), todoCard = $('.todo');
    toTodo.addEventListener('click', function () { todoCard.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    window.addEventListener('scroll', function () {
      toTodo.hidden = $('#v-quest').hidden || todoCard.getBoundingClientRect().bottom > 0;
    }, { passive: true });
    $('#todoList').addEventListener('click', function (e) {
      var b = e.target.closest('[data-todo]');
      if (b) goTodo(Number(b.getAttribute('data-todo')));
    });
    window.addEventListener('pageshow', refreshStudy);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) refreshStudy(); });
  }

  return { init: init, load: load, clearCache: clearCache, resetLevel: function () { shownLevel = 0; } };
})();
