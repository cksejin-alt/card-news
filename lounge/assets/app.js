/* 앱 뼈대 — 라우터·공통 부품·터치감(햅틱·빛 번짐)·등장 모션 */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const ic = (name, extra = '') => `<iconify-icon icon="${name}" ${extra}></iconify-icon>`;
  const WD = ['일', '월', '화', '수', '목', '금', '토'];
  const fmtDate = (d) => { d = new Date(d); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WD[d.getDay()]})`; };
  const fmtShort = (d) => { d = new Date(d); return `${d.getMonth() + 1}.${String(d.getDate()).padStart(2, '0')}`; };
  const ago = (ms) => {
    if (!ms) return '접속 기록 없음';
    const m = Math.round((Date.now() - ms) / 6e4);
    if (m < 2) return '방금 전'; if (m < 60) return `${m}분 전`;
    const h = Math.round(m / 60); if (h < 24) return `${h}시간 전`;
    return `${Math.round(h / 24)}일 전`;
  };
  const won = (n) => n ? `월 ${Math.round(n / 1000).toLocaleString()}천원` : '-';
  const greet = () => { const h = new Date().getHours(); return h < 11 ? '좋은 아침입니다' : h < 17 ? '좋은 오후입니다' : '편안한 저녁입니다'; };

  /* ── 전화번호 자동 하이픈: 01029851010 → 010-2985-1010 ── */
  function fmtPhone(s) {
    const d = String(s || '').replace(/\D/g, '').slice(0, 11);
    if (!d) return '';
    if (d.startsWith('02')) return d.length <= 2 ? d : d.length <= 5 ? `${d.slice(0, 2)}-${d.slice(2)}` : d.length <= 9 ? `${d.slice(0, 2)}-${d.slice(2, 5)}-${d.slice(5)}` : `${d.slice(0, 2)}-${d.slice(2, 6)}-${d.slice(6, 10)}`;
    if (d.length <= 3) return d;
    if (d.length <= 7) return `${d.slice(0, 3)}-${d.slice(3)}`;
    if (d.length === 10) return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
    return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
  }
  // 전화번호 칸(inputmode="tel")은 적는 동안 자동으로 하이픈이 들어감
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.matches || !el.matches('input[inputmode="tel"]')) return;
    const f = fmtPhone(el.value);
    if (f !== el.value) { el.value = f; el.dispatchEvent(new Event('input', { bubbles: true })); }
  });

  /* ── 터치감: 진동 + 금빛 번짐 ─────────────────── */
  const PRESSABLE = '.btn,.tap,.chip,.choice,.result,.c-item,.dock a,.icon-btn,.msg-card,.seg button';
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest(PRESSABLE);
    if (!el) return;
    if (navigator.vibrate) { try { navigator.vibrate(6); } catch (_) { /* 지원 안 함 */ } }
    const host = el.matches('.choice') ? el.querySelector('.core') || el : el;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    if (getComputedStyle(host).overflow !== 'hidden') host.style.overflow = 'hidden';
    const r = host.getBoundingClientRect();
    const dot = document.createElement('span');
    dot.className = 'ripple';
    dot.style.left = (e.clientX - r.left) + 'px';
    dot.style.top = (e.clientY - r.top) + 'px';
    host.appendChild(dot);
    setTimeout(() => dot.remove(), 800);
  }, { passive: true });

  /* ── 등장 모션 ─────────────────────────────── */
  let io;
  function reveal(root) {
    io?.disconnect();
    io = new IntersectionObserver((ents) => ents.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal', root).forEach((el, i) => { if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', Math.min(i, 8)); io.observe(el); });
  }

  /* ── 토스트·시트 ───────────────────────────── */
  let toastTimer;
  function toast(msg, icon = 'solar:check-circle-bold') {
    const t = $('#toast');
    t.innerHTML = ic(icon) + esc(msg);
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }
  function sheet(html) {
    const s = $('#sheet'), sc = $('#scrim');
    s.innerHTML = '<div class="grip"></div>' + html;
    requestAnimationFrame(() => { s.classList.add('show'); sc.classList.add('show'); });
    initSegs(s);
    return s;
  }
  function closeSheet() { $('#sheet').classList.remove('show'); $('#scrim').classList.remove('show'); }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); toast('복사했어요. 붙여넣기만 하세요'); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('복사했어요'); } catch (_) { toast('복사가 막혀 있어요. 길게 눌러 복사해 주세요', 'solar:danger-triangle-linear'); }
      ta.remove();
    }
  }
  // 카톡으로 보내기: 폰에서는 공유 창(카카오톡 → 친구 선택), PC에서는 복사 후 붙여넣기 안내
  async function kakao(text) {
    let copied = false;
    try { await navigator.clipboard.writeText(text); copied = true; } catch (e) { /* 복사 막힘 */ }
    const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (navigator.share && mobile) {
      try { await navigator.share({ text }); Store.event?.('copy', '카톡 공유'); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    toast(copied ? '문구를 복사했어요. 카카오톡 대화창에 붙여넣기 하세요' : '이 기기에서는 바로 보낼 수 없어요. 문구를 길게 눌러 복사해 주세요', copied ? 'simple-icons:kakaotalk' : 'solar:danger-triangle-linear');
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-kakao]'); if (b) kakao(b.dataset.kakao); });

  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent);
  const smsHref = (phone, body) => `sms:${(phone || '').replace(/[^0-9]/g, '')}${isIOS ? '&' : '?'}body=${encodeURIComponent(body)}`;
  const telHref = (phone) => `tel:${(phone || '').replace(/[^0-9]/g, '')}`;

  /* ── 세그먼트 컨트롤 (금색 손잡이가 미끄러짐) ─── */
  function placeThumb(seg) {
    const on = seg.querySelector('button.on'); const th = seg.querySelector('.thumb');
    if (!on || !th) return;
    th.style.width = on.offsetWidth + 'px';
    th.style.transform = `translateX(${on.offsetLeft - 4}px)`;
    th.style.left = '4px';
  }
  function initSegs(root) {
    $$('.seg', root).forEach(seg => {
      if (!seg.querySelector('.thumb')) seg.insertAdjacentHTML('afterbegin', '<span class="thumb"></span>');
      requestAnimationFrame(() => placeThumb(seg));
      seg.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        seg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
        placeThumb(seg);
        seg.dispatchEvent(new CustomEvent('change', { detail: b.dataset.v }));
      });
    });
  }
  window.addEventListener('resize', () => $$('.seg').forEach(placeThumb));

  /* ── 숫자 올라가기 ─────────────────────────── */
  function countUp(root) {
    $$('[data-count]', root).forEach(el => {
      const to = +el.dataset.count, dur = 1400, t0 = performance.now();
      const step = (t) => { const p = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - p, 4); el.textContent = Math.round(to * e).toLocaleString(); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  /* ── 뼈대: 위 막대 + 아래 독 ────────────────── */
  function chrome(route) {
    const me = Store.me;
    const items = [['home', '라운지', 'solar:home-angle-2-linear'], ['customers', '고객', 'solar:users-group-two-rounded-linear'], ['add', '', 'solar:add-circle-linear'], ['activity', '내 기록', 'solar:chart-square-linear']];
    if (me.role === 'admin') items.push(['admin', '관리', 'solar:crown-minimalistic-linear']);
    const top = (route === 'customer' || route === 'touch' || route === 'card' || route === 'moment') ? 'customers' : route;
    return `
    <header class="topbar">
      <a class="brand" href="#/home" aria-label="라운지 홈">
        <span class="monogram">T</span>
        <span><div class="brand-name">Transfer <b>Lounge</b></div><div class="brand-sub">이관고객 케어 라운지</div></span>
      </a>
      ${Store.remote ? '' : '<span class="demo-pill">시안 · 가상 데이터</span>'}
      <button class="me-chip" id="meChip" aria-label="내 정보">
        <span class="who">${esc(me.name)} 님<small>${esc(me.branch)}</small></span>
        <span class="avatar vip">${esc(me.name.slice(0, 1))}</span>
      </button>
    </header>
    <nav class="dock" aria-label="주 메뉴">
      ${items.map(([r, label, icon]) => r === 'add'
        ? `<a href="#/add" class="plus ${top === 'add' ? 'on' : ''}" aria-label="고객 등록, 최대 ${window.TC?.XP_RULES ? TC.XP_RULES.customer + TC.XP_RULES.complete : 70} 경험치">${ic(icon)}<b class="plus-exp">+${window.TC?.XP_RULES ? TC.XP_RULES.customer + TC.XP_RULES.complete : 70}</b></a>`
        : `<a href="#/${r}" class="${top === r ? 'on' : ''}">${ic(icon)}<span>${label}</span></a>`).join('')}
    </nav>`;
  }

  function meSheet() {
    const me = Store.me;
    sheet(`
      <div class="row gap-16"><span class="avatar lg vip">${esc(me.name.slice(0, 1))}</span>
        <div><div class="eyebrow">Member</div><h3 style="font-size:22px;margin-top:4px">${esc(me.name)} 님</h3><p class="muted small">${esc(me.branch)} · 아이디 ${esc(me.id)}</p></div></div>
      <div class="divider"></div>
      <div class="eyebrow">My signature</div>
      <h3 style="font-size:18px;margin:6px 0 4px">고객에게 보낼 때 내 이름</h3>
      <p class="muted small">한 번 정해 두면 문자·전화 스크립트·손편지·카드 서명에 모두 자동으로 들어가요.</p>
      <div class="stack gap-16 mt-16">
        <div class="field"><label>보여 줄 이름</label><input class="input" id="pName" value="${esc(me.signName || me.name)}" placeholder="예) 최세진"></div>
        <div class="field"><label>직급</label>
          <div class="chips" id="pTitles">${TC.TITLES.map(t => `<button type="button" class="chip ${me.title === t ? 'on' : ''}" data-t="${t}">${t}</button>`).join('')}</div>
          <input class="input mt-8" id="pTitle" value="${esc(me.title || '')}" placeholder="직접 입력 (예: 수석 팀장) · 비우면 직급 없이"></div>
        <div class="field"><label>휴대폰</label><input class="input" id="pPhone" value="${esc(me.phone || '')}" placeholder="010-0000-0000" inputmode="tel"></div>
        <div class="key-hint" id="pPreview"></div>
        <button class="btn btn-gold block" id="pSave">저장하기<span class="ico">${ic('solar:check-read-linear')}</span></button>
      </div>
      <div class="divider"></div>
      <div class="stack gap-8">
        ${Store.remote ? '' : `<button class="btn btn-ghost block" id="resetDemo">가상 데이터 처음 상태로<span class="ico">${ic('solar:restart-linear')}</span></button>`}
        <button class="btn btn-ghost block" id="logout">라운지 나가기<span class="ico">${ic('solar:logout-2-linear')}</span></button>
      </div>`);
    const val = () => ({ signName: $('#pName').value.trim(), title: $('#pTitle').value.trim(), phone: fmtPhone($('#pPhone').value) });
    const preview = () => { const v = val(); $('#pPreview').innerHTML = `${ic('solar:pen-new-round-linear')} 예시: “안녕하세요, 메리츠화재 ${esc(me.branch)}의 <b>${esc(TC.signer({ ...me, ...v }))}</b>입니다.”`; };
    ['#pName', '#pTitle', '#pPhone'].forEach(s => $(s).addEventListener('input', () => {
      if (s === '#pTitle') $$('#pTitles .chip').forEach(c => c.classList.toggle('on', c.dataset.t === $('#pTitle').value.trim()));
      preview();
    }));
    $('#pTitles').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return;
      const on = !b.classList.contains('on'); $$('#pTitles .chip').forEach(c => c.classList.toggle('on', on && c === b));
      $('#pTitle').value = on ? b.dataset.t : ''; preview(); });
    preview();
    $('#pSave').onclick = () => {
      const v = val(); if (!v.signName) { toast('보여 줄 이름을 적어 주세요', 'solar:danger-triangle-linear'); return; }
      Store.setMe(v); closeSheet(); toast('저장했어요. 이제 모든 문구에 들어가요'); render();
    };
    // 스영툴 주소에선 스영툴 로그아웃까지 (라운지만 나가면 바로 다시 자동 입장되므로)
    $('#logout').onclick = () => { closeSheet(); Store.logout(); if (Store.ssoHost) location.href = '/api/logout'; else location.hash = '#/login'; };
    $('#resetDemo') && ($('#resetDemo').onclick = () => { Store.reset(); closeSheet(); toast('처음 상태로 돌렸어요'); render(); });
  }

  /* ── 라우터 ────────────────────────────────── */
  function parse() {
    const parts = (location.hash.replace(/^#\/?/, '') || 'home').split('/');
    return { name: parts[0] || 'home', args: parts.slice(1) };
  }
  function render() {
    const app = $('#app');
    const r = parse();
    if (!Store.session && r.name !== 'login') { location.replace('#/login'); return; }
    const V = window.Views;
    const fn = V[r.name] || V.home;
    if (r.name === 'login') { app.innerHTML = fn(r.args); }
    else { app.innerHTML = chrome(r.name) + `<main class="shell view-enter">${fn(r.args)}</main>`; $('#meChip').onclick = meSheet; }
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    initSegs(app);
    reveal(app);
    countUp(app);
    V.after?.[r.name]?.(r.args, app);
    if (r.name !== 'login') setTimeout(daily, 400);
  }
  window.addEventListener('hashchange', render);
  // 뒤에서 받아 온 고객 정보로 화면 다시 그리기 (글 쓰는 중인 화면은 건드리지 않음)
  // 하루 한 번: 입장하면 경험치 팡팡팡
  let dailyDone = false;
  function daily() {
    if (dailyDone || !Store.session || Store.loading || !Store.checkin || !window.XP) return;
    const today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), key = 'tc.xpShown.' + (Store.me.id || '');
    let shown = ''; try { shown = localStorage.getItem(key) || ''; } catch (e) { shown = ''; }
    if (shown === today) return;   // 이 기기에서 오늘 이미 봤음 (경험치 자체는 서버가 하루 한 번만 줌)
    dailyDone = true;
    Store.checkin().then(r => {
      try { localStorage.setItem(key, today); } catch (e) { /* 저장 불가 */ }
      if (r && r.gains?.length) { XP.show(r, Store.me); if (parse().name === 'home') setTimeout(render, 200); }
    }).catch(() => { dailyDone = false; });
  }
  window.addEventListener('tc:loaded', (e) => {
    if (!e.detail) setTimeout(daily, 300);
    if (e.detail) { if (location.hash !== '#/login') location.hash = '#/login'; else render(); setTimeout(() => { const m = document.getElementById('loginMsg'); if (m) { m.hidden = false; m.textContent = e.detail; } }, 50); return; }
    if (['home', 'customers', 'activity', 'admin', 'customer', 'moment'].includes(parse().name)) render();
  });
  document.addEventListener('DOMContentLoaded', async () => {
    $('#scrim').addEventListener('click', closeSheet);
    await Store.boot();
    render();
  });

  window.UI = { fmtPhone, kakao, $, $$, esc, ic, fmtDate, fmtShort, ago, won, greet, toast, sheet, closeSheet, copy, smsHref, telHref, initSegs, reveal, countUp, render };
})();
