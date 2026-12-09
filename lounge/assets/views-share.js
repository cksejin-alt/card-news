/* 스영툴 자료 보내고 경험치 — 보장 제안서 +50(결과 링크를 보냈을 때만) · 돈되는 정보 +20 · 마음 배달 우체통 +20
   (사용자 요청: "보장제안서 들어가서 결과지 링크까지 발송되야지 인정", "점수 배점은 보장제안서 활용이 가장 커야")
   흐름: 라운지에서 도구를 열 때 localStorage 'tc.link.v1'에 {n, cid, kind, uid, at}를 적고 주소에 ?tcl=n 을 붙임
   → 도구 쪽 lounge/link.js(스영툴 공통 sytrack.js가 ?tcl= 이 있을 때만 불러옴)가 '공유·복사·문자'를 보면 'tc.sent.v1'에 남김
   → 라운지가 그걸 보는 순간(다른 탭 저장 알림·돌아왔을 때·처음 열 때) 서버에 기록하고 +EXP.
   라운지와 도구가 같은 주소(cksejin-alt.github.io)라 저장소를 같이 씀. 고객 이름은 저장하지 않고 고객 번호(cid)만. */
(function () {
  'use strict';
  const { esc, ic } = window.UI;
  const V = window.Views;
  const LINK = 'tc.link.v1', SENT = 'tc.sent.v1', KEEP = 7 * 864e5;
  const GH = 'https://cksejin-alt.github.io';
  const TOOLS = [
    { kind: 'plan', name: '보장 제안서', icon: 'solar:shield-check-linear', path: '/plan-tool/', how: '제안서를 만들고 결과 링크까지 보내면' },
    { kind: 'money', name: '돈되는 정보', icon: 'solar:wallet-money-linear', path: '/card-news/money-weekly/send.html', how: '이번 주 정보 링크를 보내면' },
    { kind: 'postal', name: '마음 배달 우체통', icon: 'solar:mailbox-linear', path: '/card-news/message-studio/', how: '인사 카드·문구를 만들어 보내면' }
  ];
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 불가 */ } };

  // 게시본은 같은 주소의 도구로. 웹카드뉴스 폴더를 통째로 띄운 로컬 시험(/lounge/)도 같은 주소로. 그 밖(시안 서버)은 게시본 주소로
  function toolUrl(t, n) {
    const u = /github\.io$/.test(location.hostname) ? new URL(t.path, location.origin)
      : /\/lounge\//.test(location.pathname) ? new URL(t.path.replace('/card-news', ''), location.origin)
      : new URL(t.path, GH);
    u.searchParams.set('tcl', n);
    return u.href;
  }

  V.shareStrip = (c) => {
    const shares = Store.shares ? Store.shares() : [];
    const R = (TC.XP_RULES || {}).share || {};
    return `
    <section class="section reveal">
      <div class="section-head"><h2>자료 보내고 경험치 받기</h2></div>
      <div class="share-tiles">${TOOLS.map(t => {
        const done = TC.sharedThisMonth ? TC.sharedThisMonth(c.id, t.kind, shares) : false;
        return `<a class="share-tile ${t.kind === 'plan' ? 'big' : ''} ${done ? 'done' : ''}" href="#" target="_blank" rel="noopener" data-share-kind="${t.kind}" data-cid="${esc(c.id)}">
          <span class="st-ic">${ic(t.icon)}</span>
          <span class="st-tx"><b>${t.name}</b><small>${t.how}</small></span>
          <span class="st-xp">${done ? `${ic('solar:check-circle-linear')} 이번 달 보냄` : `+${R[t.kind] || 0} <i>EXP</i>`}</span></a>`;
      }).join('')}</div>
      <p class="small muted mt-8">${ic('solar:info-circle-linear', 'class="gold"')} 도구가 새 창으로 열려요. 거기서 카톡·문자로 보낸 뒤 라운지로 돌아오면 경험치가 들어와요. 경험치는 고객마다 자료별로 한 달에 한 번이에요.</p>
    </section>`;
  };

  // 타일을 누르는 순간: 이번 열기 표(n)를 남기고 도구 주소에 붙임 (기본 동작이 새 창으로 엶)
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-share-kind]'); if (!a) return;
    const t = TOOLS.find(x => x.kind === a.dataset.shareKind);
    if (!t || !Store.me?.id) { e.preventDefault(); return; }
    const n = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    write(LINK, { n, cid: a.dataset.cid, kind: t.kind, uid: Store.me.id, at: Date.now() });
    a.href = toolUrl(t, n);
  }, true);

  // 도구에서 보낸 기록을 서버에 올리고 경험치 연출
  // 도구가 보낸 건마다 'tc.sent.v1.<n>' 키로 남김 (여러 탭이 동시에 써도 안 덮어씀)
  function pending() {
    const out = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(SENT + '.')) { const x = read(k); if (x && Date.now() - x.at < KEEP) out.push({ k, ...x }); else localStorage.removeItem(k); }
      }
    } catch (e) { /* 저장소 막힘 */ }
    return out;
  }
  let busy = false;
  async function collect() {
    if (busy || !Store.session || Store.loading || !Store.addShare || !Store.me?.id) return;
    const uid = Store.me.id, mine = pending().filter(x => x.uid === uid && Store.customer(x.cid));
    if (!mine.length) return;
    busy = true;
    const gains = [];
    let first = null, last = null, failed = 0;
    for (const x of mine) {
      try {
        const aw = await Store.addShare({ cid: x.cid, kind: x.kind });
        try { localStorage.removeItem(x.k); } catch (e) { /* 저장소 막힘 */ }   // 서버 저장이 확인된 것만 지움
        if (aw.gains?.length) { first = first || aw; last = aw; gains.push(...aw.gains); }
      } catch (err) { failed++; }
    }
    if (failed) UI.toast('보낸 기록을 저장하지 못했어요. 라운지를 다시 열면 또 시도해요', 'solar:danger-triangle-linear');
    busy = false;
    if (gains.length) window.XP?.pop({ before: first.before, xp: last.xp, gains }, Store.me);
    else if (mine.length > failed) UI.toast('보낸 기록을 남겼어요 · 이번 달 경험치는 이미 받은 자료예요');
    if (/^(#\/?)?$|^#\/(home|customer\/)/.test(location.hash)) UI.render();   // 글 쓰는 화면은 다시 그리지 않음
  }
  window.addEventListener('storage', (e) => { if (e.key && e.key.startsWith(SENT + '.') && e.newValue) collect(); });
  window.addEventListener('focus', () => setTimeout(collect, 300));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(collect, 300); });
  window.addEventListener('tc:loaded', (e) => { if (!e.detail) setTimeout(collect, 600); });
  setTimeout(collect, 1500);
  window.TC = Object.assign(window.TC || {}, { collectShares: collect });
})();
