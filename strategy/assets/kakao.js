/* 이달의 전략 — 카카오톡 안에서 열면 휴대폰 기본 인터넷 창(크롬·사파리)으로 넘기기
 * 스영툴 첫 화면과 같은 방식: kakaotalk://web/openExternal → 0.9초 뒤 카톡 창 닫기.
 * 한 번만 시도(sessionStorage), 넘어가지 않는 폰을 위해 "카카오톡에서 그냥 볼게요" 버튼.
 *
 * 쓰는 법: SY_KAKAO_OUT(열 주소, 언어, 카톡에서 그냥 볼 때 할 일) → 카톡이면 true(넘기는 중), 아니면 false
 */
(function () {
  'use strict';
  var MSG = {
    ko: ['인터넷 창으로 여는 중이에요', '카카오톡에서 그냥 볼게요'],
    zh: ['正在用浏览器打开', '就在 KakaoTalk 里看'],
    ru: ['Открываем в браузере', 'Остаться в KakaoTalk'],
    vi: ['Đang mở bằng trình duyệt', 'Xem luôn trong KakaoTalk']
  };
  var KEY = 'strategy.kakaoJumped';

  function overlay(lang, onStay, timer) {
    var msg = MSG[lang] || MSG.ko;
    function show() {
      var box = document.createElement('div');
      box.setAttribute('style', 'position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;' +
        'background:#FBF1F2;font-family:system-ui,sans-serif;color:#1F1416;text-align:center;padding:24px;transition:opacity .5s');
      box.innerHTML = '<div style="width:38px;height:38px;border-radius:50%;border:3px solid #F6C9CE;border-top-color:#E5262F;animation:kjspin .8s linear infinite"></div>' +
        '<p style="margin:0;font-size:17px;font-weight:700"></p>' +
        '<button type="button" style="margin-top:6px;border:0;background:#fff;color:#5A4549;font:inherit;font-size:14px;font-weight:600;padding:12px 20px;border-radius:999px;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 10px 30px -14px rgba(0,0,0,.25);cursor:pointer"></button>' +
        '<style>@keyframes kjspin{to{transform:rotate(360deg)}}</style>';
      box.querySelector('p').textContent = msg[0];
      var stay = box.querySelector('button');
      stay.textContent = msg[1];
      stay.addEventListener('click', function () {
        clearTimeout(timer.id);
        box.style.opacity = '0';
        setTimeout(function () { box.remove(); }, 500);
        if (onStay) onStay();
      });
      document.body.appendChild(box);
    }
    if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
  }

  window.SY_KAKAO_OUT = function (dest, lang, onStay) {
    var ua = navigator.userAgent || '';
    if (!/KAKAOTALK/i.test(ua)) return false;
    var tried = false;
    try { tried = sessionStorage.getItem(KEY) === '1'; } catch (e) { /* 기록 불가 */ }
    if (tried || /[?&]stay=1/.test(location.search)) return false;
    try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* 기록 불가 */ }
    var abs = new URL(dest, location.href).toString();
    location.href = (function(u){var m=/Android/i.test(navigator.userAgent)&&u.match(/^(https?):\/\/([^#]*)$/);return m?'intent://'+m[2]+'#Intent;scheme='+m[1]+';package=com.android.chrome;end':'kakaotalk://web/openExternal?url='+encodeURIComponent(u)})(abs);
    var closeUrl = /iPad|iPhone|iPod/i.test(ua) ? 'kakaoweb://closeBrowser' : 'kakaotalk://inappbrowser/close';
    var timer = { id: setTimeout(function () { location.href = closeUrl; }, 900) };
    overlay(lang, onStay, timer);
    return true;
  };
})();
