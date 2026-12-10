/* 라운지를 카톡·라인 등 앱 안의 인터넷 창에서 열면 바깥 브라우저로 넘김 (스영툴 공통 track/sytrack.js 의 같은 부분을 그대로 옮김)
 * 사용자 "보장분석 보내기를 하고 다시 vip라운지로 돌아오는 버튼이 없어서 못 돌아와요" — 라운지는 카톡 안, 도구는 크롬으로 갈라지면 서로 기록을 못 봄
 * 통계·이동 알약은 빼고 이 부분만. 넘기기 싫으면 주소에 ?stay=1 */
(function () {
  var ua = navigator.userAgent || '';
  var KAKAO = /KAKAOTALK/i.test(ua);
  var LINE = /\bLine\//.test(ua);
  var ANDROID = /Android/i.test(ua);
  if (!(KAKAO || LINE || /NAVER\(inapp|FBAN|FBAV|Instagram|BAND\/|DaumApps|; wv\)/i.test(ua))) return;
  if (/[?&]stay=1\b/.test(location.search)) return;
  var key = 'sy.out:' + location.pathname;
  try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch (e) { return; }

  var url = location.href;
  var m = ANDROID && url.match(/^(https?):\/\/([^#]*)$/);
  var go = m ? 'intent://' + m[2] + '#Intent;scheme=' + m[1] + ';package=com.android.chrome;end'
    : KAKAO ? 'kakaotalk://web/openExternal?url=' + encodeURIComponent(url)
    : LINE ? url.replace(/(#.*)?$/, function (h) { return (url.split('#')[0].indexOf('?') < 0 ? '?' : '&') + 'openExternalBrowser=1' + (h || ''); })
    : null;
  if (!go) return; /* 아이폰의 네이버·인스타 등은 바깥으로 넘길 방법이 없음 */

  var left = false;
  document.addEventListener('visibilitychange', function () { if (document.hidden) left = true; });
  window.addEventListener('pagehide', function () { left = true; });
  location.href = go;

  var CLOSE = /iPad|iPhone|iPod/i.test(ua) ? 'kakaoweb://closeBrowser' : 'kakaotalk://inappbrowser/close';
  var timer = setTimeout(function () {
    if (left || document.hidden) { if (KAKAO) location.href = CLOSE; return; }
    if (KAKAO && ANDROID) { /* 크롬으로 못 넘어갔으면 기본 브라우저로라도 */
      location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(url);
      timer = setTimeout(function () { if (left || document.hidden) location.href = CLOSE; }, 1200);
    }
  }, 1200);

  var lang = 'ko';
  try { lang = localStorage.getItem('toolkit.lang') || 'ko'; } catch (e) { /* 저장소 불가 */ }
  var MSG = {
    ko: ['인터넷 창으로 여는 중이에요', '여기서 그냥 볼게요'],
    zh: ['正在用浏览器打开', '就在这里看'],
    vi: ['Đang mở bằng trình duyệt', 'Xem luôn ở đây'],
    ru: ['Открываем в браузере', 'Остаться здесь']
  }[lang] || ['인터넷 창으로 여는 중이에요', '여기서 그냥 볼게요'];
  function show() {
    var box = document.createElement('div');
    box.setAttribute('style', 'position:fixed;inset:0;z-index:2147483646;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#f6f6f4;color:#18181b;font-family:Pretendard,system-ui,sans-serif;text-align:center;padding:24px;transition:opacity .4s');
    box.innerHTML = '<p style="margin:0;font-size:17px;font-weight:700;word-break:keep-all"></p>' +
      '<button type="button" style="border:0;background:#fff;color:#52525b;font:inherit;font-size:14px;font-weight:600;padding:12px 20px;border-radius:9999px;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 10px 30px -14px rgba(0,0,0,.25)"></button>';
    box.querySelector('p').textContent = MSG[0];
    var b = box.querySelector('button');
    b.textContent = MSG[1];
    b.addEventListener('click', function () {
      clearTimeout(timer);
      box.style.opacity = '0';
      setTimeout(function () { box.remove(); }, 400);
    });
    document.body.appendChild(box);
  }
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();
