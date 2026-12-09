/* 화면 — 특별한 순간 문자 (생일·명절·쾌유·조의·보험금 지급 등 정기 1~5단계 밖의 연락)
   주소: #/moment/<고객id>/<상황키>   문구: moments-text.js(TC_MOMENT_TEXTS, GPT 협업)
   '다른 문구 보기'를 누를 때마다 섞인 순서대로 새 문구가 나옴 */
(function () {
  'use strict';
  const { $, $$, esc, ic, copy, smsHref } = window.UI;
  const V = window.Views;

  const GROUPS = [
    { title: '축하', en: 'Celebrate', items: [
      ['birthday', '생일', 'mdi:cake-variant-outline', '생일 당일 오전에 보내면 가장 반가워해요.'],
      ['wedding', '결혼', 'mdi:ring', '본인인지 자녀인지 먼저 확인하고 고쳐서 보내세요.'],
      ['baby', '출산', 'mdi:baby-carriage', '산모와 아기 건강을 먼저. 보험 이야기는 나중에.'],
      ['school', '입학·졸업', 'mdi:school-outline', '자녀 이름을 알면 한 줄 덧붙이면 좋아요.'],
      ['newstart', '승진·개업', 'mdi:rocket-launch-outline', '개업이면 화분·축하 문구를 함께 보내도 좋아요.']] },
    { title: '명절·기념일', en: 'Seasons', items: [
      ['newyear', '새해', 'mdi:party-popper', '1월 1일~3일 사이에 보내세요.'],
      ['seollal', '설', 'mdi:home-heart', '연휴 시작 하루 전쯤이 좋아요.'],
      ['chuseok', '추석', 'mdi:moon-full', '연휴 시작 하루 전쯤이 좋아요.'],
      ['yearend', '연말 감사', 'mdi:calendar-heart', '12월 중순~말, 한 해 감사 인사로.'],
      ['anniversary', '계약 기념일', 'mdi:medal-outline', '가입한 지 몇 해째인지 알면 넣어 주세요.']] },
    { title: '위로·걱정', en: 'Care', items: [
      ['recovery', '입원·수술', 'mdi:hospital-box-outline', '청구 이야기는 회복 뒤에. 먼저 안부만.'],
      ['accident', '사고 소식', 'mdi:car-emergency', '다친 곳은 없는지가 먼저예요.'],
      ['condolence', '조의', 'mdi:flower-outline', '보험 이야기는 하지 마세요. 짧을수록 좋아요.'],
      ['weather', '궂은 날씨', 'mdi:weather-lightning-rainy', '지금 날씨와 맞는 문구를 골라 보내세요.'],
      ['illness', '감기·독감철', 'mdi:thermometer', '유행 소식이 들릴 때 가볍게.']] },
    { title: '업무 안내', en: 'Service', items: [
      ['paid', '보험금 지급', 'mdi:check-decagram-outline', '금액은 회사 안내를 확인한 뒤 직접 적으세요.'],
      ['renewal', '갱신·만기', 'mdi:autorenew', '새 상품 권유가 아니라 내용 확인 안내예요.'],
      ['unpaid', '보험료 미납', 'mdi:credit-card-clock-outline', '계좌번호·금액은 문자로 묻지 마세요.'],
      ['moved', '이사', 'mdi:truck-outline', '새 주소는 통화로 확인해 바꿔 드리세요.'],
      ['reconnect', '오랜만 안부', 'mdi:account-clock-outline', '연락이 뜸했던 고객께 부담 없이.'],
      ['referral', '소개 감사', 'mdi:handshake-outline', '소개받은 분 이야기는 쓰지 마세요.'],
      ['reply', '답장 감사', 'mdi:message-reply-text-outline', '답장을 받은 날 바로 보내면 좋아요.']] }
  ];
  const ALL = GROUPS.flatMap(g => g.items.map(([key, label, icon, tip]) => ({ key, label, icon, tip })));
  const byKey = (k) => ALL.find(x => x.key === k);

  // 지금 시기에 맞는 상황 추천 (달 기준, 명절은 대략적인 달)
  function suggest(d = new Date()) {
    const m = d.getMonth() + 1;
    const s = { 12: ['yearend', 'newyear', 'weather', 'illness'], 1: ['newyear', 'seollal', 'weather', 'illness'], 2: ['seollal', 'school'],
      3: ['school', 'newstart'], 4: ['newstart', 'moved'], 5: ['wedding', 'reconnect'], 6: ['weather', 'reconnect'], 7: ['weather'], 8: ['weather', 'chuseok'],
      9: ['chuseok', 'reconnect'], 10: ['chuseok', 'wedding'], 11: ['illness', 'yearend'] }[m] || [];
    return [...new Set([...s, 'birthday'])].slice(0, 4);
  }

  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const pool = (key, c) => ((window.TC_MOMENT_TEXTS || {})[key] || {})[TC.ageBand(c.age)] || [];

  // 고객 화면에 들어가는 작은 칸
  V.momentStrip = (c) => `
    <section class="section reveal">
      <div class="section-head"><h2>특별한 순간에 한마디</h2><a class="muted small" href="#/moment/${c.id}">상황 ${ALL.length}가지 모두 보기 ${ic('solar:alt-arrow-right-linear')}</a></div>
      <div class="chips">${suggest().map(byKey).filter(Boolean).map(x => `<a class="chip" href="#/moment/${c.id}/${x.key}">${ic(x.icon)} ${esc(x.label)}</a>`).join('')}
        <a class="chip" href="#/moment/${c.id}">${ic('solar:menu-dots-linear')} 다른 상황</a></div>
    </section>`;

  V.moment = ([id, key]) => {
    const c = Store.customer(id);
    if (!c) return `<div class="empty">${ic('solar:user-cross-linear')}<p>고객을 찾을 수 없어요.</p><a class="btn btn-ghost plain mt-16" href="#/customers">목록으로</a></div>`;
    const cur = byKey(key) || byKey(suggest()[0]);
    const rec = suggest();
    return `
    <a class="back" href="#/customer/${c.id}">${ic('solar:alt-arrow-left-linear')}${esc(c.name)} 고객</a>
    <div class="eyebrow reveal">Special moments</div>
    <h1 class="hero-title reveal">특별한 순간,<br><em>먼저 건네는</em> 한마디</h1>
    <p class="lead reveal">정해진 터치 말고도 고객의 기쁜 일·힘든 일에 먼저 연락하면 “내 담당자”로 기억됩니다. 상황을 고르면 ${esc(c.name)} 고객님께 맞는 문구가 나와요.</p>
    <div class="moment-groups mt-32">${GROUPS.map(g => `
      <div class="moment-group reveal"><div class="eyebrow">${g.en}</div><h3>${g.title}</h3>
        <div class="chips mt-8">${g.items.map(([k, label, icon]) => `<button type="button" class="chip ${k === cur.key ? 'on' : ''}" data-k="${k}">${ic(icon)} ${esc(label)}${rec.includes(k) ? '<b class="rec-dot" aria-label="지금 추천"></b>' : ''}</button>`).join('')}</div></div>`).join('')}
    </div>
    <div class="bento mt-32">
      <div class="span-7 stack gap-12">
        <div class="bezel gold-edge reveal"><div class="core">
          <div class="row between wrap gap-8"><div><div class="eyebrow">Message</div><h2 style="font-size:20px;margin-top:6px" id="mTitle"></h2></div>
            <button type="button" class="btn btn-ghost sm plain reroll" id="mReroll">${ic('solar:refresh-linear')} 다른 문구 보기</button></div>
          <div class="msg mt-16" id="mMsg"></div>
          <p class="small muted mt-16" id="mTip"></p>
          <p class="small muted mt-8">문구 <b class="gold" id="mN">0</b>개 준비 · 누를 때마다 새 문구</p>
        </div></div>
      </div>
      <div class="span-5 reveal"><div style="position:sticky;top:100px" class="stack gap-16">
        <div class="phone-preview"><div class="screen"><div class="to">받는 사람 · ${esc(c.name)} ${esc(c.phone || '')}</div><div class="bubble" id="bubble"></div></div></div>
        <textarea class="input" id="msgEdit" aria-label="보낼 문구 고치기"></textarea>
        <div class="grid-2" style="gap:10px"><button class="btn btn-kakao plain" id="kakaoMsg">${ic('simple-icons:kakaotalk')} 카톡으로 보내기</button><a class="btn btn-gold plain" id="sendMsg" href="#">${ic('solar:chat-round-dots-linear')} 문자 앱 열기</a></div>
        <button class="btn btn-ghost plain block" id="copyMsg">${ic('solar:copy-linear')} 문구만 복사</button>
      </div></div>
    </div>`;
  };

  V.after.moment = ([id, key], root) => {
    const c = Store.customer(id); if (!c) return;
    const me = Store.me;
    let cur = byKey(key) || byKey(suggest()[0]), list = [], at = 0;
    const sync = () => { const v = $('#msgEdit', root).value; $('#bubble', root).textContent = v; $('#sendMsg', root).href = smsHref(c.phone, v); };
    const paint = () => {
      const t = list.length ? TC.fill(list[at % list.length], c, me) : '이 상황의 문구를 준비하는 중이에요. 잠시 뒤 다시 열어 주세요.';
      $('#mMsg', root).textContent = t; $('#msgEdit', root).value = t; sync();
    };
    const pick = (k) => {
      cur = byKey(k); list = shuffle(pool(k, c)); at = 0;
      $$('.moment-groups .chip', root).forEach(b => b.classList.toggle('on', b.dataset.k === k));
      $('#mTitle', root).textContent = cur.label + ' 문자';
      $('#mTip', root).innerHTML = `${ic('solar:lightbulb-minimalistic-linear', 'class="gold"')} ${esc(cur.tip)}`;
      $('#mN', root).textContent = list.length;
      paint();
      history.replaceState(null, '', `#/moment/${c.id}/${k}`);   // 새로고침해도 같은 상황 유지 (화면은 다시 안 그림)
    };
    const anim = (el) => { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); };
    $('.moment-groups', root).addEventListener('click', e => {
      const b = e.target.closest('.chip[data-k]'); if (!b) return;
      pick(b.dataset.k); anim($('#mMsg', root));
      if (matchMedia('(max-width: 900px)').matches) $('#mMsg', root).scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    $('#mReroll', root).addEventListener('click', e => {
      at++; paint();
      const btn = e.currentTarget; btn.classList.remove('go'); void btn.offsetWidth; btn.classList.add('go');
      anim($('#mMsg', root)); anim($('#bubble', root));
    });
    $('#msgEdit', root).addEventListener('input', sync);
    $('#copyMsg', root).addEventListener('click', () => copy($('#msgEdit', root).value));
    $('#kakaoMsg', root).addEventListener('click', () => UI.kakao($('#msgEdit', root).value));
    pick(cur.key);
  };
})();
