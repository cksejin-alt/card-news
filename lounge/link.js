/* 이관고객 라운지 ↔ 스영툴 연결 (도구 쪽) — 게시 주소 /card-news/lounge/link.js
   스영툴 공통 track/sytrack.js 가 주소에 ?tcl= 이 있거나 이 탭이 라운지에서 열린 적이 있을 때만 불러옴 (평소엔 아무것도 안 함)
   라운지에서 연 도구에서 '공유하기·복사·문자 열기'로 보내면 localStorage 'tc.sent.v1'에 남김 → 라운지가 서버에 기록하고 경험치.
   인정 기준 (사용자 요청 "보장제안서 들어가서 결과지 링크까지 발송되야지 인정"):
     plan(보장 제안서)  : 만든 결과 링크(window.LINK)가 들어간 것을 공유·복사했을 때만
     money(돈되는 정보): 정보 링크(money-weekly/…ref=kakao-)를 공유·복사했을 때
     postal(우체통)     : 카드·문구를 공유·복사·문자로 보냈을 때
   고객 이름은 다루지 않음 (라운지가 남긴 고객 번호 cid만 그대로 돌려줌) */
(function () {
  'use strict';
  if (window.__tcLink) return;
  window.__tcLink = 1;
  var LINK = 'tc.link.v1', SENT = 'tc.sent.v1', SS = 'tc.link';
  function read(k, store) { try { return JSON.parse((store || localStorage).getItem(k) || 'null'); } catch (e) { return null; } }

  var m = location.search.match(/[?&]tcl=([a-z0-9]{6,24})/), ctx = read(SS, sessionStorage);
  if (m) {   // 새 표가 있으면 그 표와 맞는 것만 씀 (예전 고객 정보가 섞이지 않게)
    var l = read(LINK);
    ctx = l && l.n === m[1] && Date.now() - l.at < 6 * 36e5 ? l : null;
    try { if (ctx) sessionStorage.setItem(SS, JSON.stringify(ctx)); else sessionStorage.removeItem(SS); } catch (e) { /* 저장 불가 */ }
    try {   // 주소에서 tcl을 지워 복사·전달되지 않게
      var u = new URL(location.href); u.searchParams.delete('tcl'); history.replaceState(history.state, '', u.href);
    } catch (e) { /* 그대로 */ }
  }
  if (!ctx || !ctx.n || !ctx.cid || Date.now() - ctx.at > 6 * 36e5) return;

  var XP = { plan: 50, money: 20, postal: 20 };
  var NAME = { plan: '보장 제안서', money: '돈되는 정보', postal: '마음 배달 우체통' };
  var HOW = { plan: '결과 링크를 만들어 공유·복사하면', money: '정보 링크를 공유·복사하면', postal: '카드나 문구를 보내면' };

  function okFor(text) {
    text = String(text || '');
    if (ctx.kind === 'plan') return !!(window.LINK && text.indexOf(window.LINK) >= 0);
    if (ctx.kind === 'money') return /money-weekly\/[^\s]*ref=kakao-/.test(text);
    return ctx.kind === 'postal';
  }
  var sent = false;
  function record(text) {
    if (sent || !okFor(text)) return;
    // 보낸 건마다 따로 키 → 여러 도구 탭이 동시에 남겨도 서로 덮어쓰지 않음
    try { localStorage.setItem(SENT + '.' + ctx.n, JSON.stringify({ n: ctx.n, cid: ctx.cid, kind: ctx.kind, uid: ctx.uid, at: Date.now() })); } catch (e) { return; }
    sent = true;
    paint();
  }

  // 보내는 길목 감시: 공유창(성공했을 때만)·복사·문자/카톡 열기
  // 복사는 1.5초 기다렸다 인정: 그 사이 공유창이 열리면(복사 후 공유하는 도구) 공유 결과를 따름 → 공유 취소면 인정 안 함
  var copyTimer = null, sharing = false;
  function copied(text) {
    clearTimeout(copyTimer);
    copyTimer = setTimeout(function () { if (!sharing) record(text); }, 1500);
  }
  try {
    var C = window.Clipboard && Clipboard.prototype;
    if (C && C.writeText) {
      var w = C.writeText;
      C.writeText = function (t) { var p = w.apply(this, arguments); Promise.resolve(p).then(function () { copied(t); }, function () {}); return p; };
    }
  } catch (e) { /* 감시 못 함 */ }
  try {
    if (typeof navigator.share === 'function') {
      var sh = navigator.share;
      navigator.share = function (d) {
        sharing = true; clearTimeout(copyTimer);
        var p = sh.apply(navigator, arguments);
        Promise.resolve(p).then(function () { sharing = false; record(((d && d.text) || '') + ' ' + ((d && d.url) || '') + (d && d.files && d.files.length ? ' [그림]' : '')); },
          function () { sharing = false; });
        return p;
      };
    }
  } catch (e) { /* 감시 못 함 */ }
  try {
    var ex = document.execCommand;
    document.execCommand = function (cmd) {
      var r = ex.apply(document, arguments);
      if (r && String(cmd).toLowerCase() === 'copy') { var a = document.activeElement; copied(a && 'value' in a ? a.value : String(window.getSelection() || '')); }
      return r;
    };
  } catch (e) { /* 감시 못 함 */ }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href^="sms:"],a[href^="kakaotalk:"]');
    if (a) { var h = a.getAttribute('href') || ''; try { h = decodeURIComponent(h); } catch (er) { /* 그대로 */ } record(h); }
  }, true);

  // 위쪽 작은 띠: 라운지에서 왔다는 표시 + 경험치 안내
  var bar;
  function paint() {
    if (!document.body) return;
    if (!bar) {
      bar = document.createElement('div');
      bar.setAttribute('data-no-track', '');
      bar.setAttribute('style', 'position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:2147483000;display:flex;align-items:center;gap:10px;max-width:calc(100vw - 20px);padding:8px 8px 8px 16px;border-radius:999px;background:#0C0D10;color:#F3EEE4;font:600 13px/1.35 Pretendard,system-ui,sans-serif;letter-spacing:-.01em;box-shadow:0 0 0 1px rgba(216,184,120,.4),0 12px 30px -10px rgba(0,0,0,.5);word-break:keep-all');
      document.body.appendChild(bar);
    }
    bar.innerHTML = '';
    var t = document.createElement('span');
    t.textContent = sent ? '✓ 라운지에 기록했어요 · 라운지로 돌아가면 +' + XP[ctx.kind] + ' EXP'
      : '이관고객 라운지 · ' + NAME[ctx.kind] + ' ' + HOW[ctx.kind] + ' +' + XP[ctx.kind] + ' EXP';
    bar.appendChild(t);
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('style', 'border:0;border-radius:999px;padding:6px 12px;font:inherit;cursor:pointer;white-space:nowrap;' + (sent ? 'background:linear-gradient(140deg,#F1DFB5,#D8B878);color:#1A1408' : 'background:rgba(255,255,255,.08);color:#C9C3B8'));
    b.textContent = sent ? '라운지로' : '✕';
    b.setAttribute('aria-label', sent ? '라운지로 돌아가기' : '안내 닫기');
    b.onclick = function () {
      if (!sent) { bar.style.display = 'none'; return; }
      try { window.close(); } catch (e) { /* 닫기 불가 */ }
      setTimeout(function () { location.href = location.origin + (/github\.io$/.test(location.hostname) ? '/card-news' : '') + '/lounge/'; }, 250);
    };
    bar.appendChild(b);
    bar.style.display = 'flex';
  }
  if (document.body) paint(); else document.addEventListener('DOMContentLoaded', paint);
})();
