/* 간병인보험 제안서 — 링크 값(컨설턴트·고객·나이·보험료)으로 내용 바꾸기
 * 링크 형식: ?c=컨설턴트&to=고객&age=나이&a=지원일당보험료&a20=20년뒤예상보험료&b=사용일당보험료
 * a만 있으면 지원일당 모드, b만 있으면 사용일당 모드, 둘 다 있으면 비교(지원일당 추천) 모드
 */
// 카카오톡 안의 인터넷 창으로 열리면 휴대폰 기본 브라우저(크롬·사파리)로 연다.
// "카카오톡 안에서 보기"를 고른 경우(inapp=1)에는 그대로 둔다.
(() => {
  try {
    if (!/KAKAOTALK/i.test(navigator.userAgent || '')) return;
    if (new URLSearchParams(location.search).get('inapp') === '1') return;
    location.href = (function(u){var m=/Android/i.test(navigator.userAgent)&&u.match(/^(https?):\/\/([^#]*)$/);return m?'intent://'+m[2]+'#Intent;scheme='+m[1]+';package=com.android.chrome;end':'kakaotalk://web/openExternal?url='+encodeURIComponent(u)})(location.href);
  } catch (e) { /* 열지 못해도 카톡 안에서 그대로 보여준다 */ }
})();

(() => {
  'use strict';

  const LEGACY = { a: 74508, aLater: 150000, b: 101350 }; // 첫 제안서(박재철 고객님) 값
  const DEFAULT_YEARS = 20; // 기간을 안 넣은 링크(첫 제안서)는 지원일당 20년 갱신, 사용일당 20년납 100세만기
  const won = (n) => Math.round(n).toLocaleString('ko-KR');
  const clean = (s, max) => (s || '').replace(/[<>"'&]/g, '').trim().slice(0, max);
  const money = (s) => {
    const n = Number(String(s || '').replace(/[^\d]/g, ''));
    return Number.isFinite(n) && n > 0 && n < 100000000 ? n : 0;
  };
  // 언어별 표현 (i18n.js). 없으면 한국어
  const I = window.CARE_I18N || {
    name: (n) => (/님$/.test(n) ? n : `${n} 고객님`), noName: '고객님', years: (n) => `${n}년`, age: (n) => `${n}세`, nth: (n) => `${n}년째`,
    months: (n) => `${n}개월`, money: (n) => (n % 10000 === 0 ? `${n / 10000}만원` : `${won(n)}원`),
    bTerm: (t, p, m) => (t === 'r' ? `${p}년 갱신형` : `${p}년납 ${m}세만기`), plan: { aOnly: '지원일당', bOnly: '사용일당' }, title: '간병인보험 제안서',
  };

  function pathMode() {
    const p = location.pathname;
    if (/\/a\/(index\.html)?$/.test(p)) return 'a';
    if (/\/b\/(index\.html)?$/.test(p)) return 'b';
    return 'both';
  }

  function readConfig() {
    const q = new URLSearchParams(location.search);
    let a = money(q.get('a'));
    let b = money(q.get('b'));
    let aLater = money(q.get('a20'));
    if (!a && !b) {
      const pm = pathMode();
      if (pm !== 'b') { a = LEGACY.a; aLater = LEGACY.aLater; }
      if (pm !== 'a') b = LEGACY.b;
    }
    const ageNum = Number(q.get('age'));
    const age = Number.isInteger(ageNum) && ageNum > 0 && ageNum < 120 ? ageNum : 0;
    const rawName = clean(q.get('to'), 24);
    // 기간: 지원일당 갱신 주기(ar), 사용일당 형태(bt: r=갱신형, m=세만기) · 기간(bp) · 만기 나이(bm)
    const years = (s, def, min, max) => {
      const n = Number(s);
      return Number.isInteger(n) && n >= min && n <= max ? n : def;
    };
    const bType = q.get('bt') === 'r' ? 'r' : 'm';
    return {
      consultant: clean(q.get('c'), 24),
      name: rawName ? I.name(rawName) : I.noName,
      hasName: Boolean(rawName),
      age,
      a, b, aLater: a ? aLater : 0,
      aRenew: years(q.get('ar'), DEFAULT_YEARS, 1, 100),
      bType,
      bYears: years(q.get('bp'), DEFAULT_YEARS, 1, 100),
      bMature: years(q.get('bm'), 100, 50, 120),
      mode: a && b ? 'both' : (a ? 'a' : 'b'),
    };
  }

  function values(cfg) {
    const aMonths = cfg.aRenew * 12;
    const bMonths = cfg.bYears * 12;
    const cmpYears = Math.min(cfg.aRenew, cfg.bYears);
    const bTerm = I.bTerm(cfg.bType, cfg.bYears, cfg.bMature);
    const v = {
      consultant: cfg.consultant,
      name: cfg.name,
      age: cfg.age ? I.age(cfg.age) : '',
      aAge: cfg.age ? I.age(cfg.age + cfg.aRenew) : '',
      a: won(cfg.a), b: won(cfg.b),
      aTotal: won(cfg.a * aMonths), bTotal: won(cfg.b * bMonths),
      aLater: cfg.aLater ? I.money(cfg.aLater) : '',
      aR: I.years(cfg.aRenew), aNext: I.nth(cfg.aRenew + 1), aMonths: I.months(aMonths),
      bP: I.years(cfg.bYears), bNext: I.nth(cfg.bYears + 1), bMonths: I.months(bMonths), bM: I.age(cfg.bMature),
      bTerm, cmpY: I.years(cmpYears),
    };
    const diff = cfg.b - cfg.a;
    v.diff = won(diff);
    v.diffP = won(diff * cmpYears * 12);
    return { text: v, counts: { a: cfg.a, b: cfg.b, aTotal: cfg.a * aMonths, bTotal: cfg.b * bMonths, diff } };
  }

  function apply(cfg) {
    const root = document.documentElement;
    root.dataset.mode = cfg.mode;
    root.classList.toggle('no-alater', !cfg.aLater);
    root.classList.toggle('a-not-cheaper', !(cfg.a && cfg.b && cfg.a < cfg.b));
    root.classList.toggle('no-consultant', !cfg.consultant);
    root.classList.toggle('no-age', !cfg.age);
    root.classList.toggle('b-renew', cfg.bType === 'r');

    const { text, counts } = values(cfg);
    document.querySelectorAll('[data-v]').forEach((el) => { el.textContent = text[el.dataset.v] ?? ''; });
    document.querySelectorAll('[data-count-key]').forEach((el) => {
      const n = counts[el.dataset.countKey] || 0;
      el.dataset.count = String(n);
      el.textContent = won(n);
    });
    document.querySelectorAll('.js-name').forEach((el) => { el.textContent = cfg.name; });

    // 1안·2안 표시는 비교 모드에서만, 한 가지만 볼 때는 상품 이름으로
    if (cfg.mode !== 'both') {
      document.querySelectorAll('.qa__tag.tag-a').forEach((el) => { el.textContent = I.plan.aOnly; });
      document.querySelectorAll('.qa__tag.tag-b').forEach((el) => { el.textContent = I.plan.bOnly; });
    }

    // 지원일당 갱신 막대: 지금 보험료 / 20년 뒤 예상
    const renew = document.querySelector('.renew__fill');
    if (renew && cfg.aLater) renew.dataset.grow = Math.min(1, cfg.a / cfg.aLater).toFixed(3);

    buildMarquee(cfg.mode, text);
    buildCopyTexts(cfg);

    const who = cfg.hasName ? cfg.name : '';
    document.title = `${who ? `${who} · ` : ''}${I.title}`;
    window.CARE_CFG = cfg;
  }

  const MARQUEE = {
    a: (t) => ['상해 · 질병 모두', '일반병원 · 요양병원', '1~180일 · 181일 이상', '본인부담금 없음', '간병인 직접 지원', '오른 간병비도 회사가 부담', `${t.aR} 갱신형`],
    b: (t) => ['일반병원 하루 15만원', '요양병원 하루 5만원', '20년 뒤 일당 2배', t.bTerm, '원하는 간병인 직접 선택'],
    both: (t) => ['상해 · 질병 모두', '일반병원 · 요양병원', '1~180일 · 181일 이상', '본인부담금 없음', '20년 뒤 체증 2배', t.bTerm],
  };
  function buildMarquee(mode, text) {
    const track = document.querySelector('.marquee__track');
    if (!track) return;
    const items = (I.marquee || MARQUEE)[mode](text);
    track.textContent = '';
    for (let round = 0; round < 2; round += 1) {
      items.forEach((label) => {
        const s = document.createElement('span');
        s.textContent = label;
        const i = document.createElement('i');
        i.textContent = '✦';
        track.append(s, i);
      });
    }
  }

  function buildCopyTexts(cfg) {
    const C = I.copy || {
      aBoth: '1안(간병인 지원일당) 조금 더 자세히 알고 싶어요.', aOnly: '간병인 지원일당 조금 더 자세히 알고 싶어요.',
      bBoth: '2안(간병인 사용일당 체증형) 조금 더 자세히 알고 싶어요.', bOnly: '간병인 사용일당 조금 더 자세히 알고 싶어요.',
      both: '간병인보험 1안, 2안 비교해서 설명 부탁드려요.',
    };
    const to = cfg.consultant ? (I.copyTo ? I.copyTo(cfg.consultant) : `${cfg.consultant} 컨설턴트님, `) : '';
    const both = cfg.mode === 'both';
    const msgs = { a: both ? C.aBoth : C.aOnly, b: both ? C.bBoth : C.bOnly, both: C.both };
    document.querySelectorAll('[data-copy-key]').forEach((btn) => {
      btn.dataset.copy = to + msgs[btn.dataset.copyKey];
    });
  }

  apply(readConfig());
})();
