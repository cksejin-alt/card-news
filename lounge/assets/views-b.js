/* 화면 2 — 고객 분석·로드맵 / 단계별 터치 안내 / 관리자 관제실 */
(function () {
  'use strict';
  const { $, $$, esc, ic, fmtDate, fmtShort, ago, won, toast, copy, smsHref, telHref } = window.UI;
  const V = window.Views;
  const K = () => window.TC_CONTENT || {};

  /* ── 고객 분석 + 로드맵 ────────────────────── */
  V.customer = ([id]) => {
    const c = Store.customer(id);
    if (!c) return `<div class="empty">${ic('solar:user-cross-linear')}<p>고객을 찾을 수 없어요.</p><a class="btn btn-ghost plain mt-16" href="#/customers">목록으로</a></div>`;
    const ts = Store.touches(), a = TC.analyze(c, ts), me = Store.me;
    const mine = ts.filter(t => t.cid === c.id).sort((x, y) => y.at - x.at);
    const top2 = a.second[0];
    const first = TC.METHODS[a.first.key];
    return `
    <a class="back" href="#/customers">${ic('solar:alt-arrow-left-linear')}고객 목록</a>
    <section class="row between wrap gap-16 reveal">
      <div class="row gap-16"><span class="avatar lg ${a.next ? '' : 'vip'}">${esc(c.name[0])}</span>
        <div><h1 style="font-size:30px">${esc(c.name)} <span class="muted" style="font-size:16px;font-weight:400">${c.age}세 · ${c.gender === 'M' ? '남성' : '여성'}</span></h1>
          <div class="chips mt-8" style="gap:6px">${c.products.map(p => `<span class="tag">${esc(p)}</span>`).join('')}<span class="tag">${esc(c.region)}</span><span class="tag">${esc(c.job)}</span></div></div></div>
      <div class="row gap-8"><a class="icon-btn" href="${telHref(c.phone)}" aria-label="전화">${ic('solar:phone-linear')}</a><a class="icon-btn" href="${smsHref(c.phone, '')}" aria-label="문자">${ic('solar:chat-round-line-linear')}</a><a class="icon-btn" href="#/card/${c.id}/free" aria-label="카드 만들기">${ic('solar:gallery-wide-linear')}</a>
        ${a.next ? `<a class="btn btn-gold" href="#/touch/${c.id}/${a.next.n}">${a.next.n}단계 시작<span class="ico">${ic('solar:arrow-right-linear')}</span></a>` : ''}</div>
    </section>

    <section class="bento mt-32">
      <div class="bezel gold-edge span-5 reveal"><div class="core">
        <div class="eyebrow">Client analysis</div>
        <div class="row gap-12 mt-16"><span class="insight" style="padding:0;border:0"><span class="i">${ic(a.persona.icon)}</span></span><span class="tag gold">${a.band === '60+' ? '60대 이상' : a.band.slice(0, 2) + '~' + a.band.slice(2) + '대'}</span></div>
        <h2 class="persona-title">${esc(a.persona.title)}</h2>
        <p class="muted" style="font-size:14px">${esc(a.persona.desc)}</p>
        <div class="mt-24">
          <div class="insight"><span class="i">${ic(first.icon)}</span><div><b>첫 터치는 ${first.label}로</b><span>${esc(a.first.why)}</span></div></div>
          <div class="insight"><span class="i">${ic('solar:clock-circle-linear')}</span><div><b>연락하기 좋은 시간</b><span>${esc(a.bestTime)}</span></div></div>
          <div class="insight"><span class="i">${ic('solar:map-point-linear')}</span><div><b>거리</b><span>${esc(a.distance)}</span></div></div>
          <div class="insight"><span class="i">${ic(TC.METHODS[top2.key].icon)}</span><div><b>2차 터치 추천 · ${TC.METHODS[top2.key].label}</b><span>${esc(top2.reasons[0] || '이 고객에게 가장 자연스러운 방법이에요')}</span></div></div>
          <div class="insight"><span class="i">${ic('solar:lightbulb-minimalistic-linear')}</span><div><b>응대 팁</b><span>${esc(a.tip)}</span></div></div>
        </div>
      </div></div>
      <div class="bezel span-7 reveal"><div class="core">
        <div class="row between"><div><div class="eyebrow">90-day roadmap</div><h2 style="font-size:22px;margin-top:6px">터치 로드맵</h2></div><span class="tag num">이관 ${fmtShort(c.transferDate)}</span></div>
        <div class="road mt-24">${a.road.map(s => `
          <a class="step tap ${s.done ? 'done' : ''} ${s.now ? 'now' : ''}" href="#/touch/${c.id}/${s.n}" style="display:block">
            <span class="dot"></span>
            <div class="row between gap-8"><span class="when">STEP ${s.n} · ${s.day ? 'D+' + s.day : 'D-DAY'} · ${fmtDate(s.date)}</span>
              ${s.done ? `<span class="tag ${TC.RESULTS[s.touch.result]?.tone || ''}">${TC.METHODS[s.touch.method]?.label} · ${TC.RESULTS[s.touch.result]?.label}</span>` : s.now ? `<span class="due ${a.next.dueClass}">${a.next.dueText}</span>` : ''}</div>
            <h4>${esc(s.title)}</h4><p>${s.done && s.touch.memo ? '“' + esc(s.touch.memo) + '”' : esc(s.desc)}</p>
          </a>`).join('')}</div>
      </div></div>
    </section>
    ${V.momentStrip ? V.momentStrip(c) : ''}
    ${V.shareStrip ? V.shareStrip(c) : ''}

    <section class="section grid-2">
      <div class="card reveal"><h3 style="font-size:17px;margin-bottom:14px">고객 정보</h3>
        <div class="profile-facts">
          <div><span>월 보험료</span><b class="num">${won(c.premium)}</b></div><div><span>이관일</span><b>${fmtDate(c.transferDate)}</b></div>
          <div><span>휴대폰</span><b class="num">${esc(c.phone || '-')}</b></div><div><span>주소</span><b>${esc(c.address || '-')}</b></div>
          <div style="grid-column:1/-1"><span>메모</span><b>${esc(c.memo || '없음')}</b></div></div></div>
      <div class="card reveal"><h3 style="font-size:17px;margin-bottom:4px">이 고객과의 기록 <span class="muted num" style="font-weight:400">${mine.length}</span></h3>${V.histList(mine)}</div>
    </section>`;
  };
  V.after.customer = (a, root) => V.bindGo(root);

  /* ── 공통: 결과 기록 ───────────────────────── */
  const logger = (label = '이 터치의 결과를 남겨 주세요') => `
    <section class="section bezel gold-edge reveal" id="logger"><div class="core">
      <div class="eyebrow">Log</div><h2 style="font-size:20px;margin:6px 0 18px">${label}</h2>
      <div class="result-row" id="results">${Object.entries(TC.RESULTS).map(([k, r]) => `<button class="result" data-r="${k}">${ic(r.icon)}${r.label}</button>`).join('')}</div>
      <textarea class="input mt-16" id="memo" placeholder="고객 반응, 다음에 기억할 것 (예: 오후 3시 이후 통화 선호)" style="min-height:96px"></textarea>
      <div class="row between wrap gap-12 mt-16"><span class="small muted" id="methodNow"></span>
        <button class="btn btn-gold" id="saveLog">기록 남기기<b class="exp-chip" id="logExp" hidden></b><span class="ico">${ic('solar:check-read-linear')}</span></button></div>
    </div></section>`;

  function bindLogger(root, c, step, getMethod) {
    let result = null;
    const upd = () => { $('#methodNow', root).innerHTML = `${ic('solar:tag-linear', 'class="gold"')} 방법: ${TC.METHODS[getMethod()]?.label || '-'}`; };
    const exp = () => {   // 받을 경험치를 버튼에 미리 보여 줌 (처음 기록할 때만)
      const g = window.TC?.touchAward ? TC.touchAward({ cid: c.id, step, result }, Store.touches()) : [];
      const n = g.reduce((a, x) => a + x.n, 0), el = $('#logExp', root);
      el.hidden = !n; el.textContent = '+' + n + ' EXP';
    };
    upd(); exp(); root.addEventListener('methodchange', upd);
    $('#results', root).addEventListener('click', e => { const b = e.target.closest('.result'); if (!b) return; result = b.dataset.r; $$('#results .result', root).forEach(x => x.classList.toggle('on', x === b)); exp(); });
    $('#saveLog', root).addEventListener('click', () => {
      if (!result) { toast('결과를 하나 골라 주세요', 'solar:danger-triangle-linear'); $('#results').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      Store.addTouch({ cid: c.id, step, method: getMethod(), result, memo: $('#memo', root).value.trim() });
      toast(`${step}단계 기록을 남겼어요`, 'solar:medal-star-linear');
      location.hash = '#/customer/' + c.id;
    });
  }

  const head = (c, step, title, sub) => `
    <a class="back" href="#/customer/${c.id}">${ic('solar:alt-arrow-left-linear')}${esc(c.name)} 고객</a>
    <div class="eyebrow reveal">Step ${step} of 5</div>
    <h1 class="hero-title reveal">${title}</h1><p class="lead reveal">${sub}</p>`;

  /* 문구 서랍(TC_MSGS, msgs.js) — 섞어 두고 '다른 문구' 누를 때마다 다음 것을 꺼냄 (한 바퀴 돌기 전엔 안 겹침) */
  const MSGS = () => window.TC_MSGS || {};
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const deck = (pool, fallback) => {
    const list = shuffle((Array.isArray(pool) && pool.length ? pool : [fallback]).filter(Boolean));
    return { list, at: 0, get text() { return this.list[this.at % this.list.length] || ''; }, next() { this.at++; } };
  };
  const cur = (m) => m.d ? m.d.text : m.text;
  const poolSize = (texts) => texts.reduce((n, m) => n + (m.d ? m.d.list.length : 1), 0);
  const seasonOf = (d = new Date()) => ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][d.getMonth()];
  const S1 = ['formal', 'light', 'warm', 'review'];
  const step1Texts = (band, k) => ((k.sms || {})[band] || []).map((m, i) => ({ title: m.title, d: deck(MSGS().step1?.[band]?.[S1[i]], m.text) }));
  const rerollBtn = (id = 'reroll') => `<button type="button" class="btn btn-ghost sm plain reroll" id="${id}">${ic('solar:refresh-linear')} 다른 문구 보기</button>`;
  const spin = (btn, box) => {
    btn?.classList.remove('go'); void btn?.offsetWidth; btn?.classList.add('go');
    box?.classList.remove('swap'); void box?.offsetWidth; box?.classList.add('swap');
  };

  const msgBlock = (texts, c, me) => `
    <div class="bento mt-24">
      <div class="span-7 stack gap-12" id="msgList">
        <div class="row between reroll-row"><span class="small muted">문구 <b class="gold">${poolSize(texts)}</b>개 준비 · 누를 때마다 새 문구</span>${rerollBtn()}</div>${texts.map((m, i) => `
        <div class="msg-card reveal ${i === 0 ? 'sel' : ''}" data-i="${i}"><div class="label"><span>${esc(m.title)}</span><span class="check">${ic('solar:check-read-linear')}</span></div><div class="msg">${esc(TC.fill(cur(m), c, me))}</div></div>`).join('')}</div>
      <div class="span-5 reveal"><div style="position:sticky;top:100px" class="stack gap-16">
        <div class="phone-preview"><div class="screen"><div class="to">받는 사람 · ${esc(c.name)} ${esc(c.phone || '')}</div><div class="bubble" id="bubble"></div></div></div>
        <textarea class="input" id="msgEdit" aria-label="보낼 문구 고치기"></textarea>
        <div class="grid-2" style="gap:10px"><button class="btn btn-kakao plain" id="kakaoMsg">${ic('simple-icons:kakaotalk')} 카톡으로 보내기</button><a class="btn btn-gold plain" id="sendMsg" href="#">${ic('solar:chat-round-dots-linear')} 문자 앱 열기</a></div>
        <button class="btn btn-ghost plain block" id="copyMsg">${ic('solar:copy-linear')} 문구만 복사</button>
      </div></div>
    </div>`;

  function bindMsg(root, c, texts, extra = () => '') {
    const me = Store.me;
    let i = 0;
    const set = () => { const t = TC.fill(cur(texts[i]), c, me) + extra(); $('#msgEdit', root).value = t; sync(); };
    const sync = () => { const v = $('#msgEdit', root).value; $('#bubble', root).textContent = v; $('#sendMsg', root).href = smsHref(c.phone, v); };
    const paint = () => $$('#msgList .msg-card', root).forEach((card, j) => { card.querySelector('.msg').textContent = TC.fill(cur(texts[j]), c, me); });
    $('#reroll', root)?.addEventListener('click', e => {
      texts.forEach(m => m.d?.next()); paint(); set();
      spin(e.currentTarget, $('#msgList', root)); $('#bubble', root).classList.remove('swap'); void $('#bubble', root).offsetWidth; $('#bubble', root).classList.add('swap');
    });
    $('#msgList', root).addEventListener('click', e => { const card = e.target.closest('.msg-card'); if (!card) return; i = +card.dataset.i; $$('#msgList .msg-card', root).forEach(x => x.classList.toggle('sel', x === card)); set(); });
    paint();
    $('#msgEdit', root).addEventListener('input', sync);
    $('#copyMsg', root).addEventListener('click', () => copy($('#msgEdit', root).value));
    $('#kakaoMsg', root).addEventListener('click', () => UI.kakao($('#msgEdit', root).value));
    set();
    return set;
  }

  // 4·5단계 문구 한 장: '다른 문구 보기'로 바꾸면 카톡·복사·문자 버튼도 같이 바뀜
  function bindOne(root, c, pool, fallback) {
    const box = $('#oneMsg', root); if (!box) return;
    const d = deck(pool, fallback), core = box.closest('.core');
    const paint = () => {
      const t = TC.fill(d.text, c, Store.me);
      box.textContent = t;
      core.querySelectorAll('[data-kakao]').forEach(b => { b.dataset.kakao = t; });
      core.querySelectorAll('[data-copy]').forEach(b => { b.dataset.copy = t; });
      core.querySelectorAll('[data-sms]').forEach(a => { a.href = smsHref(c.phone, t); });
    };
    paint();
    $('#reroll1', root)?.addEventListener('click', e => { d.next(); paint(); spin(e.currentTarget, box); });
  }

  // 2단계 문자: 1차가 통화였으면 '감사' 먼저, 아니면 '다시 인사' 먼저
  function followTexts(prev, band) {
    const all = (TC.FOLLOW.texts || []).map(t => ({ ...t, d: deck(MSGS().step2?.[band]?.[t.key], t.text) }));
    const first = prev?.method === 'call' && prev?.result !== 'miss' ? 'thanks' : 'again';
    return [...all.filter(t => t.key === first), ...all.filter(t => t.key !== first)];
  }

  /* ── 단계별 터치 ───────────────────────────── */
  V.touch = ([id, n]) => {
    const c = Store.customer(id); if (!c) return V.customer([id]);
    const step = +n || 1, me = Store.me, ts = Store.touches(), a = TC.analyze(c, ts), band = a.band, k = K();
    const title = ['', `${esc(c.name)} 고객님께<br><em>첫 인사</em>를 건넵니다`, `첫 인사 뒤,<br><em>한 번 더</em> 가볍게`, `이제는<br><em>마음을 전할</em> 차례`, `가입 내용<br><em>함께 점검</em> 안내`, `계절이 바뀔 때<br><em>안부</em>를 전합니다`][step];
    if (step === 1) {
      const rec = a.first.key;
      return head(c, 1, title, `라운지 분석: 이 고객은 <b class="gold">${TC.METHODS[rec].label}</b>로 시작하는 게 좋아요. ${esc(a.first.why)}`) + `
      <div class="seg mt-32 reveal" id="mode"><button data-v="sms" class="${rec === 'sms' ? 'on' : ''}">${ic('solar:chat-round-dots-linear')} 문자${rec === 'sms' ? ' · 추천' : ''}</button><button data-v="call" class="${rec === 'call' ? 'on' : ''}">${ic('solar:phone-calling-linear')} 전화${rec === 'call' ? ' · 추천' : ''}</button></div>
      <div id="pane-sms" ${rec === 'sms' ? '' : 'hidden'}>
        <div class="row wrap gap-8 mt-24 reveal"><span class="small muted">상황별 추천 문자 4가지 · 고르면 오른쪽에 바로 들어가요</span><button class="chip" id="hook">${ic('solar:add-circle-linear')} ${esc(TC.mainProduct(c))} 한 줄 덧붙이기</button></div>
        ${msgBlock(step1Texts(band, k), c, me)}
      </div>
      <div id="pane-call" ${rec === 'call' ? '' : 'hidden'}>${callPane(c, me, band, k)}</div>
      ${logger()}`;
    }
    if (step === 2) {
      const prev = ts.filter(t => t.cid === c.id && t.step === 1).sort((x, y) => y.at - x.at)[0];
      const rec = prev?.method === 'call' ? 'sms' : 'call';
      const f = TC.FOLLOW.sms;
      return head(c, 2, title, prev ? `1차는 <b class="gold">${TC.METHODS[prev.method].label}</b>로 했고 반응은 “${TC.RESULTS[prev.result].label}”이었어요. 이번엔 <b class="gold">${TC.METHODS[rec].label}</b>로 바꿔 다가가면 기억에 남아요.` : '1차 터치 기록이 아직 없어요. 1단계를 먼저 해도 좋아요.') + `
      <div class="seg mt-32 reveal" id="mode"><button data-v="sms" class="${rec === 'sms' ? 'on' : ''}">${ic('solar:chat-round-dots-linear')} 문자${rec === 'sms' ? ' · 추천' : ''}</button><button data-v="call" class="${rec === 'call' ? 'on' : ''}">${ic('solar:phone-calling-linear')} 전화${rec === 'call' ? ' · 추천' : ''}</button></div>
      <div id="pane-sms" ${rec === 'sms' ? '' : 'hidden'}>
        <div class="row wrap gap-8 mt-24 reveal"><span class="small muted">상황별 두 번째 문자 4가지 · 고르면 오른쪽에 바로 들어가요</span></div>
        ${msgBlock(followTexts(prev, band), c, me)}
      </div>
      <div id="pane-call" ${rec === 'call' ? '' : 'hidden'}>
        <div class="bezel gold-edge mt-24 reveal"><div class="core"><div class="eyebrow">Call script</div><h2 style="font-size:20px;margin:6px 0 16px">${esc(f.title)}</h2><div class="msg">${esc(TC.fill(f.text, c, me))}</div>
          <div class="row wrap gap-8 mt-16"><button class="btn btn-ghost sm plain" id="cp2">복사</button><a class="btn btn-gold sm plain" href="${telHref(c.phone)}">전화 걸기</a></div></div></div>
      </div>
      <div class="section"><div class="section-head reveal"><h2>이런 반응이 오면</h2></div>${objections(k)}</div>
      ${logger()}`;
    }
    if (step === 3) {
      return head(c, 3, title, '네 가지 방법을 이 고객의 나이·직업·거리·가입 상품으로 점수를 매겼어요. 하나를 고르면 순서와 문구가 나와요.') + `
      <div class="grid-2 mt-32" id="choices">${a.second.map((s, i) => `
        <div class="choice reveal ${i === 0 ? 'picked' : ''}" data-k="${s.key}">
          <div class="bezel ${i === 0 ? 'gold-edge' : ''}"><div class="core">
            <span class="rank">${i === 0 ? '<span class="tag solid">BEST</span>' : `<span class="tag num">${i + 1}순위</span>`}</span>
            <span class="big-ico">${ic(TC.METHODS[s.key].icon)}</span>
            <div><h3>${TC.METHODS[s.key].label}</h3><p>${esc(k.secondTouch?.[s.key]?.sub || '')}</p></div>
            <div class="score-bar"><span>적합도</span><div class="meter in"><i style="--p:${s.score / 100}"></i></div><b class="num gold">${s.score}</b></div>
            <div class="reasons">${s.reasons.map(r => `<div>${ic('solar:check-circle-linear')}${esc(r)}</div>`).join('') || '<div class="muted">기본 방법이에요</div>'}</div>
          </div></div></div>`).join('')}</div>
      <div id="detail"></div>
      ${logger()}`;
    }
    if (step === 4) {
      const talks = c.products.map(p => ({ p, t: k.productTalk?.[p] })).filter(x => x.t);
      const msg = `${TC.honor(c)}, 안녕하세요. 메리츠화재 ${TC.signer(me)}입니다.\n` + c.products.map(p => k.productHooks?.[p]).filter(Boolean).join(' ') + '\n편하실 때 말씀 주시면 맞춰서 연락드릴게요.';
      return head(c, 4, title, '보장을 새로 권하는 단계가 아니라, 이미 가입한 내용을 고객이 잘 알도록 돕는 단계예요.') + `
      <div class="seg mt-32 reveal" id="mode"><button class="on" data-v="call">전화로</button><button data-v="sms">문자로</button><button data-v="visit">만나서</button></div>
      <div class="grid-2 mt-24">${talks.map(x => `<div class="card reveal"><span class="tag gold">${esc(x.p)}</span><p class="mt-16" style="font-size:15px">${esc(x.t.point)}</p><ul class="list-dot mt-16">${x.t.check.map(q => `<li>${esc(q)}</li>`).join('')}</ul></div>`).join('')}</div>
      <div class="bezel mt-24 reveal"><div class="core"><div class="eyebrow">Message</div><div class="row between" style="margin:6px 0 14px"><h2 style="font-size:18px">점검 안내 문자</h2>${rerollBtn('reroll1')}</div><div class="msg" id="oneMsg">${esc(msg)}</div>
        <div class="row gap-8 mt-16"><button class="btn btn-kakao sm plain" data-kakao="${esc(msg)}">${ic('simple-icons:kakaotalk')} 카톡</button><button class="btn btn-ghost sm plain" data-copy="${esc(msg)}">복사</button><a class="btn btn-gold sm plain" href="${smsHref(c.phone, msg)}" data-sms>문자 앱 열기</a></div></div></div>
      ${logger()}`;
    }
    const msg = TC.fill(TC.SEASON[band], c, me);
    return head(c, 5, title, '보험 이야기 없이 안부만 전하는 연락이 “내 담당자”라는 느낌을 만듭니다.') + `
      <div class="bezel gold-edge mt-32 reveal"><div class="core"><div class="row between"><div class="eyebrow">Season's greeting</div>${rerollBtn('reroll1')}</div><div class="msg mt-16" id="oneMsg">${esc(msg)}</div>
        <div class="row wrap gap-8 mt-16"><button class="btn btn-kakao sm plain" data-kakao="${esc(msg)}">${ic('simple-icons:kakaotalk')} 카톡</button><button class="btn btn-ghost sm plain" data-copy="${esc(msg)}">복사</button><a class="btn btn-ghost sm plain" href="${smsHref(c.phone, msg)}" data-sms>문자 앱 열기</a>
          <a class="btn btn-gold sm" href="#/card/${c.id}/season">사진 안부 카드 만들기<span class="ico">${ic('solar:gallery-wide-linear')}</span></a></div></div></div>
      ${logger('안부를 전했다면 기록해 주세요')}`;
  };

  function callPane(c, me, band, k) {
    const s = (k.callScript || {})[band] || {};
    const parts = [['open', '첫 인사'], ['intro', '담당 변경 안내'], ['purpose', '연락 이유'], ['check', '가볍게 확인'], ['close', '마무리']];
    const pt = c.products.map(p => k.productTalk?.[p]).filter(Boolean)[0];
    return `
      <div class="bento mt-24">
        <div class="bezel span-8 reveal"><div class="core">
          <div class="row between"><div class="eyebrow">Call script</div><a class="btn btn-gold sm" href="${telHref(c.phone)}">전화 걸기<span class="ico">${ic('solar:phone-calling-linear')}</span></a></div>
          <div class="mt-16">${parts.map(([key, l], i) => `<div class="script-step"><span class="n">0${i + 1}</span><div><h4>${l}</h4><p class="say">${esc(TC.fill(s[key], c, me)).replace(esc(TC.honor(c)), `<mark>${esc(TC.honor(c))}</mark>`)}</p></div></div>`).join('')}</div>
        </div></div>
        <div class="span-4 stack gap-16">
          ${pt ? `<div class="card reveal"><span class="tag gold">${esc(TC.mainProduct(c))} 가입 고객</span><p class="mt-16 small">${esc(pt.point)}</p><ul class="list-dot mt-16">${pt.check.map(q => `<li>${esc(q)}</li>`).join('')}</ul></div>` : ''}
          <div class="card reveal"><h4 style="font-size:15px">통화 전 마음가짐</h4><ul class="list-dot mt-16"><li>첫 30초에 이름과 담당 변경만 분명히</li><li>상품 이야기는 고객이 먼저 물을 때</li><li>“바쁘다”면 바로 끊고 문자로 이어가기</li></ul></div>
        </div>
      </div>
      <div class="section"><div class="section-head reveal"><h2>이런 반응이 오면</h2><span class="muted small">눌러서 대답 보기</span></div>${objections(k)}</div>`;
  }

  const objections = (k) => `<div class="grid-2">${(k.objections || []).map(o => `<details class="qa reveal"><summary>“${esc(o.q)}”${ic('solar:add-circle-linear')}</summary><div class="ans">${esc(TC.fill(o.a, { name: '', products: [] }, Store.me))}</div></details>`).join('')}</div>`;

  function detail2(c, key) {
    const me = Store.me, k = K(), st = k.secondTouch?.[key] || {}, band = TC.ageBand(c.age);
    const sample = key === 'letter' ? (k.letters || {})[band] : st.sample;
    const filled = TC.fill(sample, c, me);
    const extra = key === 'gift' ? `<div class="card reveal"><h4 style="font-size:15px;margin-bottom:6px">${c.age}세 고객께 어울리는 선물</h4>${((k.giftIdeas || {})[band] || []).map(g => `<div class="gift-row">${ic('solar:gift-linear', 'class="gold"')}<div class="grow"><b>${esc(g.name)}</b><br><span>${esc(g.note)}</span></div><span class="tag">${esc(g.price)}</span></div>`).join('')}</div>` : '';
    return `
      <div class="section bento view-enter">
        <div class="span-5 stack gap-16">
          <div class="card"><span class="tag gold">${TC.METHODS[key].label}</span><p class="mt-16" style="font-size:15px">${esc(st.why || '')}</p>
            <h4 class="mt-24" style="font-size:13px;letter-spacing:.12em;color:var(--mute);font-weight:500">순서</h4><ol class="steps mt-8">${(st.steps || []).map(s => `<li>${esc(s)}</li>`).join('')}</ol>
            <h4 class="mt-24" style="font-size:13px;letter-spacing:.12em;color:var(--mute);font-weight:500">준비물</h4><ul class="list-dot mt-8">${(st.prep || []).map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>
          ${extra}
        </div>
        <div class="span-7 stack gap-16">
          <div class="eyebrow">${key === 'letter' ? 'Handwritten letter' : key === 'visit' ? 'Appointment message' : key === 'gift' ? 'Gift card' : 'What to say'}</div>
          <div class="${key === 'letter' || key === 'gift' ? 'letter' : 'msg'}">${esc(filled)}</div>
          ${key === 'letter' || key === 'gift' ? `<a class="btn btn-gold block" href="#/card/${c.id}/${key}">${key === 'letter' ? '손편지를 고급 카드로 만들기' : '선물에 넣을 카드 만들기'}<span class="ico">${ic('solar:arrow-right-linear')}</span></a>` : ''}
          <div class="row gap-8"><button class="btn btn-kakao sm plain" data-kakao="${esc(filled)}">${ic('simple-icons:kakaotalk')} 카톡</button><button class="btn btn-ghost sm plain" data-copy="${esc(filled)}">문구 복사</button>${key === 'visit' ? `<a class="btn btn-gold sm plain" href="${smsHref(c.phone, filled)}">문자로 약속 잡기</a>` : ''}</div>
          <p class="small muted">${ic('solar:info-circle-linear', 'class="gold"')} 선물·방문은 회사 기준과 고객 동의를 먼저 확인하세요.</p>
        </div>
      </div>`;
  }

  V.after.touch = ([id, n], root) => {
    const c = Store.customer(id); if (!c) return;
    const step = +n || 1;
    let method = step === 1 ? TC.analyze(c, Store.touches()).first.key : step === 3 ? TC.analyze(c, Store.touches()).second[0].key : step === 2 ? ((Store.touches().filter(t => t.cid === c.id && t.step === 1).pop()?.method === 'call') ? 'sms' : 'call') : step === 4 ? 'check' : 'season';
    const setMethod = (m) => { method = m; root.dispatchEvent(new Event('methodchange')); };
    $$('[data-copy]', root).forEach(b => b.addEventListener('click', () => copy(b.dataset.copy)));
    if (step === 1) {
      const k = K(), band = TC.ageBand(c.age);
      let hook = false;
      const setText = bindMsg(root, c, step1Texts(band, k), () => hook ? '\n' + (k.productHooks?.[TC.mainProduct(c)] || '') : '');
      $('#hook', root).addEventListener('click', e => { hook = !hook; e.currentTarget.classList.toggle('on', hook); setText(); });
      $('#mode', root).addEventListener('change', e => { $('#pane-sms', root).hidden = e.detail !== 'sms'; $('#pane-call', root).hidden = e.detail !== 'call'; setMethod(e.detail); UI.reveal(root); });
    }
    if (step === 2) {
      const prev = Store.touches().filter(t => t.cid === c.id && t.step === 1).sort((x, y) => y.at - x.at)[0];
      bindMsg(root, c, followTexts(prev, TC.ageBand(c.age)));
      $('#cp2', root)?.addEventListener('click', () => copy(TC.fill(TC.FOLLOW.sms.text, c, Store.me)));
      $('#mode', root).addEventListener('change', e => { $('#pane-sms', root).hidden = e.detail !== 'sms'; $('#pane-call', root).hidden = e.detail !== 'call'; setMethod(e.detail); UI.reveal(root); });
    }
    if (step === 3) {
      const show = (key) => { $('#detail', root).innerHTML = detail2(c, key); $$('#detail [data-copy]', root).forEach(b => b.addEventListener('click', () => copy(b.dataset.copy))); setMethod(key); };
      $('#choices', root).addEventListener('click', e => {
        const ch = e.target.closest('.choice'); if (!ch) return;
        $$('#choices .choice', root).forEach(x => { x.classList.toggle('picked', x === ch); });
        show(ch.dataset.k);
        setTimeout(() => $('#detail', root).scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
      });
      show(method);
    }
    if (step === 4) $('#mode', root).addEventListener('change', e => setMethod(e.detail === 'visit' ? 'visit' : e.detail === 'sms' ? 'sms' : 'call'));
    if (step === 4) setMethod('call');
    if (step === 4) bindOne(root, c, MSGS().step4?.[TC.ageBand(c.age)], $('#oneMsg', root)?.textContent);
    if (step === 5) bindOne(root, c, MSGS().season?.[seasonOf()]?.[TC.ageBand(c.age)], TC.SEASON[TC.ageBand(c.age)]);
    bindLogger(root, c, step, () => method);
  };

  /* ── 관리자 관제실 ─────────────────────────── */
  const mask = (n) => n.length < 2 ? n : n[0] + '*'.repeat(n.length - 2) + (n.length > 2 ? n.slice(-1) : '*');
  V.admin = () => {
    const me = Store.me;
    if (me.role !== 'admin') return `<div class="empty">${ic('solar:lock-keyhole-linear')}<p>관리자만 볼 수 있는 화면이에요.</p></div>`;
    const users = Store.users(), ok = users.filter(u => u.status === 'ok'), wait = users.filter(u => u.status === 'wait');
    const sum = (k) => ok.reduce((a, u) => a + (u[k] || 0), 0);
    const fdr = Math.round(sum('firstDone') / Math.max(1, sum('customers')) * 100);
    const active7 = ok.filter(u => u.lastSeen && Date.now() - u.lastSeen < 7 * 864e5).length;
    const branches = TC.BRANCHES.map(b => { const us = ok.filter(u => u.branch === b); const cu = us.reduce((a, u) => a + u.customers, 0); return { b, n: us.length, cu, t: us.reduce((a, u) => a + u.touches30, 0), r: cu ? us.reduce((a, u) => a + u.firstDone, 0) / cu : 0 }; });
    const label = (s) => String(s).replace(/\b(sms|call|gift|letter|policy|visit|check|season)\b/g, m => TC.METHODS[m]?.label || m);
    const feed = Store.remote ? Store.feed().slice(0, 12).map(f => ({ ...f, what: label(f.what) })) : Store.touches().sort((a, b) => b.at - a.at).slice(0, 6).map(t => ({ at: t.at, who: me.name, what: `${mask(Store.customer(t.cid)?.name || '고객')} 고객 · ${t.step}단계 ${TC.METHODS[t.method]?.label}` }))
      .concat([{ at: Date.now() - 0.1 * 864e5, who: '박도윤', what: '이관고객 3명 등록' }, { at: Date.now() - 0.05 * 864e5, who: '정하린', what: '김*수 고객 · 3단계 손편지' }, { at: Date.now() - 0.4 * 864e5, who: '김서아', what: '라운지 입장' }])
      .sort((a, b) => b.at - a.at).slice(0, 8);
    return `
    <div class="eyebrow reveal">Admin · Control room</div>
    <h1 class="hero-title reveal">라운지 <em>관제실</em></h1>
    <p class="lead reveal">누가, 언제, 얼마나 고객을 챙기고 있는지 실명 기준으로 지켜봅니다.</p>
    <section class="grid-4 mt-32">
      ${[['solar:user-check-rounded-linear', '활동 설계사', active7, `명 / ${ok.length}`, '최근 7일 접속'], ['solar:users-group-rounded-linear', '등록 이관고객', sum('customers'), '명', '승인된 설계사 합계'], ['solar:hand-heart-linear', '30일 터치', sum('touches30'), '회', '1인 평균 ' + (sum('touches30') / Math.max(1, ok.length)).toFixed(1) + '회'], ['solar:flag-2-linear', '첫 인사 완료율', fdr, '%', '전체 이관고객 기준']]
        .map(([i, k, v, u, d]) => `<div class="card stat reveal"><div class="k">${ic(i)}${k}</div><div class="v"><span data-count="${v}">0</span><small>${u}</small></div><div class="d" style="color:var(--mute)">${d}</div></div>`).join('')}
    </section>
    ${wait.length ? `<section class="section bezel gold-edge reveal"><div class="core">
      <div class="row between wrap gap-12"><div><div class="eyebrow">Pending</div><h2 style="font-size:20px;margin-top:6px">가입 승인 대기 <span class="gold num">${wait.length}</span></h2></div></div>
      <div class="stack mt-16">${wait.map(u => `<div class="c-item" style="cursor:default"><span class="avatar">${esc(u.name[0])}</span><div class="meta"><b>${esc(u.name)}</b><p>${esc(u.branch)} · 아이디 ${esc(u.id)} · 신청 ${fmtShort(u.joined)}</p></div>
        <button class="btn btn-ghost sm plain" data-st="off" data-u="${u.id}">거절</button><button class="btn btn-gold sm plain" data-st="ok" data-u="${u.id}">승인</button></div>`).join('')}</div></div></section>` : ''}
    <section class="section bento">
      <div class="bezel span-7 reveal"><div class="core">
        <div class="eyebrow">By branch</div><h2 style="font-size:20px;margin:6px 0 20px">본부별 현황</h2>
        <div class="stack gap-24">${branches.map(b => `<div><div class="row between"><b style="font-weight:600">${b.b}</b><span class="small muted num">설계사 ${b.n} · 고객 ${b.cu} · 터치 ${b.t}</span></div>
          <div class="row gap-12 mt-8"><div class="meter grow"><i style="--p:${b.r}"></i></div><span class="num gold small" style="width:40px;text-align:right">${Math.round(b.r * 100)}%</span></div></div>`).join('')}</div>
        <p class="small muted mt-24">막대 = 첫 인사 완료율</p>
      </div></div>
      <div class="bezel span-5 reveal"><div class="core">
        <div class="row between"><div><div class="eyebrow">Live</div><h2 style="font-size:20px;margin-top:6px">실시간 활동</h2></div><span class="status ok">LIVE</span></div>
        <div class="feed mt-16">${feed.map(f => `<div><time>${ago(f.at)}</time><span><b>${esc(f.who)}</b> · ${esc(f.what)}</span></div>`).join('')}</div>
      </div></div>
    </section>
    <section class="section">
      <div class="section-head reveal"><h2>설계사별 사용 현황</h2><span class="small muted">설계사를 누르면 어떤 고객에게 무엇을 했는지 모두 보여요</span></div>
      <div class="card reveal" style="padding:8px 16px"><div class="table-wrap"><table class="lux"><thead><tr><th>설계사</th><th>본부</th><th>상태</th><th>고객</th><th>30일 터치</th><th>첫 인사율</th><th>최근 접속</th><th>14일 추이</th><th></th></tr></thead><tbody>
        ${users.filter(u => u.status !== 'wait').map(u => `<tr class="tap" data-go="#/admin/user/${u.id}" style="cursor:pointer"><td><div class="row"><span class="avatar" style="width:32px;height:32px;font-size:13px">${esc(u.name[0])}</span><b style="font-weight:600">${esc(u.name)}</b>${u.id === me.id ? '<span class="tag gold">나</span>' : ''}</div></td>
          <td class="muted">${esc(u.branch)}</td><td><span class="status ${u.status}">${u.status === 'ok' ? '사용 중' : '차단'}</span></td><td>${u.customers}</td><td>${u.touches30}</td>
          <td>${u.customers ? Math.round(u.firstDone / u.customers * 100) + '%' : '-'}</td><td class="${u.lastSeen && Date.now() - u.lastSeen > 7 * 864e5 ? 'muted' : ''}">${ago(u.lastSeen)}</td>
          <td><div class="spark">${u.spark.map(v => `<i style="height:${Math.max(2, Math.min(24, v * 6))}px;opacity:${v ? 1 : .25}"></i>`).join('')}</div></td>
          <td>${u.id === me.id ? '' : `<button class="btn btn-ghost sm plain" data-st="${u.status === 'ok' ? 'off' : 'ok'}" data-u="${u.id}">${u.status === 'ok' ? '차단' : '해제'}</button>`}</td></tr>`).join('')}
      </tbody></table></div></div>
    </section>`;
  };
  let adminFetched = 0;
  V.after.admin = (a, root) => {
    if (Store.remote && Date.now() - adminFetched > 30000) {   // 관제실을 열 때마다 최신 기록으로 (30초 간격)
      adminFetched = Date.now();
      Store.refresh().then(() => { if (location.hash.startsWith('#/admin')) UI.render(); }).catch(e => toast(e.message, 'solar:danger-triangle-linear'));
    }
    $$('tr[data-go]', root).forEach(tr => tr.addEventListener('click', e => { if (!e.target.closest('[data-st]')) location.hash = tr.dataset.go; }));
    $$('[data-st]', root).forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation();
      Store.setUserStatus(b.dataset.u, b.dataset.st);
      toast(b.dataset.st === 'ok' ? '승인했어요. 이제 라운지에 입장할 수 있어요' : '이용을 막았어요', b.dataset.st === 'ok' ? 'solar:user-check-rounded-linear' : 'solar:user-block-linear');
      UI.render();
    }));
  };
})();
