// 똑똑한 최저가 · 알뜰이 — 화면 동작
// 서버가 준 글자는 모두 textContent로만 넣고, 링크는 https 주소만 써서 안전하게 보여줘요.

// 화면과 API 서버를 따로 올릴 때(GitHub Pages + Cloudflare) <meta name="api-base">로 주소를 지정해요.
const API_BASE = (document.querySelector('meta[name="api-base"]')?.content ?? '').replace(/\/$/, '');
const MAX_IMAGE_SIDE = 1600;
const JPEG_QUALITY = 0.85;
const LOADING_STEP_MS = { product: 2200, budget: 9000 };
const MAN_WON = 10_000;
const COUNT_UP_MS = 900;
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOADING_STEPS = {
  product: ['사진과 품번을 살펴보는 중이에요…', '비슷한 모델을 떠올리는 중이에요…', '사양을 나란히 비교하는 중이에요…'],
  budget: ['예산을 살펴보는 중이에요…', '지금 쇼핑몰 가격을 검색하는 중이에요… (30초쯤 걸려요)', '예산 안에 드는 모델만 고르는 중이에요…'],
};
const TIER = {
  target: { label: '이 상품', tone: 'peach' },
  similar: { label: '비슷한 급', tone: 'mint' },
  upgrade: { label: '한 단계 위', tone: 'sky' },
  within: { label: '예산 안', tone: 'mint' },
  stretch: { label: '조금 더 쓰면', tone: 'peach' },
};

const $ = (id) => document.getElementById(id);
const els = {
  tabs: document.querySelector('.tabs'),
  tabProduct: $('tabProduct'),
  tabBudget: $('tabBudget'),
  searchForm: $('searchForm'),
  budgetForm: $('budgetForm'),
  photoInput: $('photoInput'),
  photoPreview: $('photoPreview'),
  photoHint: $('photoHint'),
  clearPhoto: $('clearPhoto'),
  textInput: $('textInput'),
  categoryInput: $('categoryInput'),
  budgetInput: $('budgetInput'),
  loading: $('loading'),
  loadingText: $('loadingText'),
  progress: document.querySelectorAll('.progress li'),
  placeholder: $('placeholder'),
  results: $('results'),
};

let photoDataUrl = '';
let contactUrl = '';
let photoJob = 0; // 사진을 연달아 고르면 마지막 사진만 쓰도록 순번을 매겨요
let photoProcessing = false;

/* ---------- 작은 도구들 ---------- */

const won = (n) => `${n.toLocaleString('ko-KR')}원`;
const isSafeUrl = (url) => /^https:\/\//.test(String(url));

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'text') node.textContent = value;
    else if (key === 'className') node.className = value;
    else node.setAttribute(key, value);
  }
  for (const child of [children].flat(Infinity)) if (child) node.append(child);
  return node;
}

const icon = (name) => el('i', { className: `ico i-${name}`, 'aria-hidden': 'true' });
const asset = (name, className = '') => el('img', { src: `assets/${name}.svg`, alt: '', className, decoding: 'async' });

function showError(form, message) {
  const box = form.querySelector('.form-error');
  box.replaceChildren(...(message ? [icon('danger-triangle-bold-duotone'), message] : []));
  box.hidden = !message;
}

/* ---------- 등장 애니메이션 (화면에 보일 때 하나씩) ---------- */

const revealObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      revealObserver.unobserve(entry.target);
    }
  }, { threshold: 0.12 })
  : null;

function reveal(root = document) {
  root.querySelectorAll('[data-i]').forEach((node) => node.style.setProperty('--i', node.dataset.i));
  root.querySelectorAll('.reveal:not(.in)').forEach((node) => {
    if (revealObserver && !REDUCED_MOTION) revealObserver.observe(node);
    else node.classList.add('in');
  });
}

function countUp(node, target) {
  if (REDUCED_MOTION) {
    node.textContent = target.toLocaleString('ko-KR');
    return;
  }
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / COUNT_UP_MS);
    const eased = 1 - (1 - t) ** 4;
    node.textContent = Math.round(target * eased).toLocaleString('ko-KR');
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- 탭 ---------- */

function selectTab(name) {
  const isProduct = name === 'product';
  els.tabs.dataset.active = name;
  els.tabProduct.setAttribute('aria-selected', String(isProduct));
  els.tabBudget.setAttribute('aria-selected', String(!isProduct));
  els.tabProduct.tabIndex = isProduct ? 0 : -1;
  els.tabBudget.tabIndex = isProduct ? -1 : 0;
  els.searchForm.hidden = !isProduct;
  els.budgetForm.hidden = isProduct;
}
els.tabProduct.addEventListener('click', () => selectTab('product'));
els.tabBudget.addEventListener('click', () => selectTab('budget'));

// 탭 키보드 조작: 좌우 방향키·Home·End로 옮겨 다녀요 (선택된 탭만 Tab 키로 들어와요)
els.tabs.addEventListener('keydown', (event) => {
  const order = ['product', 'budget'];
  const current = order.indexOf(els.tabs.dataset.active);
  const next = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: order.length - 1 }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  const name = order[(next + order.length) % order.length];
  selectTab(name);
  (name === 'product' ? els.tabProduct : els.tabBudget).focus();
});

for (const chip of document.querySelectorAll('[data-category]')) {
  chip.addEventListener('click', () => {
    els.categoryInput.value = chip.dataset.category;
    els.budgetInput.focus();
  });
}
const budgetChips = document.querySelectorAll('[data-budget]');
for (const chip of budgetChips) {
  chip.addEventListener('click', () => {
    els.budgetInput.value = chip.dataset.budget;
    budgetChips.forEach((c) => c.classList.toggle('is-on', c === chip));
  });
}
els.budgetInput.addEventListener('input', () => {
  budgetChips.forEach((c) => c.classList.toggle('is-on', c.dataset.budget === els.budgetInput.value));
});

/* ---------- 사진 ---------- */

/** 큰 사진은 보내기 전에 줄여요 (업로드 속도와 AI 비용을 아끼려고). */
function shrinkImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('사진을 읽지 못했어요. 다른 사진으로 시도해 주세요.'));
    };
    img.src = url;
  });
}

function setPhoto(dataUrl) {
  photoDataUrl = dataUrl;
  els.photoPreview.src = dataUrl || '';
  els.photoPreview.hidden = !dataUrl;
  els.photoHint.hidden = Boolean(dataUrl);
  els.clearPhoto.hidden = !dataUrl;
}

els.photoInput.addEventListener('change', async () => {
  const file = els.photoInput.files?.[0];
  if (!file) return;
  const job = ++photoJob;
  photoProcessing = true;
  showError(els.searchForm, '');
  try {
    const dataUrl = await shrinkImage(file);
    if (job === photoJob) setPhoto(dataUrl);
  } catch (error) {
    if (job === photoJob) {
      setPhoto('');
      showError(els.searchForm, error.message);
    }
  } finally {
    if (job === photoJob) photoProcessing = false;
  }
});

els.clearPhoto.addEventListener('click', () => {
  photoJob += 1;
  photoProcessing = false;
  els.photoInput.value = '';
  setPhoto('');
});

/* ---------- 요청 ---------- */

function startLoading(kind) {
  const steps = LOADING_STEPS[kind];
  let step = 0;
  const paint = () => {
    els.loadingText.textContent = steps[step];
    els.progress.forEach((li, i) => li.classList.toggle('on', i <= step));
  };
  paint();
  els.loading.hidden = false;
  els.placeholder.hidden = true;
  els.results.hidden = true;
  const controls = document.querySelectorAll('.cta, .tab');
  controls.forEach((b) => { b.disabled = true; });
  if (window.matchMedia('(max-width: 899px)').matches) els.loading.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'center' });
  const timer = setInterval(() => {
    step = Math.min(step + 1, steps.length - 1);
    paint();
  }, LOADING_STEP_MS[kind]);
  return () => {
    clearInterval(timer);
    els.loading.hidden = true;
    controls.forEach((b) => { b.disabled = false; });
  };
}

async function postJson(path, body) {
  const response = await fetch(API_BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || '찾는 중에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.');
  return data;
}

async function runSearch(form, kind, path, body, render) {
  showError(form, '');
  const stopLoading = startLoading(kind);
  try {
    const data = await postJson(path, body);
    stopLoading();
    render(data);
  } catch (error) {
    stopLoading();
    els.placeholder.hidden = false;
    showError(form, error.message || '인터넷 연결을 확인해 주세요.');
  }
}

els.searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = els.textInput.value.trim();
  if (photoProcessing) {
    showError(els.searchForm, '사진을 준비하는 중이에요. 잠시 후 다시 눌러 주세요.');
    return;
  }
  if (!text && !photoDataUrl) {
    showError(els.searchForm, '사진을 올리거나 품번·상품명을 입력해 주세요.');
    return;
  }
  runSearch(els.searchForm, 'product', '/api/find', { text, image: photoDataUrl || undefined }, renderProduct);
});

els.budgetForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const category = els.categoryInput.value.trim();
  const manWon = Number(els.budgetInput.value);
  if (!category) {
    showError(els.budgetForm, '찾으실 품목을 적어 주세요. 예: 사무용 데스크탑');
    return;
  }
  if (!Number.isFinite(manWon) || manWon < 1 || manWon > 2000) {
    showError(els.budgetForm, '예산을 1~2,000만 원 사이로 적어 주세요.');
    return;
  }
  runSearch(els.budgetForm, 'budget', '/api/budget', { category, budget: Math.round(manWon * MAN_WON) }, renderBudget);
});

/* ---------- 결과 조각들 ---------- */

function sectionHead(iconName, title, desc, tone = '') {
  return [
    el('h3', { className: 'sec-title' }, [el('span', { className: `sec-icon ${tone}` }, icon(iconName)), title]),
    desc ? el('p', { className: 'sec-desc', text: desc }) : null,
  ];
}

function card(className, children, i = 0) {
  return el('section', { className: `card reveal ${className}`, 'data-i': String(i) }, children);
}

/** 쇼핑몰 바로가기 타일 (가격은 여기서 확인해요) */
function shopGrid(links, { compact = false } = {}) {
  const safe = (links ?? []).filter((l) => isSafeUrl(l.url));
  if (safe.length === 0) return null;
  return el('div', { className: compact ? 'shop-mini' : 'shop-grid' }, safe.map((link) => (
    el('a', {
      className: `shop shop-${link.id}`, href: link.url, target: '_blank', rel: 'noopener noreferrer',
      'aria-label': `${link.name}에서 가격 보기 (새 창)`,
    }, compact
      ? [link.name, icon('arrow-right-up-linear')]
      : [
        el('span', { className: 'shop-logo', text: link.id === '11st' ? '11' : link.name.slice(0, 1) }),
        el('span', { className: 'shop-text' }, [el('strong', { text: link.name }), el('small', { text: link.note })]),
        el('span', { className: 'shop-go' }, icon('arrow-right-up-linear')),
      ])
  )));
}

function specTiles(specs) {
  if (!specs?.length) return null;
  return el('ul', { className: 'spec-tiles' }, specs.map((s) => el('li', {}, [
    el('span', { className: 'spec-k', text: s.label }),
    el('strong', { className: 'spec-v', text: s.value }),
  ])));
}

/** 인포그래픽: 사양 비교표 (가장 좋은 칸에 메달) */
function compareTable(compare, tiers) {
  if (!compare?.rows?.length || compare.columns.length < 2) return null;
  const head = el('tr', {}, [
    el('th', { scope: 'col', className: 'corner', text: '사양' }),
    compare.columns.map((name, i) => el('th', { scope: 'col', className: `col-${TIER[tiers[i]].tone}` }, [
      el('span', { className: `tier-dot ${TIER[tiers[i]].tone}` }),
      el('span', { className: 'col-tier', text: TIER[tiers[i]].label }),
      el('span', { className: 'col-name', text: name }),
    ])),
  ]);
  const body = compare.rows.map((row) => el('tr', {}, [
    el('th', { scope: 'row', text: row.label }),
    row.values.map((value, i) => el('td', { className: i === row.best ? 'best' : '' }, [
      i === row.best ? el('span', { className: 'medal', title: '가장 좋아요' }, icon('medal-ribbon-star-bold-duotone')) : null,
      value,
    ])),
  ]));
  return el('div', { className: 'table-scroll', tabindex: '0', role: 'region', 'aria-label': '사양 비교표' }, [
    el('table', { className: 'compare' }, [el('thead', {}, head), el('tbody', {}, body)]),
  ]);
}

/** 인포그래픽: 중요도 막대 그래프 */
function priorityBars(priorities) {
  if (!priorities?.length) return null;
  return el('ol', { className: 'bars' }, priorities.map((p) => el('li', { className: 'bar-row' }, [
    el('span', { className: 'bar-label', text: p.label }),
    el('span', { className: 'bar-track', role: 'img', 'aria-label': `${p.label} 중요도 5점 중 ${p.weight}점` }, [
      el('span', { className: `bar-fill w${p.weight}` }),
    ]),
    el('span', { className: 'bar-score' }, [el('b', { text: String(p.weight) }), '/5']),
    p.why ? el('span', { className: 'bar-why', text: p.why }) : null,
  ])));
}

function optionCard(option, rank) {
  const tier = TIER[option.tier];
  return el('article', { className: `option ${tier.tone}` }, [
    el('div', { className: 'option-head' }, [
      el('span', { className: `rank ${tier.tone}`, text: String(rank) }),
      el('div', { className: 'option-title' }, [
        el('span', { className: `tier-tag ${tier.tone}`, text: tier.label }),
        el('strong', { text: option.name }),
      ]),
    ]),
    option.priceText ? el('p', { className: 'price-now' }, [icon('tag-price-bold-duotone'), option.priceText]) : null,
    option.reason ? el('p', { className: 'reason' }, [icon('lightbulb-bolt-bold-duotone'), option.reason]) : null,
    option.pros?.length ? el('ul', { className: 'pros' }, option.pros.map((p) => el('li', {}, [icon('check-circle-bold-duotone'), p]))) : null,
    el('p', { className: 'price-hint' }, [icon('tag-price-bold-duotone'), '가격 확인하기']),
    shopGrid(option.links, { compact: true }),
  ]);
}

function optionSection({ items, iconName, title, desc, tone, i }) {
  if (!items?.length) return null;
  return card(`options ${tone}`, [
    ...sectionHead(iconName, title, desc, tone),
    el('div', { className: 'option-list' }, items.map((item, idx) => optionCard(item, idx + 1))),
  ], i);
}

function checklist(title, items, i) {
  if (!items?.length) return null;
  return card('checks', [
    ...sectionHead('check-circle-bold-duotone', title, '', 'butter'),
    el('ul', { className: 'check-list' }, items.map((t) => el('li', {}, [icon('check-circle-bold-duotone'), t]))),
  ], i);
}

function helpCard(message, i) {
  const done = el('p', { className: 'help-done', hidden: true });
  const button = el('button', { type: 'button', className: 'help-btn' }, [icon('chat-round-dots-bold-duotone'), '구매 도와주세요']);
  button.addEventListener('click', async () => {
    let copied = true;
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      copied = false;
    }
    done.replaceChildren(icon('copy-bold-duotone'), copied
      ? (contactUrl ? '문의 문구를 복사했어요. 열린 채팅창에 붙여넣어 주세요.' : '문의 문구를 복사했어요. 카카오톡으로 보내 주세요.')
      : `이렇게 보내 주세요: ${message}`);
    done.hidden = false;
    if (contactUrl) window.open(contactUrl, '_blank', 'noopener');
  });
  return card('help-card', [
    asset('mascot-happy'),
    el('div', {}, [el('p', { text: '어떤 걸 사야 할지 고민되면 편하게 물어보세요' }), button, done]),
  ], i);
}

function warningNodes(warnings) {
  return (warnings ?? []).map((w) => el('p', { className: 'warn reveal' }, [icon('danger-triangle-bold-duotone'), w]));
}

function demoNote(mode) {
  return mode === 'demo'
    ? el('p', { className: 'demo-note reveal' }, [icon('stars-bold-duotone'), '지금은 데모 모드예요. 예시로 만든 상품을 보여드려요.'])
    : null;
}

function showResults(nodes) {
  els.results.replaceChildren(...nodes.filter(Boolean));
  els.results.hidden = false;
  els.placeholder.hidden = true;
  reveal(els.results);
  if (window.matchMedia('(max-width: 899px)').matches) {
    els.results.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'start' });
  }
}

function notFound(data) {
  return [card('notfound', [asset('mascot-think'), el('p', { text: data.message })])];
}

/* ---------- 결과: 상품으로 찾기 ---------- */

function renderProduct(data) {
  if (data.status !== 'ok') return showResults(notFound(data));
  const { product, keySpecs, links, alternatives, compare, checkPoints, warnings, mode } = data;
  const similar = alternatives.filter((a) => a.tier === 'similar');
  const upgrade = alternatives.filter((a) => a.tier === 'upgrade');
  const tiers = ['target', ...alternatives.map((a) => a.tier)];
  const badges = [product.brand, product.modelCode, product.category].filter(Boolean);

  showResults([
    demoNote(mode),
    ...warningNodes(warnings),
    card('summary', [
      asset('mascot-happy', 'summary-mascot'),
      el('p', { className: 'found-tag' }, [icon('check-circle-bold-duotone'), '알뜰이가 찾았어요']),
      el('h2', { text: product.name }),
      badges.length ? el('ul', { className: 'badges' }, badges.map((b) => el('li', { text: b }))) : null,
      product.summary ? el('p', { className: 'summary-text', text: product.summary }) : null,
      specTiles(keySpecs),
    ], 0),
    card('shops-card', [
      ...sectionHead('tag-price-bold-duotone', '가격은 여기서 확인해요', '쇼핑몰마다 할인과 배송비가 달라요. 눌러서 바로 비교해 보세요.', 'peach'),
      shopGrid(links),
    ], 1),
    compare.rows.length ? card('compare-card', [
      ...sectionHead('transfer-horizontal-bold-duotone', '사양 한눈에 비교', '메달이 붙은 칸이 그 항목에서 가장 좋은 사양이에요.', 'sky'),
      el('ul', { className: 'legend' }, ['target', 'similar', 'upgrade']
        .filter((t) => tiers.includes(t))
        .map((t) => el('li', {}, [el('span', { className: `tier-dot ${TIER[t].tone}` }), TIER[t].label]))),
      compareTable(compare, tiers),
    ], 2) : null,
    optionSection({ items: similar, iconName: 'transfer-horizontal-bold-duotone', title: '이 가격대면 이것도 좋아요', desc: '비슷한 급에서 장점이 있는 모델이에요.', tone: 'mint', i: 3 }),
    optionSection({ items: upgrade, iconName: 'graph-up-bold-duotone', title: '조금 더 쓰시면', desc: '한 단계 위라서 확실히 좋아지는 모델이에요.', tone: 'sky', i: 4 }),
    checklist('사기 전에 확인해 보세요', checkPoints, 5),
    helpCard(`"${product.name}" 구매 도와주세요`, 6),
  ]);
}

/* ---------- 결과: 예산으로 찾기 ---------- */

const VERDICT = {
  ok: { tone: 'mint', icon: 'check-circle-bold-duotone', label: '이 예산이면 충분해요' },
  tight: { tone: 'butter', icon: 'lightbulb-bolt-bold-duotone', label: '조금 빠듯해요' },
  too_low: { tone: 'peach', icon: 'danger-triangle-bold-duotone', label: '이 예산으로는 어려워요' },
};

/** 예산 판정 배지: 지금 가격으로 이 예산이 현실적인지 알려줘요. */
function budgetVerdict(check) {
  const v = VERDICT[check?.status];
  if (!v) return null;
  return el('div', { className: `verdict ${v.tone}` }, [
    el('strong', {}, [icon(v.icon), v.label]),
    check.message ? el('p', { text: check.message }) : null,
    check.suggestedBudget ? el('p', { className: 'verdict-suggest', text: `추천 예산: 약 ${Math.round(check.suggestedBudget / MAN_WON).toLocaleString('ko-KR')}만 원` }) : null,
  ]);
}

function renderBudget(data) {
  if (data.status !== 'ok') return showResults(notFound(data));
  const { request, summary, links, priorities, specGuide, within, stretch, cautions, warnings, mode, budgetCheck, checkedOn } = data;
  const amount = el('span', { className: 'v-num', text: '0' });

  showResults([
    demoNote(mode),
    ...warningNodes(warnings),
    card('summary budget', [
      asset('mascot-coin', 'summary-mascot'),
      el('p', { className: 'found-tag' }, [icon('wallet-money-bold-duotone'), request.category]),
      el('div', { className: 'budget-amount' }, [el('span', { className: 'k', text: '내 예산' }), el('span', { className: 'v' }, [amount, el('small', { text: '원' })])]),
      summary ? el('p', { className: 'summary-text', text: summary }) : null,
      budgetVerdict(budgetCheck),
    ], 0),
    priorities.length ? card('priority-card', [
      ...sectionHead('graph-up-bold-duotone', '이 용도에서 중요한 순서', '막대가 길수록 돈을 더 써도 좋은 부분이에요.', 'peach'),
      priorityBars(priorities),
    ], 1) : null,
    specGuide.length ? card('guide-card', [
      ...sectionHead('medal-ribbon-star-bold-duotone', '이 예산이면 이 사양을 고르세요', '', 'mint'),
      el('ul', { className: 'guide-list' }, specGuide.map((s) => el('li', {}, [
        el('span', { className: 'spec-k', text: s.label }),
        el('strong', { text: s.value }),
        s.why ? el('small', { text: s.why }) : null,
      ]))),
    ], 2) : null,
    card('shops-card', [
      ...sectionHead('tag-price-bold-duotone', '이 조건으로 가격 보기', '사양 가이드에 맞는 상품을 쇼핑몰에서 바로 찾아볼 수 있어요.', 'peach'),
      shopGrid(links),
    ], 3),
    optionSection({ items: within, iconName: 'check-circle-bold-duotone', title: '예산 안에서 고를 만한 모델', desc: `${checkedOn} 쇼핑몰 가격 기준이에요. 가격은 자주 바뀌니 쇼핑몰에서 꼭 확인해 주세요.`, tone: 'mint', i: 4 }),
    within.length === 0 && stretch.length === 0 && mode !== 'demo' ? card('no-picks', [asset('mascot-think'), el('p', { text: '지금 가격으로 예산에 맞는 모델을 찾지 못했어요. 위의 사양 가이드와 쇼핑몰 바로가기로 찾아보세요.' })], 4) : null,
    optionSection({ items: stretch, iconName: 'graph-up-bold-duotone', title: '예산을 조금 넘으면', desc: '조금 더 쓰면 확실히 좋아지는 모델이에요.', tone: 'peach', i: 5 }),
    checklist('흔히 놓치는 점', cautions, 6),
    helpCard(`${request.category} ${won(request.budget)} 예산으로 구매 도와주세요`, 7),
  ]);
  countUp(amount, request.budget);
}

/* ---------- 시작 ---------- */

async function loadStatus() {
  try {
    const status = await (await fetch(API_BASE + '/api/status')).json();
    contactUrl = isSafeUrl(status.contactUrl) ? status.contactUrl : '';
  } catch {
    // 상태를 못 읽어도 찾기는 할 수 있어요.
  }
}

selectTab('product');
reveal();
loadStatus();
