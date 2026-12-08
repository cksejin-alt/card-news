/* 카드 스튜디오 — 고객 메시지 작업실을 라운지 안으로. #/card/<고객id|->/<letter|gift|season|free> */
(function () {
  'use strict';
  const { $, $$, esc, ic, toast, copy } = window.UI;
  const V = window.Views;

  const SITS = [
    { id: 'intro', label: '이관 인사', bg: 'photo-03', accent: '#8A6A2F' },
    { id: 'letter', label: '손편지', bg: 'flower-01', accent: '#8A6A2F', layout: 'letter' },
    { id: 'thanks', label: '감사 인사', bg: 'sit-thanks', accent: '#B85A3A' },
    { id: 'hello', label: '안부 인사', bg: 'sit-hello', accent: '#2F7A3E' },
    { id: 'winter', label: '겨울 안부', bg: 'sit-winter', accent: '#2A5F9E' },
    { id: 'christmas', label: '크리스마스', bg: 'sit-christmas', accent: '#B3261E' },
    { id: 'newyear', label: '새해 인사', bg: 'sit-newyear', accent: '#B3261E' },
    { id: 'holiday', label: '명절 인사', bg: 'sit-holiday', accent: '#B5521B' },
    { id: 'birthday', label: '생일 축하', bg: 'sit-birthday', accent: '#C23B6E' },
    { id: 'checkup', label: '보장 점검', bg: 'sit-checkup', accent: '#C8213A' }
  ];
  const SIT = Object.fromEntries(SITS.map(s => [s.id, s]));
  const TONES = [['polite', '정중하게'], ['warm', '감성적으로'], ['friendly', '친근하게'], ['formal', '격식 있게'], ['short', '짧고 담백하게']];

  // 이관 인사 문구 (작업실 문구 모음에 없는 상황) — {N} = 고객 호칭
  const INTRO = {
    polite: [
      { kicker: '새 담당자 인사', headline: '앞으로 곁에서\n챙겨 드리겠습니다', body: '{N}의 계약을 이어 맡게 되었습니다.', msg: '{N}, 안녕하세요.\n회사 사정으로 담당이 바뀌어 새로 인사드립니다. 궁금하신 일 있으시면 편하게 연락 주세요.' },
      { kicker: '인사드립니다', headline: '처음 뵙겠습니다\n잘 부탁드립니다', body: '필요하실 때 언제든 찾아 주세요.', msg: '{N}, 처음 인사드립니다.\n가입하신 내용으로 궁금한 점이 생기면 편하게 말씀 주세요.' },
      { kicker: '담당 변경 안내', headline: '믿고 맡겨 주신 마음\n이어서 지키겠습니다', body: '연락처를 남겨 드립니다.', msg: '{N}, 새 담당자로 인사드립니다.\n필요하실 때 연락하실 수 있도록 제 연락처를 남겨 드려요.' }
    ],
    warm: [
      { kicker: '새로운 인연', headline: '좋은 인연으로\n오래 함께하고 싶습니다', body: '{N}의 하루가 늘 평안하길 바랍니다.', msg: '{N}, 안녕하세요.\n새로 인사드리게 되어 반갑습니다. 계절이 바뀔 때마다 안부 전하겠습니다.' },
      { kicker: '첫 편지', headline: '천천히, 오래\n곁에 있겠습니다', body: '궁금한 일이 생기면 편하게 불러 주세요.', msg: '{N}, 처음 인사드립니다.\n천천히, 오래 곁에서 챙겨 드리고 싶어요. 편하실 때 연락 주세요.' },
      { kicker: '안녕하세요', headline: '따뜻한 차 한 잔처럼\n편한 담당자가 될게요', body: '{N}께 첫인사를 전합니다.', msg: '{N}, 안녕하세요.\n따뜻한 차 한 잔처럼 편하게 찾으실 수 있는 담당자가 되겠습니다.' }
    ],
    friendly: [
      { kicker: '반갑습니다', headline: '새 담당자\n인사드려요', body: '궁금한 거 있으면 편하게 물어보세요.', msg: '{N}, 안녕하세요!\n새 담당자로 인사드려요. 궁금한 거 있으면 편하게 물어보세요.' },
      { kicker: '안녕하세요', headline: '이제 제가\n챙겨 드릴게요', body: '필요할 때 연락 주세요.', msg: '{N}, 반갑습니다.\n이제 제가 챙겨 드릴게요. 필요할 때 편하게 연락 주세요.' },
      { kicker: '첫인사', headline: '앞으로 잘\n부탁드려요', body: '{N}, 만나서 반가워요.', msg: '{N}, 첫인사 드려요.\n앞으로 잘 부탁드립니다. 편하게 연락 주세요.' }
    ],
    formal: [
      { kicker: '담당 변경 인사', headline: '삼가 인사\n올립니다', body: '{N}의 계약을 정성껏 관리하겠습니다.', msg: '{N}, 안녕하십니까.\n담당자가 변경되어 인사 올립니다. 궁금하신 사항은 언제든 연락 주십시오.' },
      { kicker: '인사 말씀', headline: '변함없는 신뢰에\n보답하겠습니다', body: '필요하실 때 연락 주십시오.', msg: '{N}, 새 담당자로 인사드립니다.\n변함없이 정성껏 챙기겠습니다. 편하실 때 연락 주십시오.' },
      { kicker: '새 담당자', headline: '정성을 다해\n모시겠습니다', body: '연락처를 남겨 드립니다.', msg: '{N}, 처음 인사드립니다.\n필요하신 일이 있으시면 언제든 말씀해 주십시오.' }
    ],
    short: [
      { kicker: '새 담당자', headline: '안녕하세요\n새 담당자입니다', body: '편하게 연락 주세요.', msg: '{N}, 새 담당자입니다. 편하게 연락 주세요.' },
      { kicker: '인사', headline: '잘 부탁드립니다', body: '필요할 때 찾아 주세요.', msg: '{N}, 잘 부탁드립니다. 필요하실 때 찾아 주세요.' },
      { kicker: '첫인사', headline: '반갑습니다', body: '연락처 남겨 드려요.', msg: '{N}, 반갑습니다. 제 연락처 남겨 드려요.' }
    ]
  };

  let LIB = null, PHR = null;
  async function loadData() {
    if (LIB && PHR) return;
    try { LIB = await fetch('cards/lib.json').then(r => r.json()); } catch (e) { LIB = []; }
    try { PHR = await fetch('cards/phrases.json').then(r => r.json()); } catch (e) { PHR = {}; }
  }
  const imgCache = {};
  function img(id, cb) {
    if (imgCache[id]) return imgCache[id];
    const im = new Image(); im.decoding = 'async'; im.onload = cb; im.src = `cards/lib/${id}.jpg`;
    imgCache[id] = im; return im;
  }
  function lowerDark(id) {
    for (const c of LIB || []) { const it = c.items.find(x => x.id === id); if (it) return it.lower === 'dark'; }
    return false;
  }

  let S = null;   // 화면 상태
  function initState(cid, kind) {
    const c = cid && cid !== '-' ? Store.customer(cid) : null;
    const m = new Date().getMonth();
    const sit = kind === 'letter' ? 'letter' : kind === 'gift' ? 'thanks' : kind === 'season' ? (m === 11 ? 'christmas' : m === 0 ? 'newyear' : m < 2 || m === 10 ? 'winter' : 'hello') : 'intro';
    S = { c, kind, sit, tone: 'polite', bg: SIT[sit].bg, layout: SIT[sit].layout || 'gallery', finish: 'luxe', hand: false,
      name: c ? c.name : '', signOn: true, pick: 0, cat: 'photo', kicker: '', headline: '', body: '', msg: '', letter: '' };
  }
  const honor = () => (S.name.trim() ? S.name.trim() + '님' : '고객님');
  const fillN = (t) => String(t || '').replace(/\{N\}님/g, '{N}').replaceAll('{N}', honor());

  function options() {
    if (S.sit === 'intro') return INTRO[S.tone] || INTRO.polite;
    if (S.sit === 'letter') return [];
    const list = PHR?.[S.sit]?.[S.tone];
    return Array.isArray(list) && list.length ? list.slice(0, 3) : (INTRO.polite);
  }
  function letterText() {
    const me = Store.me, c = S.c || { name: S.name || '고객', age: 50, products: ['보험'] };
    const base = (window.TC_CONTENT?.letters || {})[TC.ageBand(c.age || 50)] || '';
    return TC.fill(base, { ...c, name: S.name || c.name }, me);
  }
  function applyPick(i) {
    S.pick = i;
    if (S.sit === 'letter') { S.letter = letterText(); return; }
    const o = options()[i] || options()[0] || {};
    S.kicker = fillN(o.kicker); S.headline = fillN(o.headline); S.body = fillN(o.body); S.msg = fillN(o.msg);
  }
  function signature() {
    if (!S.signOn) return null;
    const me = Store.me;
    return { who: `메리츠화재 ${me.branch}  ·  ${TC.signer(me)}`, phone: UI.fmtPhone(me.phone) };
  }

  function draw() {
    const cv = $('#cardCanvas'); if (!cv) return;
    CardKit.render(cv, {
      img: img(S.bg, draw), layout: S.layout, finish: S.finish, hand: S.hand,
      kicker: S.kicker, headline: S.headline, body: S.body, letter: S.letter,
      sign: signature(), accent: SIT[S.sit].accent, lowerDark: lowerDark(S.bg)
    }, draw);
  }
  let q = false; const redraw = () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; draw(); }); };

  /* ── 화면 ──────────────────────────────────── */
  V.card = ([cid, kind]) => {
    initState(cid, kind || 'free');
    const c = S.c;
    return `
    ${c ? `<a class="back" href="#/customer/${c.id}">${ic('solar:alt-arrow-left-linear')}${esc(c.name)} 고객</a>` : ''}
    <div class="eyebrow reveal">Card studio</div>
    <h1 class="hero-title reveal">${c ? `${esc(c.name)} 고객님께<br><em>마음을 담은 카드</em>` : '고객에게 보낼<br><em>마음을 담은 카드</em>'}</h1>
    <p class="lead reveal">그림 300여 장과 상황별 문구를 골라 고급 카드를 만들어요. 이름과 연락처는 자동으로 들어갑니다.</p>
    <section class="bento mt-32">
      <div class="span-5"><div class="card-stage-wrap">
        <div class="card-stage reveal"><canvas id="cardCanvas" width="1080" height="1350" aria-label="카드 미리보기"></canvas></div>
        <div class="grid-2 mt-16" style="gap:10px">
          <button class="btn btn-gold plain" id="saveCard">${ic('solar:download-minimalistic-linear')} 이미지 저장</button>
          <button class="btn btn-kakao plain" id="shareCard">${ic('simple-icons:kakaotalk')} 카톡으로 보내기</button>
        </div>
        <button class="btn btn-ghost plain block mt-8" id="copyMsg">${ic('solar:copy-linear')} 함께 보낼 문구 복사</button>
        ${c ? `<a class="btn btn-ghost plain block mt-8" href="#/touch/${c.id}/${kind === 'season' ? 5 : 3}">${ic('solar:check-read-linear')} 보냈다면 터치 기록하기</a>` : ''}
      </div></div>
      <div class="span-7 stack gap-24" id="cardCtl">${controls()}</div>
    </section>`;
  };

  function controls() {
    const opts = options();
    return `
      <div class="card reveal"><div class="ctl-h"><span>1</span>어떤 카드인가요</div>
        <div class="chips" id="sitChips">${SITS.map(s => `<button class="chip ${S.sit === s.id ? 'on' : ''}" data-sit="${s.id}">${s.label}</button>`).join('')}</div></div>

      <div class="card reveal"><div class="ctl-h"><span>2</span>그림 고르기 <em class="muted small" style="font-style:normal;margin-left:auto">${(LIB || []).reduce((a, c) => a + c.items.length, 0) || 307}장</em></div>
        <div class="hscroll" id="catChips">${(LIB || []).map(cat => `<button class="chip ${S.cat === cat.cat ? 'on' : ''}" data-cat="${cat.cat}">${esc(cat.name)}<span class="n">${cat.items.length}</span></button>`).join('')}</div>
        <div class="thumbs mt-16" id="thumbs">${thumbs()}</div></div>

      <div class="card reveal"><div class="ctl-h"><span>3</span>배치와 마감</div>
        <div class="chips" id="layoutChips">${CardKit.LAYOUTS.map(([k, l]) => `<button class="chip ${S.layout === k ? 'on' : ''}" data-layout="${k}">${l}</button>`).join('')}</div>
        <div class="chips mt-16">
          <button class="chip ${S.finish === 'luxe' ? 'on' : ''}" id="luxe">${ic('solar:star-shine-linear')} 종이 질감·금박</button>
          <button class="chip ${S.hand ? 'on' : ''}" id="hand" ${S.layout === 'letter' ? '' : 'hidden'}>${ic('solar:pen-new-round-linear')} 손글씨체</button>
          <button class="chip ${S.signOn ? 'on' : ''}" id="signOn">${ic('solar:user-id-linear')} 내 이름·연락처 넣기</button>
        </div></div>

      <div class="card reveal"><div class="ctl-h"><span>4</span>문구</div>
        <div class="form-grid" style="gap:14px">
          <div class="field"><label>받는 분 이름</label><input class="input" id="fName" value="${esc(S.name)}" placeholder="예) 김하늘"></div>
          <div class="field"><label>내 연락처 (카드 아래)</label><input class="input" id="fPhone" value="${esc(Store.me.phone || '')}" placeholder="010-0000-0000" inputmode="tel"></div>
        </div>
        ${S.sit === 'letter' ? `
          <div class="field mt-16"><label>손편지 내용 (고객 나이에 맞춘 초안이에요. 자유롭게 고치세요)</label><textarea class="input" id="fLetter" style="min-height:260px">${esc(S.letter)}</textarea></div>` : `
          <div class="chips mt-16" id="toneChips">${TONES.map(([k, l]) => `<button class="chip ${S.tone === k ? 'on' : ''}" data-tone="${k}">${l}</button>`).join('')}</div>
          <div class="stack gap-8 mt-16" id="optList">${opts.map((o, i) => `<button class="opt ${S.pick === i ? 'sel' : ''}" data-i="${i}"><b>${esc(fillN(o.headline)).replace(/\n/g, ' ')}</b><span>${esc(fillN(o.body))}</span></button>`).join('')}</div>
          <div class="form-grid mt-16" style="gap:14px">
            <div class="field"><label>작은 제목</label><input class="input" id="fKicker" value="${esc(S.kicker)}"></div>
            <div class="field"><label>문장</label><input class="input" id="fBody" value="${esc(S.body)}"></div>
            <div class="field full"><label>큰 제목 (줄 바꿈 가능)</label><textarea class="input" id="fHead" style="min-height:96px">${esc(S.headline)}</textarea></div>
          </div>`}
      </div>`;
  }
  function thumbs() {
    const cat = (LIB || []).find(c => c.cat === S.cat);
    if (!cat) return `<div class="empty">${ic('solar:gallery-wide-linear')}<p>그림을 불러오는 중이에요…</p></div>`;
    return cat.items.map(it => `<button class="thumb ${S.bg === it.id ? 'on' : ''}" data-bg="${it.id}" title="${esc(it.title)}"><img src="cards/th/${it.id}.jpg" alt="${esc(it.title)}" loading="lazy" decoding="async"></button>`).join('');
  }

  function refreshCtl(root) {
    $('#cardCtl', root).innerHTML = controls();
    bindCtl(root);
    $$('#cardCtl .reveal', root).forEach(e => e.classList.add('in'));
  }
  function bindCtl(root) {
    const on = (sel, ev, fn) => { const el = $(sel, root); if (el) el.addEventListener(ev, fn); };
    on('#sitChips', 'click', e => { const b = e.target.closest('[data-sit]'); if (!b) return; const s = SIT[b.dataset.sit];
      S.sit = s.id; S.bg = s.bg; S.layout = s.layout || (S.layout === 'letter' ? 'gallery' : S.layout); applyPick(0); refreshCtl(root); redraw(); });
    on('#catChips', 'click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; S.cat = b.dataset.cat;
      $$('#catChips .chip', root).forEach(x => x.classList.toggle('on', x === b)); $('#thumbs', root).innerHTML = thumbs(); });
    on('#thumbs', 'click', e => { const b = e.target.closest('[data-bg]'); if (!b) return; S.bg = b.dataset.bg;
      $$('#thumbs .thumb', root).forEach(x => x.classList.toggle('on', x === b)); redraw(); });
    on('#layoutChips', 'click', e => { const b = e.target.closest('[data-layout]'); if (!b) return; S.layout = b.dataset.layout;
      if (S.layout === 'letter' && S.sit !== 'letter') { S.sit = 'letter'; applyPick(0); refreshCtl(root); }
      else if (S.layout !== 'letter' && S.sit === 'letter') { S.sit = 'intro'; applyPick(0); refreshCtl(root); }
      else { $$('#layoutChips .chip', root).forEach(x => x.classList.toggle('on', x === b)); }
      redraw(); });
    on('#luxe', 'click', e => { S.finish = S.finish === 'luxe' ? 'plain' : 'luxe'; e.currentTarget.classList.toggle('on', S.finish === 'luxe'); redraw(); });
    on('#hand', 'click', e => { S.hand = !S.hand; e.currentTarget.classList.toggle('on', S.hand); redraw(); });
    on('#signOn', 'click', e => { S.signOn = !S.signOn; e.currentTarget.classList.toggle('on', S.signOn); redraw(); });
    on('#toneChips', 'click', e => { const b = e.target.closest('[data-tone]'); if (!b) return; S.tone = b.dataset.tone; applyPick(0); refreshCtl(root); redraw(); });
    on('#optList', 'click', e => { const b = e.target.closest('[data-i]'); if (!b) return; applyPick(+b.dataset.i); refreshCtl(root); redraw(); });
    on('#fName', 'input', e => { S.name = e.target.value; if (S.sit === 'letter') { S.letter = letterText(); const t = $('#fLetter', root); if (t) t.value = S.letter; } else { applyPick(S.pick); ['fKicker', 'fBody', 'fHead'].forEach(id => { const el = $('#' + id, root); if (el) el.value = id === 'fKicker' ? S.kicker : id === 'fBody' ? S.body : S.headline; }); } redraw(); });
    on('#fPhone', 'input', e => { Store.setMe({ phone: e.target.value.trim() }); redraw(); });
    on('#fKicker', 'input', e => { S.kicker = e.target.value; redraw(); });
    on('#fBody', 'input', e => { S.body = e.target.value; redraw(); });
    on('#fHead', 'input', e => { S.headline = e.target.value; redraw(); });
    on('#fLetter', 'input', e => { S.letter = e.target.value; redraw(); });
  }

  const fileName = () => `카드_${(S.name || '고객').trim()}_${new Date().toISOString().slice(0, 10)}.png`;
  const fullMsg = () => {
    const me = Store.me, body = S.sit === 'letter' ? S.letter : S.msg;
    return body + (S.signOn ? `\n\n메리츠화재 ${me.branch} ${TC.signer(me)}${me.phone ? '\n' + UI.fmtPhone(me.phone) : ''}` : '');
  };
  function toBlob() { return new Promise(res => $('#cardCanvas').toBlob(res, 'image/png')); }

  V.after.card = async (args, root) => {
    await loadData();
    applyPick(0);
    refreshCtl(root);
    draw();
    $('#saveCard', root).addEventListener('click', async () => {
      const blob = await toBlob(); if (!blob) { toast('이미지를 만들지 못했어요', 'solar:danger-triangle-linear'); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName(); document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      toast('카드를 저장했어요. 카톡에서 사진으로 보내세요', 'solar:gallery-check-linear');
      Store.event('card-save', `${SIT[S.sit].label} 카드${S.c ? ' · ' + S.c.name + ' 고객' : ''}`);
    });
    $('#shareCard', root).addEventListener('click', async () => {
      const blob = await toBlob(); const file = blob && new File([blob], fileName(), { type: 'image/png' });
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], text: fullMsg() }); Store.event('card-share', `${SIT[S.sit].label} 카드`); } catch (e) { /* 사용자가 닫음 */ }
      } else { toast('PC에서는 바로 보낼 수 없어요. 이미지 저장 후 카톡에 사진으로 보내 주세요', 'solar:info-circle-linear'); }
    });
    $('#copyMsg', root).addEventListener('click', () => copy(fullMsg()));
  };
})();
