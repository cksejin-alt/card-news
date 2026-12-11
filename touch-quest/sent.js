/*
 * 오늘의 터치 퀘스트 — 도구에서 고객에게 '보내면' +1 (게시 주소 /card-news/touch-quest/sent.js)
 * 스영툴 공통 track/sytrack.js 가 이 기기에 퀘스트 로그인(tq_token)이 있을 때만 아래 네 도구에서 불러온다.
 *   우체통      (card-news/message-studio/) : 카드·문구를 공유·복사·문자로 보냈을 때
 *   돈되는정보  (card-news/money-weekly/)   : 정보 링크(money-weekly/…ref=kakao-)를 공유·복사했을 때
 *   운세        (card-news/unse/)           : 운세 글·그림을 공유했을 때 (결과가 나온 뒤 [문자로 보내기]도)
 *   제안서      (plan-tool/, 고객용 ?s= 화면 제외): 만든 결과 링크(window.LINK)를 공유·복사했을 때
 * 인정 기준은 이관고객 라운지(lounge/link.js)와 같다 (사용자 "결과지 링크까지 발송되야지 인정").
 * 저장 실패(인터넷 끊김 등)는 localStorage 'tq_sent_q'에 남기고, 퀘스트 화면을 열 때 다시 보낸다.
 */
(function () {
  'use strict';
  if (window.__tqSent) return;
  window.__tqSent = 1;

  var P = location.pathname, Q = location.search;
  var TYPE = /\/plan-tool\//.test(P) ? (/[?&]s=/.test(Q) ? '' : '제안서')
    : /\/message-studio\//.test(P) ? '우체통'
    : /\/money-weekly\//.test(P) ? '돈되는정보'
    : /\/unse\//.test(P) ? '운세' : '';
  if (!TYPE) return;
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  // 로그인이 없어도 '🎯 퀘스트로' 버튼은 보임 (카톡→크롬으로 넘어오면 크롬엔 로그인이 없을 수 있음). 세기는 로그인 있을 때만
  var TOKEN = get('tq_token'), API = get('tq_api');

  var QUEST = (/github\.io$/.test(location.hostname) ? 'https://cksejin-alt.github.io/card-news' : location.origin) + '/touch-quest/';
  var QKEY = 'tq_sent_q', GAP_MS = 10000, COPY_WAIT_MS = 1500;
  var ICON = { '우체통': '💌', '돈되는정보': '💰', '운세': '🔮', '제안서': '📑' };

  // 퀘스트에서 들어왔으면(?tq=1) 표시해 두고 주소에서는 지운다 (고객에게 복사·전달되지 않게)
  try {
    if (/[?&]tq=1\b/.test(Q)) {
      sessionStorage.setItem('tq.from', '1');
      // 퀘스트에서 바로 왔으면 '뒤로'가 가장 빠름 (퀘스트 화면이 그대로 남아 있음)
      if (/\/touch-quest\//.test(document.referrer)) sessionStorage.setItem('tq.hist', String(history.length));
      var u = new URL(location.href); u.searchParams.delete('tq'); history.replaceState(history.state, '', u.href);
    }
  } catch (e) { /* 그대로 */ }
  var fromQuest = false;
  try { fromQuest = sessionStorage.getItem('tq.from') === '1'; } catch (e) { /* 없음 */ }

  function okFor(text) {
    text = String(text || '');
    if (TYPE === '제안서') return !!(window.LINK && text.indexOf(window.LINK) >= 0);
    if (TYPE === '돈되는정보') return /money-weekly\/[^\s]*ref=kakao-/.test(text);
    if (TYPE === '운세') return /\[(오늘의 사주|오늘의 타로|띠별 오늘의 운세)\]|\[그림\]/.test(text);
    return true; // 우체통
  }

  var last = 0;
  function record(text) {
    if (!okFor(text)) return;
    var now = Date.now();
    if (now - last < GAP_MS) return;   // 복사 후 바로 공유 같은 겹침은 한 번만
    last = now;
    // 로그인이 없어도 버리지 않고 남겨 둠 → 이 브라우저에서 퀘스트에 로그인하면 퀘스트 화면이 보내서 +1 (사용자 "실제로 고객터치도 했는데 안한거로 떠요")
    if (!TOKEN) { writeQ(readQ().concat(newItem(now))); toast('보냈어요! 이 브라우저에서 퀘스트에 로그인하면 +1 돼요'); return; }
    send(newItem(now));
  }
  // sid: 같은 것을 두 번 세지 않게, date: 나중에 다시 보내도 그날로 기록되게
  function newItem(now) {
    var d = new Date(now), pad = function (n) { return (n < 10 ? '0' : '') + n; };
    return { type: TYPE, at: now, date: d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()),
      sid: now.toString(36) + Math.random().toString(36).slice(2, 10) };
  }

  function readQ() { try { return JSON.parse(localStorage.getItem(QKEY) || '[]'); } catch (e) { return []; } }
  function writeQ(q) { try { localStorage.setItem(QKEY, JSON.stringify(q)); } catch (e) { /* 저장 못 함 */ } }
  function send(item) {
    if (!API) { writeQ(readQ().concat(item)); toast('보냈어요! 퀘스트를 열면 +1 돼요'); return; }
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'touch', type: item.type, date: item.date, sid: item.sid, token: TOKEN }), keepalive: true })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res && res.ok) {
          toast(ICON[TYPE] + ' ' + (TYPE === '제안서' ? '보장 제안서 발송 완료!' : '고객 터치 +1 · 오늘 ' + res.data.todayCount + '/' + res.data.goal));
          return;
        }
        if (res && res.error === '다시 로그인해 주세요.') { writeQ(readQ().concat(item)); toast('퀘스트에 다시 로그인하면 기록돼요'); return; }
        throw new Error('save');
      })
      .catch(function () { writeQ(readQ().concat(item)); toast('보냈어요! 인터넷이 되면 퀘스트에 기록돼요'); });
  }

  // ── 보내는 길목 감시: 공유창(성공했을 때만)·복사·문자/카톡 열기 ──
  // 복사는 잠깐 기다렸다 인정: 그 사이 공유창이 열리면 공유 결과를 따름 (공유 취소면 인정 안 함)
  var copyTimer = null, sharing = false;
  function copied(text) {
    clearTimeout(copyTimer);
    copyTimer = setTimeout(function () { if (!sharing) record(text); }, COPY_WAIT_MS);
  }
  try {
    var C = window.Clipboard && Clipboard.prototype;
    if (C && C.writeText) {
      var w = C.writeText;
      C.writeText = function (t) { var p = w.call(this, t); Promise.resolve(p).then(function () { copied(t); }, function () {}); return p; };
    }
  } catch (e) { /* 감시 못 함 */ }
  try {
    if (typeof navigator.share === 'function') {
      var sh = navigator.share;
      navigator.share = function (d) {
        sharing = true; clearTimeout(copyTimer);
        var p = sh.apply(navigator, arguments);
        Promise.resolve(p).then(function () {
          sharing = false;
          record(((d && d.text) || '') + ' ' + ((d && d.url) || '') + (d && d.files && d.files.length ? ' [그림]' : ''));
        }, function () { sharing = false; });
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
    if (!e.target || !e.target.closest) return;
    var a = e.target.closest('a[href^="sms:"],a[href^="kakaotalk:"]');
    if (a) { var h = a.getAttribute('href') || ''; try { h = decodeURIComponent(h); } catch (er) { /* 그대로 */ } record(h); return; }
    // 운세 [문자로 보내기]는 주소 이동이라: 결과가 화면에 나와 있을 때 누른 것만
    var r = document.getElementById('result');
    if (TYPE === '운세' && e.target.closest('#bSms') && r && r.classList.contains('on')) record('[오늘의 사주] 문자');
  }, true);

  // ── 알림 + 퀘스트로 돌아가기 ──
  var box = null;
  function holder() {
    if (box || !document.body) return box;
    box = document.createElement('div');
    box.setAttribute('data-no-track', '');
    box.setAttribute('style', 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:2147482000;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none;font:700 14px/1.35 Pretendard,system-ui,sans-serif');
    document.body.appendChild(box);
    return box;
  }
  function toast(msg) {
    if (!holder()) return;
    var t = document.createElement('div');
    t.textContent = '🎯 ' + msg;
    t.setAttribute('style', 'padding:10px 16px;border-radius:999px;background:#151933;color:#ffe08a;border:1px solid #8a6a1a;box-shadow:0 10px 30px rgba(0,0,0,.45);max-width:calc(100vw - 24px);text-align:center;transition:opacity .4s');
    box.appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; }, 3500);
    setTimeout(function () { t.remove(); }, 4000);
  }
  function backButton() {
    if (!fromQuest || !document.body || document.getElementById('tqBack')) return;
    var b = document.createElement('a');
    b.id = 'tqBack'; b.href = QUEST; b.textContent = '🎯 퀘스트로';
    b.setAttribute('data-no-track', '');
    b.addEventListener('click', function (e) {
      var h = ''; try { h = sessionStorage.getItem('tq.hist') || ''; } catch (er) { /* 없음 */ }
      if (h && String(history.length) === h) { e.preventDefault(); history.back(); }
    });
    b.setAttribute('style', 'position:fixed;right:12px;top:calc(12px + env(safe-area-inset-top,0px));z-index:2147481000;padding:9px 14px;border-radius:999px;background:#151933;color:#ffd166;border:1px solid #8a6a1a;font:800 13px/1 Pretendard,system-ui,sans-serif;text-decoration:none;box-shadow:0 6px 18px rgba(0,0,0,.35)');
    document.body.appendChild(b);
  }
  if (document.body) backButton(); else document.addEventListener('DOMContentLoaded', backButton);
})();
