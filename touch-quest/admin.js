/* 관리자 화면: 승인 대기, 본부 현황(관리자 지정·비번 초기화), 선물 */
var Admin = (function () {
  var $ = UI.$;
  var data = null;
  var hq = '';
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
    pick.hidden = data.hqs.length < 2;
    pick.innerHTML = data.hqs.map(function (h) { return '<option' + (h === data.hq ? ' selected' : '') + '>' + UI.esc(h) + '</option>'; }).join('');
  }

  function load() {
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
    ['pending', 'members', 'gifts'].forEach(function (k) { $('#a-' + k).hidden = k !== name; });
  }

  function init() {
    $('#v-admin').addEventListener('click', onClick);
    UI.$all('[data-atab]').forEach(function (t) { t.addEventListener('click', function () { showTab(t.getAttribute('data-atab')); }); });
    $('#hqPick').addEventListener('change', function (e) { hq = e.target.value; load().catch(function (err) { UI.toast(err.message); }); });
  }

  return { init: init, load: load };
})();
