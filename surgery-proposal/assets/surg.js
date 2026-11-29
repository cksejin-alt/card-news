/* 수술비 보장 안내서
 * 링크 형식: ?c=컨설턴트&to=고객&age=나이&s=수술비월보험료&p=컨설턴트전화
 *           &m=가입금액(만원, 아래 KEYS 순서로 '.' 연결)&n=담보수&pn=상품명&pt=납기·만기&pd=설계일&pf=1(PDF 함께 보냄)
 * 값이 없으면 첫 설계안((무) 메리츠 The건강한 5.10.5 보장보험2610, 2026-11-29 설계)을 보여준다. */
window.SURG_KEYS = ['dB', 'sB', 'dU', 'sU', 'dJ1', 'dJ2', 'dJ3', 'dJ4', 'dJ5', 'sJ1', 'sJ2', 'sJ3', 'sJ4', 'sJ5',
  'cHeart', 'cBrain', 'c31', 'c62', 'c29', 'cCat', 'cArth', 'cNose', 'cPiles', 'cBreast', 'cTonsil'];
window.SURG_DEFAULT = [20, 50, 100, 50, 20, 30, 100, 500, 1000, 20, 30, 100, 1000, 2000,
  100, 100, 500, 200, 20, 30, 30, 30, 20, 50, 50];
// 만원 단위 금액 글자: 20 → "20만원", 10000 → "1억원", short면 "20만"
window.SURG_MAN = (n, short) => {
  if (n >= 10000 && n % 10000 === 0) return `${n / 10000}억${short ? '' : '원'}`;
  return `${Math.round(n).toLocaleString('ko-KR')}만${short ? '' : '원'}`;
};
(() => {
  'use strict';
  const SAMPLE_S = 45808;
  const won = (n) => Math.round(n).toLocaleString('ko-KR');
  const MAN = window.SURG_MAN;
  const clean = (s, max) => (s || '').replace(/[<>"'&]/g, '').trim().slice(0, max);
  const money = (s) => { const n = Number(String(s || '').replace(/[^\d]/g, '')); return Number.isFinite(n) && n > 0 && n < 10000000 ? n : 0; };
  const q = new URLSearchParams(location.search);
  const name = clean(q.get('to'), 24);
  const ageNum = Number(q.get('age'));
  const phone = String(q.get('p') || '').replace(/[^\d]/g, '').slice(0, 12);
  const cfg = {
    consultant: clean(q.get('c'), 12),
    name: name ? `${name} 님` : '고객님',
    hasName: Boolean(name),
    age: Number.isInteger(ageNum) && ageNum > 0 && ageNum < 120 ? ageNum : 0,
    s: money(q.get('s')) || SAMPLE_S,
    phone: phone.length >= 9 ? phone : '',
  };
  // 가입금액: 링크의 m 값이 올바르면 그 금액, 아니면 첫 설계안
  const raw = String(q.get('m') || '').split('.');
  const okM = raw.length === window.SURG_KEYS.length && raw.every((x) => /^\d{1,6}$/.test(x));
  const vals = okM ? raw.map(Number) : window.SURG_DEFAULT;
  const A = {};
  window.SURG_KEYS.forEach((k, i) => { A[k] = vals[i]; });
  window.SURG_AMT = A;
  const custom = okM;
  const cnt = Number(q.get('n'));
  cfg.product = custom ? clean(q.get('pn'), 140) : '';
  const product = cfg.product || '(무) 메리츠 The건강한 5.10.5 보장보험2610 (해약환급금미지급형(납입후50%))(납입면제 2형)(건강고지형(10년))';
  const root = document.documentElement;
  root.classList.toggle('no-consultant', !cfg.consultant);
  root.classList.toggle('no-age', !cfg.age);
  root.classList.toggle('has-phone', Boolean(cfg.phone));
  root.classList.toggle('has-pf', q.get('pf') === '1');
  root.classList.toggle('is-nrf', product.includes('해약환급금미지급형'));
  const text = {
    consultant: cfg.consultant, age: cfg.age ? `${cfg.age}세` : '', day: won(cfg.s / 30),
    cnt: String(custom && cnt > 0 && cnt < 100 ? cnt : (custom ? vals.filter(Boolean).length : 25)),
    product,
    term: (custom && clean(q.get('pt'), 30)) || '20년납 100세만기',
    pdate: (custom && clean(q.get('pd'), 20)) || '2026년 11월 29일',
  };
  document.querySelectorAll('[data-v]').forEach((el) => { el.textContent = text[el.dataset.v] ?? ''; });

  // 금액 글자 바꾸기. 0(가입 안 함)이면 그 칩·배지를 숨긴다
  document.querySelectorAll('[data-amt]').forEach((el) => {
    const n = A[el.dataset.amt] || 0;
    el.textContent = n ? MAN(n, el.hasAttribute('data-short')) : (el.hasAttribute('data-short') ? '없음' : '가입 안 함');
    if (!n) { const box = el.closest('.chips > span, .fbadge, .d131__card'); if (box) box.classList.add('is-zero'); }
  });
  document.querySelectorAll('[data-range]').forEach((el) => {
    const p = el.dataset.range;
    const xs = [1, 2, 3, 4, 5].map((j) => A[`${p}${j}`]).filter(Boolean);
    el.textContent = xs.length ? (Math.min(...xs) === Math.max(...xs) ? MAN(xs[0]) : `${MAN(Math.min(...xs), true)}~${MAN(Math.max(...xs))}`) : '가입 안 함';
  });
  const heart = document.getElementById('heartAmt');
  if (heart) heart.textContent = A.cHeart === A.cBrain ? `각 ${MAN(A.cHeart)}` : `${MAN(A.cHeart, true)} · ${MAN(A.cBrain)}`;
  const SMALL = [['유방의장애', 'cBreast'], ['편도염', 'cTonsil'], ['백내장', 'cCat'], ['관절염·생식기질환', 'cArth'], ['후각특정질환', 'cNose'], ['특정다빈도29대', 'c29'], ['치핵', 'cPiles']]
    .filter(([, k]) => A[k]);
  const sl = document.getElementById('smallList');
  if (sl) sl.textContent = SMALL.map(([nm, k]) => `${nm} ${MAN(A[k], true)}`).join(' · ');
  const sa = document.getElementById('smallAmt');
  if (sa && SMALL.length) {
    const xs = SMALL.map(([, k]) => A[k]);
    sa.textContent = Math.min(...xs) === Math.max(...xs) ? MAN(xs[0]) : `${MAN(Math.min(...xs), true)}~${MAN(Math.max(...xs))}`;
  }
  document.querySelectorAll('[data-hide0]').forEach((el) => {
    if (el.dataset.hide0.split(',').every((k) => !A[k])) el.classList.add('is-zero');
  });
  document.querySelectorAll('[data-count-key="s"]').forEach((el) => { el.dataset.count = String(cfg.s); el.textContent = won(cfg.s); });
  document.querySelectorAll('.js-name').forEach((el) => { el.textContent = cfg.name; });
  const call = document.getElementById('callBtn');
  if (call && cfg.phone) call.href = `tel:${cfg.phone}`;
  document.title = `${cfg.hasName ? `${cfg.name} · ` : ''}수술비 보장 안내서`;
  window.SURG_CFG = cfg;
})();

/* 수술별 계산 — 금액 단위: 만원 */
(() => {
  'use strict';
  const A = window.SURG_AMT;
  const PAY = {
    d: { label: '질병', base: A.dB, upper: A.dU, jong: [A.dJ1, A.dJ2, A.dJ3, A.dJ4, A.dJ5] },
    s: { label: '상해', base: A.sB, upper: A.sU, jong: [A.sJ1, A.sJ2, A.sJ3, A.sJ4, A.sJ5] },
  };
  const D62 = (what) => [`다빈도62대 · ${what}`, 'c62'];
  const CASES = [
    { id: 'back', icon: '🦴', name: '허리 디스크', methods: [
      { label: '절개 수술', sub: '척추·추간판을 열고 하는 수술', jong: 3, d131: D62('추간판장애') },
      { label: '내시경·경피적 수술', sub: '작게 뚫고 내시경·카테터로', jong: 2, d131: D62('추간판장애') },
      { label: '신경성형술 (PEN)', sub: '카테터로 약물을 넣는 시술', jong: 2, base: false, d131: null,
        note: '척추 경피적 수술(2종)로 인정될 때 기준이에요. 기본 수술비와 131대는 약관상 수술 인정 여부에 따라 달라서 계산에서 뺐어요. 실손은 입원으로 인정되지 않으면 통원 한도로만 나올 수 있어요.' },
    ] },
    { id: 'knee', icon: '🦵', name: '무릎', cause: true, methods: [
      { label: '관절경 수술', sub: '연골·인대를 관절경으로', jong: 2, d131: null, note: '진단 질병코드가 131대에 해당하면 더 나올 수 있어요.' },
      { label: '인공관절 수술', sub: '퇴행성 관절염으로 관절을 바꾸는 수술', jong: 2, d131: ['관절염·생식기질환', 'cArth'] },
    ] },
    { id: 'shoulder', icon: '💪', name: '어깨', cause: true, methods: [
      { label: '관절경 수술', sub: '회전근개 등을 관절경으로', jong: 2, d131: null, note: '같은 어깨 수술도 관절경(2종)이 절개해서 힘줄을 꿰매는 수술(1종)보다 종이 높아요.' },
      { label: '절개해서 힘줄 봉합', sub: '근육·힘줄 절개 수술', jong: 1, d131: null },
    ] },
    { id: 'colon', icon: '🔍', name: '대장용종', methods: [
      { label: '내시경으로 용종 떼기', sub: '대장내시경 중 절제', jong: 1, d131: D62('소화기 양성종양'),
        note: '조직검사 결과 양성종양으로 진단될 때 131대가 붙어요. 질병코드가 다르면 131대는 빠질 수 있어요.' },
    ] },
    { id: 'uterus', icon: '🌸', name: '자궁근종', methods: [
      { label: '복강경·개복 수술', sub: '배에 구멍을 내거나 열고', jong: 2, d131: D62('여성생식기 양성종양') },
      { label: '자궁경 수술', sub: '질을 통해 하는 수술', jong: 1, d131: D62('여성생식기 양성종양') },
    ], note: '하이푸(HIFU) 같은 시술은 약관상 수술로 인정되는지 따로 확인이 필요해요.' },
    { id: 'cataract', icon: '👁️', name: '백내장', methods: [
      { label: '백내장 수술 (한쪽 눈)', sub: '수정체 수술', jong: 1, d131: ['백내장', 'cCat'],
        note: '다른 날 다른 쪽 눈을 수술하면 1~5종 수술비는 수술마다 나와요.' },
    ] },
    { id: 'vein', icon: '🦶', name: '하지정맥류', methods: [
      { label: '하지정맥류 근본수술', sub: '정맥을 막거나 떼어내는 수술', jong: 1, d131: null,
        note: '카테터 시술은 실손에서 입원 인정이 어려워졌어요. 수술비 담보는 입원과 상관없이 정해진 금액이에요(근본수술 인정 여부는 수술기록으로 확인).' },
    ] },
    { id: 'thyroid', icon: '🦋', name: '갑상선암', methods: [
      { label: '절개해서 떼어내기', sub: '관혈적 암 근치수술', jong: 5, d131: null },
      { label: '내시경·고주파 수술', sub: '작은 구멍·고주파로', jong: 3, d131: null },
    ], note: '암 진단비·암 치료비는 빼고 수술비 담보만 계산했어요.' },
    { id: 'heart', icon: '❤️', name: '심장 스텐트', methods: [
      { label: '협심증 스텐트 시술', sub: '심장 혈관 카테터 시술', jong: 3, d131: ['심장질환 · 협심증', 'cHeart'] },
    ] },
    { id: 'piles', icon: '💊', name: '치질', methods: [
      { label: '치핵 근본수술', sub: '치핵을 절제하는 수술', jong: 1, base: false, d131: ['치핵', 'cPiles'],
        note: '질병수술비는 항문질환(치핵)을 보상하지 않는 약관이 있어 계산에서 뺐어요. 대신 1~5종과 131대(치핵)로 나와요.' },
    ] },
    { id: 'fracture', icon: '🩹', name: '골절 (다쳐서)', fixedCause: 's', methods: [
      { label: '팔다리 뼈 수술', sub: '핀·판으로 고정하는 절개 수술', jong: 2, d131: null },
      { label: '손가락·발가락 뼈 수술', sub: '절개해서 고정', jong: 1, d131: null },
    ], note: '골절진단비 등 다른 담보는 빼고 수술비만 계산했어요.' },
  ];

  const $ = (id) => document.getElementById(id);
  const won = (n) => Math.round(n).toLocaleString('ko-KR');
  const st = { c: 0, m: 0, cause: 'd', hosp: 0, year: 1 };
  window.SURG_PICK = () => { const c = CASES[st.c]; return `${c.name}(${c.methods[st.m].label})`; };

  function setOn(selector, test) { document.querySelectorAll(selector).forEach((b) => b.classList.toggle('is-on', test(b))); }

  function buildCases() {
    const box = $('cases');
    CASES.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'case'; b.setAttribute('role', 'tab');
      b.innerHTML = `<span aria-hidden="true">${c.icon}</span>`;
      b.append(c.name);
      b.addEventListener('click', () => { st.c = i; st.m = 0; st.cause = c.fixedCause || 'd'; buildMethods(); render(); });
      box.appendChild(b);
    });
  }

  function buildMethods() {
    const c = CASES[st.c];
    const box = $('methods');
    box.textContent = '';
    c.methods.forEach((m, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.append(m.label);
      const small = document.createElement('small'); small.textContent = m.sub; b.appendChild(small);
      b.addEventListener('click', () => { st.m = i; render(); });
      box.appendChild(b);
    });
    $('causeWrap').hidden = !c.cause;
  }

  function row(tag, tagCls, label, amt, off) {
    const li = document.createElement('li');
    if (off) li.className = 'is-off';
    const left = document.createElement('span');
    const t = document.createElement('i'); t.className = `tag ${tagCls}`; t.style.fontStyle = 'normal'; t.textContent = tag;
    left.append(t, label);
    const right = document.createElement('b'); right.className = 'num';
    right.textContent = typeof amt === 'number' ? `${won(amt)}만원` : amt;
    li.append(left, right);
    return li;
  }

  let shown = -1;
  function render() {
    const c = CASES[st.c];
    const m = c.methods[st.m];
    const P = PAY[st.cause];
    const useBase = m.base !== false;
    const d131 = st.cause === 'd' ? m.d131 : null;
    const half = st.year === 0;
    const parts = [];
    const rows = $('outRows');
    rows.textContent = '';

    if (!useBase) rows.appendChild(row('1', '', '기본 수술비', '계산 제외', true));
    else if (P.base) { parts.push(P.base); rows.appendChild(row('1', '', `기본 수술비 (${P.label})`, P.base)); }
    else rows.appendChild(row('1', '', `기본 수술비 (${P.label})`, '가입 안 함', true));

    const j = P.jong[m.jong - 1];
    if (j) { parts.push(j); rows.appendChild(row('2', 'tag--2', `${m.jong}종 수술비 (${P.label})`, j)); }
    else rows.appendChild(row('2', 'tag--2', `${m.jong}종 수술비 (${P.label})`, '가입 안 함', true));

    const full131 = d131 ? (A[d131[1]] || 0) : 0;
    if (d131 && full131) {
      const amt = half ? full131 / 2 : full131;
      parts.push(amt);
      rows.appendChild(row('3', 'tag--3', `131대 · ${d131[0]}${half ? ' (50%)' : ''}`, amt));
    } else if (d131) {
      rows.appendChild(row('3', 'tag--3', `131대 · ${d131[0]}`, '가입 안 함', true));
    } else {
      rows.appendChild(row('3', 'tag--3', '131대 질병수술비', st.cause === 's' ? '상해는 해당 없음' : '해당 없음', true));
    }

    if (st.hosp) {
      const up = useBase ? P.upper : 0;
      if (up) { parts.push(up); rows.appendChild(row('+', 'tag--h', `상급종합병원 ${P.label}수술비`, up)); }
      else rows.appendChild(row('+', 'tag--h', '상급종합병원 수술비', useBase ? '가입 안 함' : '계산 제외', true));
    }

    const total = parts.reduce((a, b) => a + b, 0);
    $('outLabel').textContent = `${c.name} · ${m.label}${c.cause ? ` · ${P.label}` : ''}`;
    const numEl = $('outNum');
    numEl.textContent = won(total);
    if (shown !== total) { const p = numEl.parentElement; p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); shown = total; }
    // 상해(다쳐서) 수술이면 131대 질병 안내는 빼고 보여준다
    const notes = [m.note, c.note, half && full131 ? '가입 1년 안에 수술하면 131대는 가입금액의 50%예요.' : '']
      .filter((n) => n && !(st.cause === 's' && n.includes('131대')));
    $('outNote').textContent = notes.join(' ');

    $('yearWrap').hidden = !full131;
    setOn('#cases .case', (b) => [...b.parentElement.children].indexOf(b) === st.c);
    setOn('#methods button', (b) => [...b.parentElement.children].indexOf(b) === st.m);
    setOn('[data-cause]', (b) => b.dataset.cause === st.cause);
    setOn('[data-hosp]', (b) => Number(b.dataset.hosp) === st.hosp);
    setOn('[data-year]', (b) => Number(b.dataset.year) === st.year);
  }

  document.querySelectorAll('[data-cause]').forEach((b) => b.addEventListener('click', () => { st.cause = b.dataset.cause; render(); }));
  document.querySelectorAll('[data-hosp]').forEach((b) => b.addEventListener('click', () => { st.hosp = Number(b.dataset.hosp); render(); }));
  document.querySelectorAll('[data-year]').forEach((b) => b.addEventListener('click', () => { st.year = Number(b.dataset.year); render(); }));
  buildCases(); buildMethods(); render();
})();

/* 화면 효과 · 문의 */
(() => {
  'use strict';
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);
  const won = (n) => Math.round(n).toLocaleString('ko-KR');
  const cfg = window.SURG_CFG || {};

  // 카톡 안에서 바깥 브라우저로 못 넘어갔을 때 직접 누르는 버튼
  const kb = $('kbarBtn');
  if (kb) kb.href = `kakaotalk://web/openExternal?url=${encodeURIComponent(location.href)}`;

  function countUp(el) {
    const target = Number(el.dataset.count);
    if (!target || REDUCED) { el.textContent = won(target); return; }
    const dur = 1400; const start = performance.now();
    const tick = (now) => { const t = Math.min(1, (now - start) / dur); el.textContent = won(target * (1 - Math.pow(1 - t, 4))); if (t < 1) requestAnimationFrame(tick); };
    el.textContent = '0'; requestAnimationFrame(tick);
    setTimeout(() => { el.textContent = won(target); }, dur + 150);
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        if (e.target.classList.contains('is-in')) return;
        e.target.classList.add('is-in');
        e.target.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
  }

  const bar = $('progressBar'); const dock = $('dock'); const hero = $('hero');
  // 오래된 휴대폰·카톡 창에서 등장 효과가 안 걸려도 화면에 들어온 내용은 반드시 보이게
  const revealVisible = () => {
    const h = innerHeight || document.documentElement.clientHeight || 700;
    document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => {
      if (el.getBoundingClientRect().top < h * 0.95) {
        el.classList.add('is-in');
        el.querySelectorAll('[data-count]').forEach(countUp);
      }
    });
  };
  const onScroll = () => {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    dock.classList.toggle('is-on', y > hero.offsetHeight * 0.6);
    revealVisible();
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  addEventListener('pageshow', onScroll);
  onScroll();
  [400, 1500, 3500].forEach((t) => setTimeout(onScroll, t));

  const links = new Map([...document.querySelectorAll('[data-dock]')].map((a) => [a.dataset.dock, a]));
  if ('IntersectionObserver' in window) {
    const secIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.remove('is-active'));
        const hit = links.get(e.target.id);
        if (hit && !hit.classList.contains('dock__ask')) hit.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((_, id) => { const s = $(id); if (s) secIO.observe(s); });
  }

  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('is-on'), 2800);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (err) {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove(); return ok;
    }
  }
  const to = cfg.consultant ? `${cfg.consultant} 컨설턴트님, ` : '';
  const MSG = {
    calc: () => `${to}수술비 안내서 보고 연락드려요. ${window.SURG_PICK ? `${window.SURG_PICK()} 같은 경우` : '제가 궁금한 수술'}에 얼마 나오는지 제 상황으로 한번 계산해 주실 수 있을까요?`,
    check: () => `${to}지금 제가 가입한 보험에 수술비가 얼마나 들어 있는지 확인 부탁드려요. 안내서랑 비교해 보고 싶어요.`,
  };
  document.querySelectorAll('[data-copy-key]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ok = await copy(MSG[btn.dataset.copyKey]());
      toast(ok ? '문장을 복사했어요. 카톡 대화창에 붙여넣어 보내주세요' : '복사가 안 됐어요. 카톡으로 편하게 물어봐 주세요');
    });
  });
})();
