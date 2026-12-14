/* 고객에게 보내는 링크를 짧게 (https://s.bojang-plan.workers.dev/코드, 39자)
 * - syShort(긴링크) → Promise<짧은링크>  (서버가 안 되면 긴 링크 그대로)
 * - syShortReady(긴링크) → 이미 받아 둔 짧은 링크 또는 ''
 * - syCopyLater(약속) → 버튼 누른 순간의 복사 권한을 지키며 복사
 * 짧은 링크를 열면 같은 화면으로 바로 넘어가고, 카톡 미리보기는 그 화면의 그림·제목이 나온다.
 * 이름·전화번호가 주소에 드러나지 않는 장점도 있다. */
(function () {
  var NEW = 'https://care-proposal-link.bojang-plan.workers.dev/new';
  var pending = {}, ready = {};

  // 어느 주소(github.io/card-news, 새 스영툴)에서 만든 링크든 스영툴 안의 경로로 바꾼다
  function rel(long) {
    try {
      var u = new URL(long, location.href);
      return u.pathname.replace(/^\/card-news\//, '/').replace(/^\/+/, '') + u.search;
    } catch (e) { return ''; }
  }

  window.syShortReady = function (long) { return (long && ready[long]) || ''; };

  window.syShort = function (long) {
    if (!long) return Promise.resolve('');
    if (ready[long]) return Promise.resolve(ready[long]);
    if (!pending[long]) {
      // 라운지에서 연 도구면 열람 표(tco)를 긴 링크에 먼저 붙인 뒤 짧게 (track/lounge-link.js)
      var path = rel(window.tcTag ? window.tcTag(long) : long);
      pending[long] = (path ? fetch(NEW, { method: 'POST', body: 'k=go&u=' + encodeURIComponent(path), headers: { 'content-type': 'text/plain' } })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)); })
        .then(function (j) { var s = j && j.url ? j.url : long; ready[long] = s; return s; })
        : Promise.resolve(long))
        .catch(function () { return long; })
        .then(function (s) { delete pending[long]; return s; });
    }
    return pending[long];
  };

  function plainCopy(text) {
    return (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text).then(function () { return true; }) : Promise.reject())
      .catch(function () {
        var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
        var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        ta.remove(); return ok;
      });
  }

  // 짧은 링크를 기다리는 동안에도 복사가 막히지 않도록 ClipboardItem(약속된 내용) 사용
  window.syCopyLater = function (textPromise) {
    // 복사가 끝나면 라운지 경험치 감시(lounge-link.js)에 알려 줌 (ClipboardItem 복사는 그쪽에서 못 봄)
    textPromise.then(function (t) { try { window.dispatchEvent(new CustomEvent('sy:copied', { detail: t })); } catch (e) { /* 무시 */ } });
    try {
      if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
        return navigator.clipboard.write([new ClipboardItem({ 'text/plain': textPromise.then(function (t) { return new Blob([t], { type: 'text/plain' }); }) })])
          .then(function () { return true; })
          .catch(function () { return textPromise.then(plainCopy); });
      }
    } catch (e) { /* 아래 방법 */ }
    return textPromise.then(plainCopy);
  };
})();
