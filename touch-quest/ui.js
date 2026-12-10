/* 화면 공통 도구 */
var UI = (function () {
  var toastTimer = null;
  var TOAST_MS = 2200;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, TOAST_MS);
  }

  function formData(form) {
    var out = {};
    $all('input, select', form).forEach(function (el) { if (el.name) out[el.name] = el.value.trim(); });
    return out;
  }

  // 폼 제출 공통: 버튼 잠그고, 오류는 폼 안 빨간 글씨로
  function bindForm(form, handler) {
    var errEl = $('[data-err]', form), btn = $('button[type=submit]', form);
    form.addEventListener('input', function () { errEl.textContent = ''; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      errEl.textContent = '';
      btn.disabled = true;
      var label = btn.textContent;
      btn.textContent = '잠시만요…';
      Promise.resolve().then(function () { return handler(formData(form)); })
        .catch(function (err) { errEl.textContent = err.message || '잠시 후 다시 해주세요.'; })
        .finally(function () { btn.disabled = false; if (btn.textContent === '잠시만요…') btn.textContent = label; });
    });
  }

  function won(n) { return Number(n).toLocaleString('ko-KR') + '원'; }
  var DOW = ['일', '월', '화', '수', '목', '금', '토'];
  function dow(dateStr) { return DOW[new Date(dateStr + 'T00:00:00Z').getUTCDay()]; }
  function mdLabel(dateStr) { return Number(dateStr.slice(5, 7)) + '월 ' + Number(dateStr.slice(8, 10)) + '일 (' + dow(dateStr) + ')'; }

  return { $: $, $all: $all, esc: esc, toast: toast, bindForm: bindForm, won: won, dow: dow, mdLabel: mdLabel };
})();
