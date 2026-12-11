/* 퀘스트 화면: 내 마크, 12월 기네스 수정P, 오늘 할 일, 고객 터치(세 도구에서 보낸 것), 보장 제안서, 공부, 이번 주 */
var Quest = (function () {
  var $ = UI.$;
  var shownLevel = 0;
  var CHEERS = [
    [0, '첫 고객에게 보내며 오늘 퀘스트를 시작해요'], [1, '좋아요, 시동 걸렸어요!'], [0.3, '벌써 30%! 흐름 탔어요'],
    [0.5, '절반 왔어요. 이대로 쭉!'], [0.7, '70% 돌파! 거의 다 왔어요'], [0.99, '마지막 한 분만 더!'], [1, '오늘 고객 터치 완료! 🎉']
  ];
  var ICON = { '우체통': '💌', '돈되는정보': '💰', '운세': '🔮', '제안서': '📑' };
  var NAME = { '우체통': '우체통', '돈되는정보': '돈되는 정보', '운세': '운세', '제안서': '보장 제안서' };

  function cheerFor(count, goal) {
    if (count >= goal) return count > goal ? '목표 넘었어요! +' + (count - goal) + ' 보너스 🔥' : CHEERS[6][1];
    var ratio = count / goal, msg = CHEERS[0][1];
    if (count >= 1) msg = CHEERS[1][1];
    for (var i = 2; i < 6; i++) if (ratio >= CHEERS[i][0]) msg = CHEERS[i][1];
    if (goal - count === 1) msg = CHEERS[5][1];
    return msg;
  }

  // ── 내 마크 (작게, 옆에 이름·레벨) ──
  var HERO_PX = 84;
  function renderHero(s, celebrate) {
    var lv = s.me.level;
    if (lv !== shownLevel) {
      $('#heroBadge').replaceChildren(Badge.make(lv, { size: 'full', px: HERO_PX }));
      shownLevel = lv;
    }
    var tier = TQ.tierOf(lv).name;
    $('#heroSub').textContent = 'Lv.' + lv + ' ' + tier + (lv >= TQ.MAX_LEVEL ? ' · 최고 레벨!' : '');
    if (celebrate) Badge.celebrate($('#heroBadge').firstChild, [[$('#banner'), 'go'], [$('.hero'), 'shake']]);
  }

  // ── 12월 기네스 · 이번 달 수정P ──
  // 응원 문구는 날짜마다 돌아감 (사용자 "이번달은 기네스 도전의 달, 다들 기네스에 도전하도록 화이팅")
  var GUINNESS = [
    '12월은 기네스 도전의 달! 오늘 한 건이 기록이 돼요 🏆',
    '내 이름을 기네스에 올리는 달, 지금 시작이에요 🔥',
    '어제의 나를 넘으면 그게 기네스예요. 화이팅! 💪',
    '한 해의 마지막 달, 가장 빛나는 숫자를 만들어요 ✨',
    '포기하지 않는 사람이 기네스를 써요. 오늘도 한 걸음!',
    '리그 1등은 오늘 움직인 사람이 가져가요 🥇',
    '고객 한 분 한 분이 기네스로 가는 계단이에요',
    '12월의 땀은 1월의 자랑이 돼요. 끝까지 달려요! 🏃',
    '지금 이 순간에도 기록은 쌓이고 있어요. 기네스 가즈아! 🚀',
    '천안의 기네스, 바로 당신 차례예요 👑',
    '마지막 스퍼트! 기네스는 끝까지 가는 사람의 것 🏁',
    '오늘의 수정P가 내일의 기네스예요. 힘내요! 💰',
    '모두가 함께 도전하는 기네스의 달, 우리 같이 해내요 🙌',
    '한 통의 연락이 기록을 바꿔요. 오늘도 기네스 도전! 📈'
  ];
  function guinnessCheer(date) { return GUINNESS[(Number(date.slice(8, 10)) - 1) % GUINNESS.length]; }
  function renderMp(s) {
    var month = s.month || (s.today || '').slice(0, 7);
    $('#mpMonth').textContent = month ? Number(month.slice(5, 7)) + '월' : '';
    $('#mpCheer').textContent = guinnessCheer(s.today);
    var has = s.monthP !== null && s.monthP !== undefined;
    $('#mpValue').textContent = has ? UI.won(s.monthP) : '아직 안 적었어요';
    $('#mpValue').classList.toggle('empty', !has);
    // 적어 둔 값이 있으면 입력칸 대신 "어제보다 늘었나요?" — [수정하기]를 눌러야 칸이 열림
    $('#mpAsk').hidden = !has || mpEditing;
    $('#f-mp').hidden = has && !mpEditing;
    $('#f-mp button').textContent = has ? '저장' : '적기';
  }
  var mpEditing = false;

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
    TQ.TOUCH_TYPES.forEach(function (k) { $('[data-n="' + k + '"]').textContent = (s.todayByType || {})[k] || 0; });
    var pd = s.todayPlan || 0, pg = s.planGoal || TQ.PLAN_GOAL;
    $('#planLabel').textContent = pd >= pg ? '오늘 ' + pd + '건 보냄 ✓' : '오늘 ' + pd + ' / ' + pg + '건';
  }

  function renderWeek(s) {
    var w = s.week, studyDays = 0;
    $('#weekLabel').textContent = UI.mdLabel(w.start).replace(/ \(.\)/, '') + ' ~';
    $('#week').innerHTML = w.days.map(function (d) {
      var cls = 'day' + (d.met ? ' met' : '') + (d.date === s.today ? ' today' : '') + (d.date > s.today ? ' future' : '');
      var studied = Study.unitsOn(d.date, d.study) >= Study.GOAL;   // 휴대폰·PC 합친 서버 기록도 봄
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

  // ── 오늘 해야 할 일 — 퀘스트를 늘릴 때 여기에 한 줄 추가 (target = 누르면 이동할 카드) ──
  var TODO = [
    { icon: '💌', name: '고객 터치', unit: '번', target: '#touchCard', hint: '우체통·돈되는 정보·운세 보내기',
      progress: function (s) { return [s.todayCount, s.goal]; } },
    { icon: '📑', name: '보장 제안서', unit: '건', target: '#planCard', hint: '만들고 고객에게 보내기',
      progress: function (s) { return [s.todayPlan || 0, s.planGoal || TQ.PLAN_GOAL]; } },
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

  // ── 오늘 보낸 기록 (서버 Days.log — 본부장 관리자 화면에서도 보임) ──
  var LOG_SHOW = 5, logOpen = false;
  function renderLog(s) {
    var items = (s.todayLog || []).slice().reverse();
    var shown = logOpen ? items : items.slice(0, LOG_SHOW);
    $('#logList').innerHTML = shown.map(function (x) {
      return '<li><time>' + UI.esc(x.t) + '</time><span>' + (ICON[x.type] || '•') + ' ' + UI.esc(NAME[x.type] || x.type) + '</span>' +
        '<span class="lk ok">보냄 ✓</span></li>';
    }).join('');
    $('#logEmpty').hidden = items.length > 0;
    $('#logMore').hidden = items.length <= LOG_SHOW;
    $('#logMore').textContent = logOpen ? '접기' : '모두 보기 (' + items.length + ')';
  }

  var lastState = null, lastFetch = 0;
  function render(s, celebrate) {
    lastState = s;
    renderHero(s, celebrate);
    renderMp(s);
    renderToday(s);
    var st = Study.render(s);
    renderTodo(s, st);
    renderWeek(s);
    renderLog(s);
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
  // 앱 시작 때 서버를 기다리지 않고 바로 그릴 오늘 화면 (누구 것인지는 cache.code)
  function cachedToday() {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY));
      return c && c.s && c.s.me && c.s.me.code === c.code && c.s.today === Study.today() ? c.s : null;
    } catch (e) { return null; }
  }
  function clearCache() {
    try { ['tq_state_cache', 'tq_touch_log', 'tq_sent_q'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) { /* 무시 */ }
  }

  // 도구에서 보냈는데 저장 못 한 것(sent.js 'tq_sent_q')을 다시 보낸다
  var SENT_Q = 'tq_sent_q', flushing = false;
  function readQ() { try { return JSON.parse(localStorage.getItem(SENT_Q) || '[]'); } catch (e) { return []; } }
  function dropFromQ(sid) {
    try { localStorage.setItem(SENT_Q, JSON.stringify(readQ().filter(function (x) { return x.sid !== sid; }))); } catch (e) { /* 무시 */ }
  }
  // 하나씩 보내고, 서버가 받은 것만 큐에서 뺀다 (sid가 같으면 서버가 두 번 세지 않음)
  function flushSent() {
    var q = readQ();
    if (flushing || !q.length) return Promise.resolve(null);
    flushing = true;
    var chain = Promise.resolve(null);
    q.forEach(function (item) {
      chain = chain.then(function (prev) {
        return API.call('touch', { type: item.type, date: item.date, sid: item.sid })
          .then(function (s) { dropFromQ(item.sid); return s; })
          .catch(function () { return prev; });   // 실패한 것은 큐에 남겨 다음에
      });
    });
    return chain.then(function (s) { flushing = false; return s; }, function () { flushing = false; return null; });
  }

  // pre = 이미 받아 둔 state (로그인·앱 시작 때 받은 것) → 서버를 다시 부르지 않음
  function load(pre, code) {
    lastFetch = Date.now();
    var first;
    if (pre) { render(pre, false); saveCache(pre); first = Promise.resolve(pre); }
    else {
      var old = code && cachedFor(code);
      if (old) render(old, false);
      first = API.call('state').then(function (s) { render(s, false); saveCache(s); return s; });
    }
    return first.then(function (s) {
      return flushSent().then(function (after) {
        if (after) { render(after, after.leveledUp); saveCache(after); s = after; }
        return syncStudy(s);
      });
    });
  }
  // 이 기기에서 서재 공부한 것을 아이디로 서버에 올려 휴대폰·PC를 합친다
  function syncStudy(s) {
    var units = Study.unsynced(s);
    if (!units) return Promise.resolve(s);
    return API.call('study', { date: s.today, units: units })
      .then(function (after) { render(after, false); saveCache(after); return after; })
      .catch(function () { return s; });   // 못 올리면 다음에 다시
  }
  // 도구·서재에서 돌아오면 새로 받아 온다 (보낸 것이 +1 되어 있도록)
  var REFRESH_GAP_MS = 4000;
  function refresh() {
    if (!lastState || $('#v-quest').hidden) return;
    renderTodo(lastState, Study.render(lastState));
    renderWeek(lastState);
    if (Date.now() - lastFetch > REFRESH_GAP_MS) load(null, lastState.me.code).catch(function () { /* 다음에 */ });
  }

  // ── 수정P 적기: 동전 소리 + 돈·폭죽 팡팡 ──
  function initMp() {
    $('#mpEdit').addEventListener('click', function () {
      mpEditing = true;
      if (lastState) renderMp(lastState);
      var input = $('#f-mp [name=p]');
      if (lastState && lastState.monthP != null) input.value = Number(lastState.monthP).toLocaleString('ko-KR');
      input.focus(); input.select();
    });
    UI.bindForm($('#f-mp'), function (f) {
      var p = String(f.p || '').replace(/[,\s원]/g, '');
      if (!/^\d+$/.test(p)) throw new Error('수정P를 숫자로 적어주세요.');
      MoneyFx.prime();   // 아이폰은 누른 순간에 소리를 열어 둬야 함
      // 서버를 기다리지 않고 바로 팡팡 (사용자 "바로 터져야되요"), 저장은 뒤에서
      var before = lastState;
      mpEditing = false;
      if (before) renderMp(Object.assign({}, before, { monthP: Number(p) }));
      $('#f-mp').reset();
      MoneyFx.celebrate($('#mpCard'), UI.won(Number(p)));
      API.call('setMonthP', { p: Number(p) }).then(function (s) {
        render(s, false); saveCache(s);
      }).catch(function (err) {
        mpEditing = true;
        if (before) renderMp(before);
        $('#f-mp [data-err]').textContent = ((err && err.message) || '저장 못 했어요.') + ' 다시 적어주세요.';
      });
    });
  }

  function init() {
    try { CONFIG.API_URL ? localStorage.setItem('tq_api', CONFIG.API_URL) : localStorage.removeItem('tq_api'); } catch (e) { /* 무시 */ }
    try { localStorage.removeItem('tq_touch_log'); } catch (e) { /* 예전 기록 정리 */ }
    initMp();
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
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
  }

  return { init: init, load: load, clearCache: clearCache, cachedToday: cachedToday, resetLevel: function () { shownLevel = 0; } };
})();
