/* 이관고객 라운지 ↔ 스영툴 연결 (도구 쪽) — 게시 주소 /card-news/track/lounge-link.js (고객 휴대폰에서도 열려야 해서 잠기지 않는 track 폴더)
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

  var LOUNGE_API = 'https://script.google.com/macros/s/AKfycbwakfWMbE3EfkH_DJ_vWKIp8173_Y2PJZX13V2_iTB5UKs7Wz5fhW2aM0KxncYPcZRV/exec';
  // 라운지는 스영툴 새 주소에만 있음 (깃허브 옛 주소엔 없음) — '← 라운지로'가 가는 곳
  var BASE = /github\.io$/.test(location.hostname) ? 'https://sytool.bojang-plan.workers.dev' : location.origin;

  // ── 고객 쪽: 보장 제안서(plan-tool/?s=짧은 번호)·돈되는 정보(?tco=표) 링크가 고객 휴대폰에서 열림 → 서버에 '열람' 알림
  //    (사용자 "보장제안서랑 돈되는 정보만 고객이 링크를 열었을 때로") 보내는 건 링크 표뿐, 고객 정보는 안 보냄
  var Q = location.search, mt = Q.match(/[?&]tco=([a-z0-9]{6,24})/), ms = /\/plan-tool\//.test(location.pathname) && Q.match(/[?&]s=([A-Za-z0-9]{5,12})/);
  var openRef = mt ? 'n:' + mt[1] : ms ? 's:' + ms[1] : '';
  if (openRef && !/[?&]tcl=/.test(Q) && !read(SS, sessionStorage)) { opened(openRef); return; }
  function opened(ref) {
    try { if (localStorage.getItem('tc.me.v1') || localStorage.getItem('tc.token.v1')) return; } catch (e) { /* 저장소 막힘 */ }   // 라운지를 쓰는 설계사 기기에서 연 건(미리 보기) 빼기
    try { if (sessionStorage.getItem('tc.opened.' + ref)) return; sessionStorage.setItem('tc.opened.' + ref, '1'); } catch (e) { /* 저장소 막힘 */ }
    // 라운지 서버(구글 Apps Script) 주소 — assets/config.js 와 같게 (라운지 폴더는 잠겨 있어 고객 휴대폰에선 못 읽음)
    fetch(LOUNGE_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'opened', ref: ref }), keepalive: true }).catch(function () {});
  }

  // ── 설계사 쪽: 라운지에서 연 도구
  // tcl = 표[.자료.고객번호] — 카톡 안 브라우저→크롬처럼 저장 공간이 달라져도 주소만으로 고객·자료를 알 수 있게
  var m = Q.match(/[?&]tcl=([a-z0-9]{6,24})(?:\.(plan|money|postal|unse)\.([A-Za-z0-9_-]{2,32}))?/), ctx = read(SS, sessionStorage);
  if (m) {   // 새 표가 있으면 그 표와 맞는 것만 씀 (예전 고객 정보가 섞이지 않게)
    var l = read(LINK);
    ctx = l && l.n === m[1] && Date.now() - l.at < 6 * 36e5 ? l
      : m[2] ? { n: m[1], kind: m[2], cid: m[3], uid: '', at: Date.now() } : null;   // 저장 공간이 달라도 띠·돌아가기는 나오게
    try { if (ctx) sessionStorage.setItem(SS, JSON.stringify(ctx)); else sessionStorage.removeItem(SS); } catch (e) { /* 저장 불가 */ }
    try {   // 주소에서 tcl을 지워 복사·전달되지 않게
      var u = new URL(location.href); u.searchParams.delete('tcl'); history.replaceState(history.state, '', u.href);
    } catch (e) { /* 그대로 */ }
  }
  if (!ctx || !ctx.n || !ctx.cid || Date.now() - ctx.at > 6 * 36e5) return;

  var XP = { plan: 50, money: 20, postal: 20, unse: 10 };
  var NAME = { plan: '보장 제안서', money: '돈되는 정보', postal: '마음 배달 우체통', unse: '오늘의 운세' };
  var HOW = { plan: '결과 링크를 보내고 고객이 열면', money: '정보 링크를 보내고 고객이 열면', postal: '카드나 문구를 보내면', unse: '운세 결과를 보내면' };
  var OPEN = { plan: 1, money: 1 };   // 고객이 열어야 경험치
  var note = '';

  // 보장 제안서의 짧은 링크 번호 (go.bojang-plan.workers.dev/<번호>#열쇠) — 고객이 열면 plan-tool/?s=<번호>로 옴
  function planSid() { var x = String(window.LINK || '').match(/workers\.dev\/([A-Za-z0-9]{5,12})(?:[?#]|$)/); return x ? x[1] : ''; }
  // 돈되는 정보 링크에 열람 표(tco) 붙이기
  function tag(text) {
    if (ctx.kind !== 'money' || typeof text !== 'string' || text.indexOf('tco=') >= 0) return text;
    return text.replace(/(money-weekly\/[^\s]*?ref=kakao-\d+)/g, '$1&tco=' + ctx.n);
  }

  function okFor(text) {
    text = String(text || '');
    if (ctx.kind === 'plan') {
      if (!(window.LINK && text.indexOf(window.LINK) >= 0)) return false;
      if (!planSid()) { note = '짧은 링크가 아니라 고객 열람을 확인할 수 없어요 · 링크를 다시 만들어 주세요'; paint(); return false; }
      return true;
    }
    // 짧은 링크(s.bojang-plan.workers.dev/코드)는 열람 표를 붙인 긴 링크로 만든 것 (track/shortlink.js)
    if (ctx.kind === 'money') return /money-weekly\/[^\s]*ref=kakao-/.test(text) || /s\.bojang-plan\.workers\.dev\/[A-Za-z0-9]{4,12}/.test(text);
    if (ctx.kind === 'unse') return /\[(오늘의 사주|오늘의 타로|띠별 오늘의 운세)\]|\[그림\]/.test(text);   // 운세 글·운세 그림 공유
    return ctx.kind === 'postal';
  }
  // 운세의 [문자로 보내기]는 링크가 아니라 주소 이동으로 문자 앱을 열어서, 결과가 화면에 나와 있을 때 누른 것만 인정
  if (ctx.kind === 'unse') document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#bSms'), r = document.getElementById('result');
    if (b && r && r.classList.contains('on')) record('[오늘의 사주] 문자');
  }, true);
  var sent = false;
  function record(text) {
    if (sent || !okFor(text)) return;
    // 보낸 건마다 따로 키 → 여러 도구 탭이 동시에 남겨도 서로 덮어쓰지 않음
    var ref = ctx.kind === 'plan' ? 's:' + planSid() : ctx.kind === 'money' ? 'n:' + ctx.n : '';
    try { localStorage.setItem(SENT + '.' + ctx.n, JSON.stringify({ n: ctx.n, cid: ctx.cid, kind: ctx.kind, uid: ctx.uid, ref: ref, at: Date.now() })); } catch (e) { return; }
    note = '';
    sent = true;
    paint();
  }

  // 보내는 길목 감시: 공유창(성공했을 때만)·복사·문자/카톡 열기
  // 복사는 1.5초 기다렸다 인정: 그 사이 공유창이 열리면(복사 후 공유하는 도구) 공유 결과를 따름 → 공유 취소면 인정 안 함
  var copyTimer = null, sharing = false;
  // 짧은 링크 도구(track/shortlink.js)가 쓰는 길목: 짧게 만들기 전에 열람 표 붙이기 + 복사 끝 알림
  window.tcTag = function (t) { return tag(t); };
  window.addEventListener('sy:copied', function (e) { copied(String(e.detail || '')); });
  function copied(text) {
    clearTimeout(copyTimer);
    copyTimer = setTimeout(function () { if (!sharing) record(text); }, 1500);
  }
  try {
    var C = window.Clipboard && Clipboard.prototype;
    if (C && C.writeText) {
      var w = C.writeText;
      C.writeText = function (t) { t = tag(t); var p = w.call(this, t); Promise.resolve(p).then(function () { copied(t); }, function () {}); return p; };
    }
  } catch (e) { /* 감시 못 함 */ }
  try {
    if (typeof navigator.share === 'function') {
      var sh = navigator.share;
      navigator.share = function (d) {
        sharing = true; clearTimeout(copyTimer);
        if (d && ctx.kind === 'money') { d = Object.assign({}, d); if (d.text) d.text = tag(d.text); if (d.url) d.url = tag(d.url); }
        var p = sh.call(navigator, d);
        Promise.resolve(p).then(function () { sharing = false; record(((d && d.text) || '') + ' ' + ((d && d.url) || '') + (d && d.files && d.files.length ? ' [그림]' : '')); },
          function () { sharing = false; });
        return p;
      };
    }
  } catch (e) { /* 감시 못 함 */ }
  try {
    var ex = document.execCommand;
    document.execCommand = function (cmd) {
      var el = document.activeElement;   // 복사 직전 글 상자의 링크에 열람 표를 붙임
      if (String(cmd).toLowerCase() === 'copy' && el && 'value' in el && ctx.kind === 'money') { var v = tag(el.value); if (v !== el.value) { el.value = v; try { el.select(); } catch (e) { /* 그대로 */ } } }
      var r = ex.apply(document, arguments);
      if (r && String(cmd).toLowerCase() === 'copy') { var a = document.activeElement; copied(a && 'value' in a ? a.value : String(window.getSelection() || '')); }
      return r;
    };
  } catch (e) { /* 감시 못 함 */ }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href^="sms:"],a[href^="kakaotalk:"]');
    if (a) { var h = a.getAttribute('href') || ''; try { h = decodeURIComponent(h); } catch (er) { /* 그대로 */ } record(h); }
  }, true);

  // 위쪽 작은 띠: 라운지에서 왔다는 표시 + 경험치 안내 + 늘 보이는 '← 라운지로' (사용자 "다시 vip라운지로 돌아오는 버튼이 없어서 못 돌아와요")
  // 안내 글은 10초 뒤 접혀 버튼만 남음(도구 화면을 덜 가리게), 버튼을 누르면 그 고객 화면으로 돌아감
  var bar, folded = false;
  setTimeout(function () { if (!sent && !note) { folded = true; paint(); } }, 10000);
  function goLounge() {
    var url = BASE + '/lounge/#/customer/' + encodeURIComponent(ctx.cid);
    location.href = url;   // 창을 닫지 않고 이 창에서 라운지로 (닫으면 뒤에 라운지가 없을 때 갈 곳을 잃음)
  }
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
    t.textContent = note ? note
      : sent ? (OPEN[ctx.kind] ? '✓ 라운지에 기록했어요 · 고객이 링크를 열면 +' : '✓ 라운지에 기록했어요 · 라운지로 돌아가면 +') + XP[ctx.kind] + ' EXP'
      : '이관고객 라운지 · ' + NAME[ctx.kind] + ' ' + HOW[ctx.kind] + ' +' + XP[ctx.kind] + ' EXP';
    t.style.cursor = 'pointer';
    t.onclick = function () { folded = !folded; paint(); };   // 글을 누르면 접기·펴기
    var small = folded && !sent && !note;
    if (!small) bar.appendChild(t);
    t.style.flex = '1'; t.style.minWidth = '0';
    // 펼침: 화면 폭에 맞춘 띠 / 접힘: 오른쪽 위 버튼만
    bar.style.left = small ? 'auto' : '10px'; bar.style.right = '10px'; bar.style.transform = 'none'; bar.style.maxWidth = '560px';
    if (!small && window.innerWidth > 600) { bar.style.left = '50%'; bar.style.right = 'auto'; bar.style.transform = 'translateX(-50%)'; bar.style.width = 'min(560px, calc(100vw - 20px))'; } else bar.style.width = 'auto';
    bar.style.padding = small ? '6px' : '8px 8px 8px 16px';
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('style', 'border:0;border-radius:999px;padding:9px 16px;font:700 14px/1 Pretendard,system-ui,sans-serif;cursor:pointer;white-space:nowrap;background:linear-gradient(140deg,#F1DFB5,#D8B878);color:#1A1408');
    b.textContent = '← 라운지로';
    b.setAttribute('aria-label', '이관고객 라운지로 돌아가기');
    b.onclick = goLounge;
    bar.appendChild(b);
    bar.style.display = 'flex';
  }
  if (document.body) paint(); else document.addEventListener('DOMContentLoaded', paint);
})();
