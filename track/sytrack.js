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
})();
