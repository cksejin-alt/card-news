/* 관리자 화면: 승인 대기, 본부 현황(관리자 지정·비번 초기화), 선물 */
var Admin = (function () {
  var $ = UI.$;
  var data = null;
  var hq = '';
  var curTab = 'dash';   // 처음 보이는 탭 = 📊 현황판
  var ROLE_NAME = { member: '설계사', admin: '관리자', head: '본부장', super: '최고관리자' };

  function renderPending() {
    var el = $('#a-pending');
    $('#pendCnt').textContent = data.pending.length || '';
    if (!data.pending.length) { el.innerHTML = '<li class="empty">승인할 체결이 없어요 👍</li>'; return; }
    el.innerHTML = data.pending.map(function (d) {
      return '<li><div class="li-head"><b>' + UI.esc(d.name) + '</b><span class="muted small">' + UI.mdLabel(d.date) + '</span></div>' +
        '<div class="li-sub">' + UI.esc(d.product) + ' · 월 ' + UI.won(d.premium) + (d.memo ? ' · ' + UI.esc(d.memo) : '') + '</div>' +
        '<div class="actions"><button type="button" class="yes" data-review="approve" data-id="' + UI.esc(d.id) + '">승인</button>' +
        '<button type="button" class="no" data-review="reject" data-id="' + UI.esc(d.id) + '">반려</button></div></li>';
    }).join('');
  }

  function roleButtons(m) {
    var my = data.myRole, out = [];
    if (m.role === 'super') return '';
    if (my === 'head' && (m.role === 'member' || m.role === 'admin')) {
      out.push(m.role === 'admin' ? ['member', '관리자 해제'] : ['admin', '관리자로 지정']);
    }
    if (my === 'super') {
      if (m.role !== 'head') out.push(['head', '본부장 지정']);
      if (m.role !== 'admin') out.push(['admin', '관리자 지정']);
      if (m.role !== 'member') out.push(['member', '설계사로']);
    }
    return out.map(function (r) {
      return '<button type="button" data-role="' + r[0] + '" data-code="' + UI.esc(m.code) + '" data-name="' + UI.esc(m.name) + '">' + r[1] + '</button>';
    }).join('');
  }

  // 오늘 터치 시간 기록 (펼쳐 보기) — 서버 Days.log
  var ICON = { '우체통': '💌', '돈되는정보': '💰', '운세': '🔮' };
  function touchLog(m) {
    var log = m.todayLog || [];
    if (!log.length) return '';
    return '<details class="tlog"><summary>오늘 터치 시간 보기 (' + log.length + ')</summary><div>' +
      log.map(function (x) { return '<span>' + UI.esc(x.t) + ' ' + (ICON[x.type] || '') + UI.esc(x.type) + '</span>'; }).join('') +
      '</div></details>';
  }

  function renderMembers() {
    var el = $('#a-members');
    if (!data.members.length) { el.innerHTML = '<li class="empty">아직 가입한 사람이 없어요</li>'; return; }
    el.innerHTML = data.members.map(function (m, i) {
      var chip = m.role !== 'member' ? ' <span class="chip role">' + ROLE_NAME[m.role] + '</span>' : '';
      return '<li><div class="member"><div data-mini="' + i + '"></div><div class="info">' +
        '<div class="li-head"><b>' + UI.esc(m.name) + chip + '</b><span>Lv.' + m.level + '</span></div>' +
        '<div class="stat"><span>오늘 ' + m.todayCount + '터치</span><span>이번 주 ' + m.daysMet + '/5일</span>' +
        '<span>승인 체결 ' + m.approvedDeals + '</span>' + '<span>이번 달 수정P ' + (m.monthP === null || m.monthP === undefined ? '—' : UI.won(m.monthP)) + '</span>' + (m.pendingDeals ? '<span>대기 ' + m.pendingDeals + '</span>' : '') + '</div>' +
        '</div></div>' + touchLog(m) + '<div class="actions">' + roleButtons(m) +
        (m.role !== 'super' || data.myRole === 'super' ? '<button type="button" data-reset="' + UI.esc(m.code) + '" data-name="' + UI.esc(m.name) + '">비번 초기화</button>' : '') +
        '</div></li>';
    }).join('');
    UI.$all('[data-mini]', el).forEach(function (box) {
      box.replaceChildren(Badge.make(data.members[Number(box.getAttribute('data-mini'))].level, { size: 'mini', px: 40 }));
    });
  }

  function renderGifts() {
    var el = $('#a-gifts');
    $('#giftCnt').textContent = data.gifts.length || '';
    if (!data.gifts.length) { el.innerHTML = '<li class="empty">줄 선물이 없어요</li>'; return; }
    el.innerHTML = data.gifts.map(function (g) {
      return '<li><div class="li-head"><b>🎁 ' + UI.esc(g.name) + '</b><span>Lv.' + g.level + ' 달성</span></div>' +
        '<div class="li-sub">' + UI.esc(String(g.reachedAt).slice(0, 10)) + '</div>' +
        '<div class="actions"><button type="button" class="yes" data-gift="' + UI.esc(g.code) + '" data-level="' + g.level + '">선물 줬어요</button></div></li>';
    }).join('');
  }

  function renderHqPick() {
    var pick = $('#hqPick');
    pick.hidden = data.hqs.length < 2 || curTab === 'dash';   // 현황판은 자기 본부 고르기가 따로 있음
    pick.innerHTML = data.hqs.map(function (h) { return '<option' + (h === data.hq ? ' selected' : '') + '>' + UI.esc(h) + '</option>'; }).join('');
  }

  // ── 📊 현황판 (사용자 "제가 볼 수 있는 사용자별 현황 대쉬보드") ──
  // 위: 요약 숫자, 아래: 사람별 표(오늘 터치·종류·제안서·공부·마지막 활동·이번 주·수정P). 최고관리자는 '전체' 본부
  var dash = null, dashHq = '', dashSort = 'touch';
  var TOUCH_KEYS = ['우체통', '돈되는정보', '운세'];
  var SORTS = [['touch', '오늘 터치순'], ['mp', '수정P순'], ['week', '이번 주 달성순'], ['level', '레벨순'], ['name', '이름순']];
  function sortRows(rows) {
    var by = {
      touch: function (a, b) { return b.todayCount - a.todayCount || b.weekTouches - a.weekTouches; },
      mp: function (a, b) { return (b.monthP || 0) - (a.monthP || 0); },
      week: function (a, b) { return b.daysMet - a.daysMet || b.weekTouches - a.weekTouches; },
      level: function (a, b) { return b.level - a.level; },
      name: function () { return 0; }
    }[dashSort];
    return rows.slice().sort(function (a, b) { return by(a, b) || String(a.name).localeCompare(String(b.name), 'ko'); });
  }
  function sumCard(label, value) { return '<div class="dsum"><span>' + label + '</span><b>' + value + '</b></div>'; }
  function renderDash() {
    var rows = dash.rows, n = rows.length;
    var active = rows.filter(function (r) { return r.todayCount || r.todayPlan || r.todayStudy; }).length;
    var touches = rows.reduce(function (s, r) { return s + r.todayCount; }, 0);
    var met = rows.filter(function (r) { return r.goal > 0 && r.todayCount >= r.goal; }).length;
    var plans = rows.reduce(function (s, r) { return s + r.todayPlan; }, 0);
    var study = rows.filter(function (r) { return r.todayStudy > 0; }).length;
    var mp = rows.reduce(function (s, r) { return s + (r.monthP || 0); }, 0);
    var showHq = dash.hq === '전체';
    var body = sortRows(rows).map(function (r) {
      var idle = !(r.todayCount || r.todayPlan || r.todayStudy);
      var pct = r.goal ? Math.min(100, Math.round(r.todayCount / r.goal * 100)) : 0;
      var types = TOUCH_KEYS.map(function (k) { return r.byType[k] ? '<i>' + ICON[k] + r.byType[k] + '</i>' : ''; }).join('');
      return '<tr' + (idle ? ' class="idle"' : '') + '>' +
        '<td class="nm"><b>' + UI.esc(r.name) + '</b>' + (showHq ? '<small>' + UI.esc(r.hq) + '</small>' : '') + '</td>' +
        '<td>Lv.' + r.level + '</td>' +
        '<td class="tc"><div class="tcn"><b' + (pct >= 100 ? ' class="ok"' : '') + '>' + r.todayCount + '</b>/' + r.goal + '</div>' +
          '<div class="tbar"><span style="width:' + pct + '%"></span></div><div class="tty">' + types + '</div></td>' +
        '<td>' + (r.todayPlan ? '✅ ' + r.todayPlan : '—') + '</td>' +
        '<td>' + (r.todayStudy ? '✅ ' + r.todayStudy : '—') + '</td>' +
        '<td>' + (r.lastTime || '—') + '</td>' +
        '<td>' + r.daysMet + '/5일<small>' + r.weekTouches + '터치</small></td>' +
        '<td class="dmp">' + (r.monthP === null || r.monthP === undefined ? '—' : UI.won(r.monthP)) + '</td>' +
        '</tr>';
    }).join('');
    $('#a-dash').innerHTML =
      '<div class="dash-bar">' +
        (dash.hqs.length > 1 ? '<select id="dHq" aria-label="본부">' + dash.hqs.map(function (h) { return '<option' + (h === dash.hq ? ' selected' : '') + '>' + UI.esc(h) + '</option>'; }).join('') + '</select>' : '<b>' + UI.esc(dash.hq) + '</b>') +
        '<select id="dSort" aria-label="정렬">' + SORTS.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === dashSort ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select>' +
        '<button type="button" id="dRefresh" class="ghost">새로고침</button>' +
      '</div>' +
      '<div class="dash-sum">' +
        sumCard('오늘 활동', active + '<small>/' + n + '명</small>') +
        sumCard('오늘 고객 터치', touches + '건') +
        sumCard('목표 달성', met + '명') +
        sumCard('제안서 발송', plans + '건') +
        sumCard('보험 공부', study + '명') +
        sumCard('수정P 합계', mp >= 10000 ? Math.round(mp / 10000).toLocaleString('ko-KR') + '만원' : UI.won(mp)) +
      '</div>' +
      (n ? '<div class="dash-wrap"><table class="dash-tbl"><thead><tr><th>이름</th><th>레벨</th><th>오늘 터치</th><th>📑 제안서</th><th>📚 공부</th><th>마지막</th><th>이번 주</th><th>이번 달 수정P</th></tr></thead><tbody>' +
        body + '</tbody></table></div>' : '<p class="empty">아직 가입한 사람이 없어요</p>') +
      '<p class="muted small dash-note">' + UI.mdLabel(dash.today) + ' 기준 · 회색 줄은 오늘 아직 활동이 없는 분이에요.</p>';
  }
  function loadDash() {
    if (!dash) $('#a-dash').innerHTML = '<p class="muted">불러오는 중…</p>';
    return API.call('dashboard', { hq: dashHq }).then(function (d) { dash = d; dashHq = d.hq; renderDash(); });
  }

  function load() {
    loadDash().catch(function (err) { UI.toast(err.message); });
    return API.call('adminOverview', { hq: hq }).then(function (d) {
      data = d; hq = d.hq;
      renderHqPick(); renderPending(); renderMembers(); renderGifts();
    });
  }

  function act(action, payload, okMsg) {
    return API.call(action, payload).then(function (r) {
      if (okMsg) UI.toast(typeof okMsg === 'function' ? okMsg(r) : okMsg);
      return load();
    }).catch(function (e) { UI.toast(e.message); });
  }

  function onClick(e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-review')) {
      var approve = b.getAttribute('data-review') === 'approve';
      var note = approve ? '' : window.prompt('반려 사유 (선택)', '');
      if (note === null) return;
      act('reviewDeal', { id: b.getAttribute('data-id'), decision: approve ? 'approve' : 'reject', note: note },
        function (r) { return approve ? '승인했어요' + (r.leveledUp ? ' · 레벨업! Lv.' + r.level : '') : '반려했어요'; });
    } else if (b.hasAttribute('data-role')) {
      var role = b.getAttribute('data-role');
      if (!window.confirm(b.getAttribute('data-name') + '님을 ' + ROLE_NAME[role] + '(으)로 바꿀까요?')) return;
      act('setRole', { code: b.getAttribute('data-code'), role: role }, '바꿨어요');
    } else if (b.hasAttribute('data-reset')) {
      if (!window.confirm(b.getAttribute('data-name') + '님 비밀번호를 초기화할까요?')) return;
      API.call('resetPin', { code: b.getAttribute('data-reset') }).then(function (r) {
        window.alert('새 임시 비밀번호: ' + r.tempPin + '\n본인에게 알려주고, 내 정보에서 바꾸라고 해주세요.');
      }).catch(function (err) { UI.toast(err.message); });
    } else if (b.hasAttribute('data-gift')) {
      act('giftDone', { code: b.getAttribute('data-gift'), level: Number(b.getAttribute('data-level')) }, '선물 완료로 표시했어요');
    }
  }

  function showTab(name) {
    UI.$all('[data-atab]').forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-atab') === name); });
    ['dash', 'pending', 'members', 'gifts'].forEach(function (k) { $('#a-' + k).hidden = k !== name; });
    curTab = name;
    $('#hqPick').hidden = name === 'dash' || !data || data.hqs.length < 2;
  }

  function init() {
    $('#v-admin').addEventListener('click', onClick);
    $('#a-dash').addEventListener('change', function (e) {
      if (e.target.id === 'dSort') { dashSort = e.target.value; renderDash(); }
      if (e.target.id === 'dHq') { dashHq = e.target.value; loadDash().catch(function (err) { UI.toast(err.message); }); }
    });
    $('#a-dash').addEventListener('click', function (e) {
      if (e.target.id === 'dRefresh') loadDash().catch(function (err) { UI.toast(err.message); });
    });
    UI.$all('[data-atab]').forEach(function (t) { t.addEventListener('click', function () { showTab(t.getAttribute('data-atab')); }); });
    $('#hqPick').addEventListener('change', function (e) { hq = e.target.value; load().catch(function (err) { UI.toast(err.message); }); });
  }

  return { init: init, load: load };
})();
