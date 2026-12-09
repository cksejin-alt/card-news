/* 체결 화면: 입력 → 승인 요청, 내 체결 목록 */
var Deals = (function () {
  var $ = UI.$;
  var STATUS = { pending: '승인 대기', approved: '승인', rejected: '반려' };

  function renderList(deals) {
    var el = $('#dealList');
    if (!deals.length) { el.innerHTML = '<li class="empty">아직 입력한 체결이 없어요</li>'; return; }
    el.innerHTML = deals.map(function (d) {
      return '<li><div class="li-head"><b>' + UI.esc(d.product) + '</b><span class="chip ' + d.status + '">' + STATUS[d.status] + '</span></div>' +
        '<div class="li-sub">' + UI.mdLabel(d.date) + ' · 월 ' + UI.won(d.premium) + (d.memo ? ' · ' + UI.esc(d.memo) : '') + '</div>' +
        (d.status === 'rejected' && d.note ? '<div class="li-sub">반려 사유: ' + UI.esc(d.note) + '</div>' : '') + '</li>';
    }).join('');
  }

  function load() {
    var dateInput = $('#f-deal [name=date]');
    var today = TQ.todayKST();
    dateInput.max = today;
    dateInput.min = TQ.addDays(today, -13);
    if (!dateInput.value) dateInput.value = today;
    return API.call('myDeals').then(function (r) { renderList(r.deals); });
  }

  function init() {
    UI.bindForm($('#f-deal'), function (f) {
      var bad = TQ.validateDeal(f);
      if (bad) throw new Error(bad);
      return API.call('submitDeal', f).then(function () {
        $('#f-deal [name=product]').value = '';
        $('#f-deal [name=premium]').value = '';
        $('#f-deal [name=memo]').value = '';
        UI.toast('승인 요청했어요. 관리자가 확인하면 반영돼요');
        return load();
      });
    });
  }

  return { init: init, load: load };
})();
