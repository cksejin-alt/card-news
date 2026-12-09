/* 퀘스트 화면: 오늘 게이지, 터치 버튼, 이번 주 */
var Quest = (function () {
  var $ = UI.$;
  var shownLevel = 0;
  var busy = false;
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
    var w = s.week;
    $('#weekLabel').textContent = UI.mdLabel(w.start).replace(/ \(.\)/, '') + ' ~';
    $('#week').innerHTML = w.days.map(function (d) {
      var cls = 'day' + (d.met ? ' met' : '') + (d.date === s.today ? ' today' : '') + (d.date > s.today ? ' future' : '');
      return '<div class="' + cls + '">' + UI.dow(d.date) + '<b>' + (d.met ? '✓' : d.count || '·') + '</b></div>';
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
    $('#conds').innerHTML = rows.join('');
  }
  function cond(label, value, ok) {
    return '<li><span>' + label + '</span><span class="' + (ok ? 'ok' : '') + '">' + value + (ok ? ' ✓' : '') + '</span></li>';
  }

  function render(s, celebrate) {
    renderHero(s, celebrate);
    renderToday(s);
    renderWeek(s);
  }

  function load() { return API.call('state').then(function (s) { render(s, false); return s; }); }

  function onTouch(btn) {
    if (busy) return;
    busy = true;
    btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
    API.call('touch', { type: btn.getAttribute('data-type') }).then(function (s) {
      render(s, s.leveledUp);
      if (s.leveledUp) UI.toast('레벨업! Lv.' + s.me.level + (s.giftLevel ? ' · 본부장님 선물 대상이에요 🎁' : ''));
    }).catch(function (e) { UI.toast(e.message); }).finally(function () { busy = false; });
  }

  function onUndo() {
    var types = TQ.TOUCH_TYPES.filter(function (k) { return Number($('[data-n="' + k + '"]').textContent) > 0; });
    if (!types.length) { UI.toast('오늘 뺄 터치가 없어요'); return; }
    var type = types.length === 1 ? types[0] : window.prompt('어느 것을 하나 뺄까요? (' + types.join(' / ') + ')', types[types.length - 1]);
    if (!type) return;
    if (types.indexOf(type.trim()) < 0) { UI.toast('전화, 카톡, 방문 중에서 적어주세요'); return; }
    API.call('undoTouch', { type: type.trim() }).then(function (s) { render(s, false); UI.toast(type + ' 하나 뺐어요'); })
      .catch(function (e) { UI.toast(e.message); });
  }

  function init() {
    UI.$all('.touch').forEach(function (b) { b.addEventListener('click', function () { onTouch(b); }); });
    $('#undoBtn').addEventListener('click', onUndo);
  }

  return { init: init, load: load, resetLevel: function () { shownLevel = 0; } };
})();
