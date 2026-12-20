/* 스영툴 사용 기록 (도구 공통) — 나중에 데이터 분석에 쓰도록 한 줄 한 줄 같은 모양으로 남긴다
 *
 * 쓰는 법: <script src="https://cksejin-alt.github.io/card-news/track/sytrack.js" data-tool="7" data-role="fc" defer></script>
 *   data-tool : 스영툴 도구 번호 1~10
 *   data-role : fc(설계사 화면) · cust(고객이 받아 보는 화면) · auto(한 화면을 같이 쓰면 페이지가 판단)
 *
 * 기록 한 줄의 모양 (GoatCounter 의 path)
 *   sy{도구}/{화면}/{언어}/{동작}/{대상}        예) sy7/cust/ko/pick/허리 디스크
 *   동작: open(화면 열기) · click(버튼) · pick(고르기·탭·선택) · copy(복사) · share(카톡·공유) · out(다른 사이트로) · 그 밖에 도구가 직접 정한 이름
 *   시각·요일·기기·지역은 GoatCounter 가 함께 저장 → 매시간 원본 기록(CSV)으로 받아 둔다
 *
 * 개인정보: 입력한 글자(이름·나이·금액)는 보내지 않는다. 버튼에 보이는 글자만, 숫자는 #, 24자까지.
 *           "○○ 님"이 들어간 글자는 통째로 뺀다. 방문 주소는 경로만 남기고 ?to=… 뒷부분은 버린다.
 * 도구가 직접 남기고 싶을 때: window.sytrack('pick', '허리 디스크')
 * 빼고 싶은 영역: data-no-track · 이름을 정하고 싶을 때: data-track="이름" (data-track-act="pick" 처럼 동작도 지정 가능)
 */

/* 앱 안의 인터넷 창(카톡·네이버·라인·밴드·인스타 등)에서 열리면 바깥 브라우저로 넘긴다 (2026-12-09 사용자 "카톡 안에서 열리는 것 없게, 가급적 한 브라우저")
 * 안드로이드 = 크롬(intent://…package=com.android.chrome), 아이폰 카톡 = 기본 브라우저(openExternal), 라인 = openExternalBrowser=1
 * 각 화면에 이미 카톡 넘기기 줄(openExternal)이 있으면 그 화면이 알아서 하므로 건너뜀 — 그 줄들도 같은 규칙(안드로이드는 크롬)으로 맞춰 둠
 * 넘기기 싫으면 주소에 ?stay=1, 한 화면(경로)당 한 번만 시도 */
(function () {
  var ua = navigator.userAgent || '';
  var KAKAO = /KAKAOTALK/i.test(ua);
  var LINE = /\bLine\//.test(ua);
  var ANDROID = /Android/i.test(ua);
  if (!(KAKAO || LINE || /NAVER\(inapp|FBAN|FBAV|Instagram|BAND\/|DaumApps|; wv\)/i.test(ua))) return;
  if (/[?&]stay=1\b/.test(location.search)) return;
  var own = [].some.call(document.scripts, function (s) {
    return /openExternal/.test(s.text) || /\/assets\/(site|config|kakao)\.js/.test(s.src);
  });
  if (own) return;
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

(function () {
  var me = document.currentScript;
  var TOOL = (me && me.getAttribute('data-tool')) || '0';
  var ROLE = (me && me.getAttribute('data-role')) || 'fc';
  if (ROLE === 'auto') { /* 한 화면을 설계사·고객이 같이 쓰는 도구: 페이지의 CUST 값이나 #c= 주소로 판단 */
    ROLE = (typeof window.CUST === 'boolean' ? window.CUST : /^#c=/.test(location.hash)) ? 'cust' : 'fc';
  }
  var CODE = 'moneyweekly'; /* 스영툴 첫 화면과 같은 GoatCounter 계정 */
  var MAX = 24;
  var NAMES = { '1': '보장 제안서', '2': '돈되는 정보', '3': '간병인보험 제안서', '4': '수수료 계산기', '5': '미팅 장소 추천', '6': '운전자보험 제안서', '7': '수술비 제안서', '8': '모임 코스 짜기', '9': '이달의 전략 제안', '10': '오늘의 운세' };
  var ROLE_KO = { fc: '설계사', cust: '고객' };

  function lang() { return ((document.documentElement.lang || 'ko').slice(0, 2).toLowerCase()) || 'ko'; }

  /* GoatCounter 가 아직 없으면 불러오기. 방문 기록은 경로만 */
  var hasGC = !!document.querySelector('script[data-goatcounter]');
  if (!hasGC) {
    window.goatcounter = window.goatcounter || {};
    window.goatcounter.path = function () { return location.host === 'cksejin-alt.github.io' ? location.pathname : location.host + location.pathname; };
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', 'https://' + CODE + '.goatcounter.com/count');
    document.head.appendChild(s);
  }

  function clean(t) {
    t = String(t || '').replace(/\s+/g, ' ').trim();
    if (!t) return '';
    if (/님(?![가-힣])/.test(t)) return ''; /* 고객 이름이 들어간 글자는 보내지 않음 */
    t = t.replace(/[0-9][0-9,.]*/g, '#').replace(/[\/↗→←↓↑›‹»«]/g, ' ').replace(/\s+/g, ' ').trim();
    return t.length > MAX ? t.slice(0, MAX) + '…' : t;
  }

  var last = '', lastAt = 0;
  function send(act, label) {
    act = clean(act).replace(/\s/g, '') || 'click';
    label = clean(label);
    if (!label) return;
    var path = 'sy' + TOOL + '/' + ROLE + '/' + lang() + '/' + act + '/' + label;
    var now = Date.now();
    if (path === last && now - lastAt < 1500) return; /* 연달아 두 번은 한 번으로 */
    last = path; lastAt = now;
    var title = '스영툴 ' + TOOL + ' ' + (NAMES[TOOL] || '') + ' · ' + (ROLE_KO[ROLE] || ROLE) + ' · ' + act + ' · ' + label;
    var tries = 0;
    (function go() {
      try {
        if (window.goatcounter && window.goatcounter.count) return window.goatcounter.count({ path: path, title: title, event: true });
      } catch (e) { return; /* 통계 실패는 화면 사용에 영향 없음 */ }
      if (++tries < 20) setTimeout(go, 300);
    })();
  }
  window.sytrack = send;

  /* 화면 열기: 어느 도구·화면·언어가 열렸는지 (방문 주소와 별개로 같은 모양으로 한 줄) */
  send('open', 'page');

  function actOf(el, label) {
    var named = el.closest('[data-track-act]');
    if (named) return named.getAttribute('data-track-act');
    if (/복사|copy|скопир|sao chép|复制/i.test(label)) return 'copy';
    if (/카톡|카카오|공유|보내기|share|kakao|分享|chia sẻ|поделит/i.test(label)) return 'share';
    if (el.tagName === 'A' && el.host && el.host !== location.host) return 'out';
    if (el.tagName === 'INPUT' || el.getAttribute('role') === 'tab' || el.hasAttribute('aria-pressed') || el.hasAttribute('aria-selected') || el.hasAttribute('data-val')) return 'pick';
    return 'click';
  }

  function labelOf(el) {
    var named = el.closest('[data-track]');
    if (named) return named.getAttribute('data-track');
    if (el.tagName === 'INPUT') {
      var lab = el.labels && el.labels[0];
      return lab ? lab.textContent : el.value;
    }
    var aria = el.getAttribute('aria-label');
    if (aria) return aria;
    /* 여러 줄짜리 카드 버튼은 첫 번째 제목 줄만 (번호·화살표만 있는 줄은 건너뜀) */
    var lines = String(el.innerText || el.textContent || '').split(/\n+/);
    for (var i = 0; i < lines.length; i++) {
      var c = clean(lines[i]);
      if (c && c.replace(/[#\s·.,:]/g, '').length >= 2) return lines[i];
    }
    return el.getAttribute('title') || el.value || '';
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest || t.closest('[data-no-track]')) return;
    var el = t.closest('button, a, [role="button"], [role="tab"], [data-track], input[type="radio"], input[type="checkbox"], summary, label');
    if (!el) return;
    if (el.tagName === 'LABEL' && el.control) return; /* label 은 연결된 input 쪽에서 기록 */
    var label = clean(labelOf(el));
    if (label) send(actOf(el, label), label);
  }, true);

  /* ── 이전 화면 · 처음으로 (아래 가운데 떠 있는 알약) ──
   * 설계사 화면(fc)이거나 스영툴에서 열고 들어온 탭에만 보인다. 고객이 카톡 링크로 받은 화면엔 안 보임.
   * 처음으로 = 스영툴 시작 화면, 이전 화면 = 브라우저 뒤로(첫 화면이면 스영툴로).
   * 도구가 자기 이동 막대(#navbar)를 이미 갖고 있으면 넣지 않음. 빼고 싶으면 <body data-sy-nav="off"> */
  var HUB = 'https://cksejin-alt.github.io/card-news/';
  (function nav() {
    try { if (window.top !== window) return; } catch (e) { return; }
    var b = document.body;
    if (!b || b.getAttribute('data-sy-nav') === 'off' || document.getElementById('navbar') || document.getElementById('syNav')) return;
    var fromHub = /^https:\/\/(cksejin-alt\.github\.io\/card-news|sytool\.bojang-plan\.workers\.dev)\/?(\?[^#]*)?(#.*)?$/.test(document.referrer || '') || /[?&]fc=1\b/.test(location.search);
    var flag = false;
    try { if (fromHub || ROLE === 'fc') sessionStorage.setItem('sytool.nav', '1'); flag = sessionStorage.getItem('sytool.nav') === '1'; } catch (e) {}
    if (!(ROLE === 'fc' || fromHub || flag)) return;

    var css = '#syNav{position:fixed;left:50%;bottom:calc(var(--sy-lift,0px) + 16px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9000;' +
      'display:flex;align-items:center;gap:2px;padding:5px;border-radius:999px;background:rgba(42,31,23,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
      'box-shadow:0 18px 36px -14px rgba(42,31,23,.7),0 0 0 1px rgba(255,255,255,.22),inset 0 1px 0 rgba(255,255,255,.1);font-family:inherit;animation:syNavIn .45s cubic-bezier(.16,1,.3,1) both;transform-origin:50% 100%}' +
      '#syNav button{display:inline-flex;align-items:center;gap:6px;border:0;margin:0;background:transparent;color:#FFF8EF;font-size:14px;font-weight:600;line-height:1.2;font-family:inherit;' +
      'padding:10px 16px;border-radius:999px;cursor:pointer;white-space:nowrap;transition:background .25s,transform .3s cubic-bezier(.16,1,.3,1)}' +
      '#syNav button svg{width:17px;height:17px;flex:none}#syNav button:hover{background:rgba(255,255,255,.12)}#syNav button:active{transform:scale(.96)}' +
      '#syNav .sep{width:1px;height:18px;background:rgba(255,255,255,.18)}' +
      '@keyframes syNavIn{from{opacity:0}to{opacity:1}}' +
      /* 겹칠 때: 양쪽 아래 구석 동그라미 둘로 나눔 */
      '#syNav.sy-split{left:0;right:0;transform:none;justify-content:space-between;padding:0 12px;background:none;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:none;border-radius:0;pointer-events:none}' +
      '#syNav.sy-split .sep,#syNav.sy-split .t{display:none}' +
      '#syNav.sy-split button{pointer-events:auto;width:48px;height:48px;padding:0;justify-content:center;background:rgba(42,31,23,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
      'box-shadow:0 14px 28px -12px rgba(42,31,23,.7),0 0 0 1px rgba(255,255,255,.22),inset 0 1px 0 rgba(255,255,255,.1)}' +
      '#syNav.sy-split button svg{width:20px;height:20px}#syNav.sy-split button:hover{background:rgba(62,47,36,.95)}' +
      'body.sy-hasnav{padding-bottom:calc(var(--sy-lift,0px) + 84px)!important}' +
      '@media print{#syNav{display:none!important}body.sy-hasnav{padding-bottom:0!important}}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    var T = {
      ko: ['이전 화면', '처음으로'], zh: ['上一页', '首页'], vi: ['Quay lại', 'Trang đầu'], ru: ['Назад', 'В начало']
    }[lang()] || ['이전 화면', '처음으로'];
    var svg = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
    var bar = document.createElement('div');
    bar.id = 'syNav'; bar.setAttribute('role', 'navigation'); bar.setAttribute('aria-label', '화면 이동'); bar.setAttribute('data-no-track', '');
    bar.innerHTML = '<button type="button" data-k="prev" aria-label="' + T[0] + '" title="' + T[0] + '">' + svg('<path d="M15 18l-6-6 6-6"/>') + '<span class="t">' + T[0] + '</span></button>' +
      '<span class="sep" aria-hidden="true"></span>' +
      '<button type="button" data-k="home" aria-label="' + T[1] + '" title="' + T[1] + '">' + svg('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>') + '<span class="t">' + T[1] + '</span></button>';
    b.appendChild(bar); b.classList.add('sy-hasnav');

    bar.addEventListener('click', function (e) {
      var k = e.target.closest && e.target.closest('button'); if (!k) return;
      if (k.getAttribute('data-k') === 'prev') {
        send('nav', 'prev');
        if (history.length > 1) { history.back(); return; }
      } else send('nav', 'home');
      location.href = HUB;
    });

    /* 도구 화면에 아래쪽 고정 막대(합계 띠 등)가 있으면 그 위로 올림.
     * 고정 요소 목록은 가끔만 새로 찾고(scan), 스크롤할 때는 그 목록의 위치만 다시 잰다(measure) */
    var cands = [], lastScan = 0, up = 0, queued = false;
    function scan() {
      cands = []; lastScan = Date.now();
      var all = b.getElementsByTagName('*');
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el !== bar && !bar.contains(el) && getComputedStyle(el).position === 'fixed') cands.push(el);
      }
    }
    /* 보이는 고정 요소 중 화면 높이 40% 미만인 것(막대·버튼)만 대상 */
    function shown() {
      var h = window.innerHeight, out = [];
      for (var i = 0; i < cands.length; i++) {
        var el = cands[i], cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.1) continue;
        var r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.height < h * 0.4 && r.bottom > 0 && r.top < h) out.push(r);
      }
      return out;
    }
    /* 창(모달)처럼 큰 고정 화면 안의 버튼·입력칸이 이동 단추 자리 밑에 있는지 몇 군데 찍어 봄 */
    var ACT = 'button,a[href],input,select,textarea,label,[role=button],[onclick]';
    function inFixed(el) {
      for (var p = el; p && p !== b; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') return true;
      return false;
    }
    function under(a) {
      var out = [], xs = [a.left + 6, (a.left + a.right) / 2, a.right - 6], ys = [a.top + 6, a.bottom - 6];
      for (var i = 0; i < xs.length; i++) for (var j = 0; j < ys.length; j++) {
        var es = document.elementsFromPoint ? document.elementsFromPoint(xs[i], ys[j]) : [], el = null;
        for (var k = 0; k < es.length; k++) if (!bar.contains(es[k])) { el = es[k]; break; }
        var act = el && el.closest && el.closest(ACT);
        if (act && inFixed(act)) out.push(act.getBoundingClientRect());
      }
      return out;
    }
    function hit(a, r) { return a.left < r.right + 4 && a.right > r.left - 4 && a.top < r.bottom + 4 && a.bottom > r.top - 4; }
    function setUp(v) { up = Math.max(0, Math.round(v)); document.documentElement.style.setProperty('--sy-lift', up + 'px'); place(); }
    function measure() {
      /* 보이는 영역 기준(A4 폭처럼 페이지가 화면보다 넓어도 맞게) */
      var vv = window.visualViewport, sc = vv ? vv.scale : 1;
      var h = vv ? vv.offsetTop + vv.height : window.innerHeight, w = vv ? vv.width : window.innerWidth, rs = shown(), n = 0, i;
      /* 1) 화면 폭 대부분을 덮는 아래 막대 → 알약을 그 위로 */
      for (i = 0; i < rs.length; i++) if (rs[i].bottom >= h - 4 && rs[i].width >= w * 0.6) n = Math.max(n, h - rs[i].top);
      bar.classList.remove('sy-split'); setUp(n * sc);
      /* 2) 그래도 알약 자리에 다른 막대·버튼이 걸리면 → 양쪽 구석 동그라미로 */
      var br = bar.getBoundingClientRect(), clash = false;
      for (i = 0; i < rs.length && !clash; i++) if (hit(br, rs[i])) clash = true;
      if (!clash && under(br).length) clash = true;
      if (!clash) return;
      bar.classList.add('sy-split'); setUp(0);
      /* 구석에도 막대가 걸리면 걸린 막대 위로 한 칸씩 올림(막대가 겹겹이 있을 수 있어 몇 번 반복) */
      var bs = bar.querySelectorAll('button');
      for (var t = 0; t < 5; t++) {
        var m = 0;
        for (var j = 0; j < bs.length; j++) {
          var c = bs[j].getBoundingClientRect(), us = under(c);
          for (i = 0; i < rs.length; i++) if (hit(c, rs[i])) m = Math.max(m, h - rs[i].top - 8);
          for (i = 0; i < us.length; i++) m = Math.max(m, h - us[i].top - 8);
        }
        if (m * sc <= up) break;
        setUp(m * sc);
      }
    }
    /* 화면이 확대·축소돼 있거나(보장 제안서처럼 A4 폭 페이지) 보이는 영역이 페이지 틀보다 작으면,
     * 보이는 영역의 아래에 같은 크기로 붙인다 */
    function place() {
      var vv = window.visualViewport, S = bar.style;
      var off = vv && (Math.abs(vv.width - window.innerWidth) > 2 || Math.abs(vv.height - window.innerHeight) > 2 || vv.offsetLeft > 1 || vv.offsetTop > 1);
      if (!off) { S.left = S.right = S.top = S.bottom = S.width = S.transform = S.transformOrigin = ''; return; }
      var k = 1 / vv.scale;
      S.top = (vv.offsetTop + vv.height - (16 + up) * k) + 'px'; S.bottom = 'auto';
      if (bar.classList.contains('sy-split')) {
        S.left = vv.offsetLeft + 'px'; S.right = 'auto'; S.width = (vv.width * vv.scale) + 'px';
        S.transformOrigin = '0 0'; S.transform = 'scale(' + k + ') translateY(-100%)';
      } else {
        S.left = (vv.offsetLeft + vv.width / 2) + 'px'; S.right = S.width = '';
        S.transformOrigin = ''; S.transform = 'translate(-50%,-100%) scale(' + k + ')';
      }
    }
    function tick() {
      if (queued) return; queued = true;
      requestAnimationFrame(function () { queued = false; if (Date.now() - lastScan > 2000) scan(); measure(); });
    }
    scan(); measure();
    setTimeout(function () { scan(); measure(); }, 1200);
    window.addEventListener('resize', function () { scan(); measure(); });
    window.addEventListener('scroll', tick, { passive: true });
    /* 스크롤 뒤 미끄러져 올라오는 막대는 움직임이 끝난 뒤에 다시 잼 */
    document.addEventListener('transitionend', tick, true);
    /* 스크롤과 상관없이 움직이는 막대(애니메이션 등)도 따라가도록 0.6초마다 가볍게 다시 잼 */
    setInterval(function () { if (document.hidden) return; queued = false; if (Date.now() - lastScan > 2000) scan(); measure(); }, 600);
    if (window.visualViewport) { visualViewport.addEventListener('resize', tick); visualViewport.addEventListener('scroll', tick); }
  })();
})();

/* 이관고객 라운지 연결 (2026-12-09 사용자 "보장제안서·돈되는 정보·우체통 활용 시 점수"): 라운지에서 ?tcl= 을 붙여 연 화면에서만 lounge/link.js 를 불러
 * 공유·복사로 보낸 것을 라운지 경험치로 넘김. 고객이 받은 보장 제안서(plan-tool/?s=)·돈되는 정보(?tco=) 링크가 열리면 '열람'을 알림
 * (사용자 "보장제안서랑 돈되는 정보만 고객이 링크를 열었을 때로"). 그 밖의 화면에서는 아무것도 안 함 */
(function () {
  try {
    var q = location.search;
    var mine = /[?&](tcl|tco)=/.test(q) || (/\/plan-tool\//.test(location.pathname) && /[?&]s=/.test(q));
    if (!mine && !sessionStorage.getItem('tc.link')) return;
    var s = document.createElement('script');
    // 2026-12-14: 라운지 폴더가 로그인 잠금이 돼서 고객 휴대폰에서도 열리는 track 폴더로 옮김
    s.src = (/github\.io$/.test(location.hostname) ? 'https://cksejin-alt.github.io/card-news' : location.origin) + '/track/lounge-link.js?v=5';
    document.head.appendChild(s);
  } catch (e) { /* 저장소 막힘 */ }
})();

/* 오늘의 터치 퀘스트 연결 (2026-12-10 사용자 "우체통·돈되는 정보·운세에서 실제로 만들어서 발송하면 카운팅", "보장제안서는 고객에게 발송까지"):
 * 이 기기에 퀘스트 로그인(tq_token)이 있고 네 도구 화면일 때만 touch-quest/sent.js 를 불러 '보낸 것'을 +1 로 기록. 그 밖에는 아무것도 안 함 */
(function () {
  try {
    if (!/\/(plan-tool|message-studio|money-weekly|unse)\//.test(location.pathname)) return;
    // 로그인이 없어도 퀘스트에서 들어왔으면(?tq=1) 불러서 '🎯 퀘스트로' 버튼은 보이게 (사용자 "다시 퀘스트로 돌아가는 버튼이 안보여요")
    var fromQuest = /[?&]tq=1\b/.test(location.search) || sessionStorage.getItem('tq.from') === '1';
    if (!localStorage.getItem('tq_token') && !fromQuest) return;
    var s = document.createElement('script');
    s.src = (/github\.io$/.test(location.hostname) ? 'https://cksejin-alt.github.io/card-news' : location.origin) + '/touch-quest/sent.js?v=4';
    document.head.appendChild(s);
  } catch (e) { /* 저장소 막힘 */ }
})();
