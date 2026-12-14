/* 화면 1 — 입장(로그인)·라운지 홈·고객 목록·고객 등록·내 기록 */
(function () {
  'use strict';
  const { $, $$, esc, ic, fmtDate, fmtShort, greet, toast, render } = window.UI;
  const V = window.Views = window.Views || {};
  V.after = V.after || {};
  const DAY = 864e5;

  /* ── 공통 계산 ─────────────────────────────── */
  function stats() {
    const cs = Store.customers(), ts = Store.touches();
    const t0 = TC.startOf(new Date()).getTime();
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
    const month = ts.filter(t => t.at >= monthStart);
    const answered = ts.filter(t => t.result === 'good' || t.result === 'ok').length;
    const week = Array.from({ length: 7 }, (_, i) => {
      const s = t0 - (6 - i) * DAY;
      return { d: new Date(s), n: ts.filter(t => t.at >= s && t.at < s + DAY).length, today: i === 6 };
    });
    let streak = 0;
    for (let i = 0; i < 60; i++) { const s = t0 - i * DAY; if (ts.some(t => t.at >= s && t.at < s + DAY)) streak++; else if (i > 0) break; }
    const firstDone = cs.filter(c => ts.some(t => t.cid === c.id && t.step === 1)).length;
    const stage = [0, 0, 0, 0, 0, 0];
    cs.forEach(c => { stage[new Set(ts.filter(t => t.cid === c.id).map(t => t.step)).size]++; });
    const due = cs.map(c => ({ c, n: TC.nextStep(c, ts) })).filter(x => x.n && x.n.diff <= 2).sort((a, b) => a.n.diff - b.n.diff);
    return { cs, ts, month, rate: ts.length ? Math.round(answered / ts.length * 100) : 0, week, streak, firstDone, stage, due };
  }
  V.stats = stats;

  const ring = (pct, size = 136, label = '') => {
    const r = size / 2 - 8, L = 2 * Math.PI * r;
    return `<div class="ring" style="width:${size}px;height:${size}px">
      <svg width="${size}" height="${size}"><defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#A8844A"/><stop offset="1" stop-color="#EBD5A4"/></linearGradient></defs>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="7"/>
      <circle class="fg" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="url(#rg)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L}" data-off="${L * (1 - pct / 100)}"/></svg>
      <div class="center"><div><b><span data-count="${pct}">0</span><span style="font-size:.5em">%</span></b><small>${label}</small></div></div></div>`;
  };
  const animateRings = (root) => requestAnimationFrame(() => setTimeout(() => $$('circle.fg', root).forEach(c => { c.style.strokeDashoffset = c.dataset.off; }), 120));
  V.ring = ring; V.animateRings = animateRings;

  const custRow = (c, n) => `
    <div class="c-item" data-go="#/customer/${c.id}">
      <span class="avatar">${esc(c.name[0])}</span>
      <div class="meta"><div class="row gap-8"><b>${esc(c.name)}</b><span class="due ${n.dueClass}">${n.dueText}</span></div>
        <p>${n.n}단계 · ${esc(n.title)} · ${esc(c.products.join(', '))}</p></div>
      ${ic('solar:alt-arrow-right-linear', 'class="go"')}
    </div>`;

  function bindGo(root) { $$('[data-go]', root).forEach(el => el.addEventListener('click', () => { location.hash = el.dataset.go; })); }

  /* ── 입장 (로그인 / 가입 신청) ──────────────── */
  V.login = () => `
  <section class="entrance">
    <div class="art">
      <svg class="deco" viewBox="0 0 600 600" aria-hidden="true"><defs><linearGradient id="gg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#EBD5A4" stop-opacity=".9"/><stop offset="1" stop-color="#A8844A" stop-opacity=".15"/></linearGradient></defs>
        <g class="spin" fill="none" stroke="url(#gg)" stroke-width=".7">${Array.from({ length: 24 }, (_, i) => `<ellipse cx="300" cy="300" rx="270" ry="90" transform="rotate(${i * 7.5} 300 300)"/>`).join('')}</g>
        <g class="spin2" fill="none" stroke="url(#gg)" stroke-width=".6"><circle cx="300" cy="300" r="200"/><circle cx="300" cy="300" r="140" stroke-dasharray="2 6"/><circle cx="300" cy="300" r="60"/></g></svg>
      <div style="position:relative;z-index:1" class="reveal">
        <div class="row gap-12"><span class="monogram" style="width:40px;height:40px;font-size:22px">T</span><span class="brand-name" style="font-size:22px">Transfer <b>Lounge</b></span></div>
      </div>
      <div style="position:relative;z-index:1">
        <div class="eyebrow reveal">Members only</div>
        <h1 class="welcome reveal" style="margin-top:18px">Welcome to<br>the <i>Lounge</i></h1>
        <p class="lead reveal mt-24" style="max-width:420px">이관받은 고객 한 분 한 분을<br>VIP처럼 맞이하는 방법을 안내해 드립니다.</p>
      </div>
      <p class="fineprint reveal" style="position:relative;z-index:1">이 라운지는 승인된 설계사만 실명으로 이용합니다.<br>이용 기록은 관리자에게 공유됩니다.</p>
    </div>
    <div class="panel">
      ${Store.ssoHost ? `<div class="login-box reveal" id="ssoBox">
        <div class="eyebrow">Sytool member</div>
        <h2 style="font-size:22px;margin-top:8px">스영툴 계정으로 입장하는 중…</h2>
        <p class="muted mt-8" style="line-height:1.6">따로 가입할 필요 없어요. 스영툴에 로그인한 사번으로 바로 들어가요.</p>
        <p class="key-hint mt-16" id="ssoMsg" hidden></p>
        <button class="btn btn-gold block mt-16" type="button" id="ssoRetry" hidden>다시 입장하기</button>
        <a class="btn btn-ghost plain block mt-8" href="/login?next=%2Flounge%2F" id="ssoLogin" hidden>스영툴 로그인하러 가기</a>
      </div>` : ''}
      <div class="login-box reveal" ${Store.ssoHost ? 'hidden' : ''}>
        <div class="seg full" id="loginMode"><button class="on" data-v="in">입장하기</button><button data-v="join">가입 신청</button></div>
        <form id="loginForm" class="stack gap-16 mt-32" autocomplete="on">
          <div class="field"><label>소속 본부</label><select class="input" name="branch" required>${TC.BRANCHES.map(b => `<option>${b}</option>`).join('')}</select></div>
          <div class="field"><label>실명</label><input class="input" name="name" placeholder="예) 하윤서" required autocomplete="name"></div>
          <div class="field"><label>아이디</label><input class="input" name="id" placeholder="영문·숫자 4자 이상" required minlength="4" autocomplete="username"></div>
          <div class="field"><label>비밀번호</label><input class="input" name="pw" type="password" placeholder="6자 이상" required minlength="${Store.remote ? 6 : 4}" autocomplete="current-password"></div>
          <div class="field join-only" hidden><label>휴대폰 (카드·문자 서명에 들어가요)</label><input class="input" name="phone" placeholder="010-0000-0000" inputmode="tel" autocomplete="tel"></div>
          <div class="key-hint join-only" hidden>${ic('solar:shield-keyhole-linear')}가입 신청 후 관리자가 승인하면 입장할 수 있어요.</div>
          <p class="key-hint" id="loginMsg" hidden></p>
          <button class="btn btn-gold block mt-8" type="submit" id="goBtn"><span id="goLabel">라운지 입장</span><span class="ico">${ic('solar:arrow-right-linear')}</span></button>
          <p class="fineprint" style="text-align:center">${Store.remote ? '본부·실명·아이디·비밀번호가 모두 맞아야 입장할 수 있어요.' : '시안 단계라 아무 값이나 넣으면 들어가져요.'}</p>
        </form>
      </div>
    </div>
  </section>`;

  V.after.login = (a, root) => {
    if (Store.ssoHost) {   // 스영툴 주소: 입장권으로 바로 입장, 안 되면 이유 + 예전 라운지 로그인 칸도 열어 줌
      const go = async () => {
        $('#ssoRetry', root).hidden = true; $('#ssoLogin', root).hidden = true; $('#ssoMsg', root).hidden = true;
        try { await Store.sso(); location.hash = '#/home'; }
        catch (err) {
          $('#ssoBox h2', root).textContent = '스영툴로 바로 입장하지 못했어요';
          const m = $('#ssoMsg', root); m.hidden = false;
          m.textContent = err.message + ' · 예전 라운지 아이디가 있으면 아래에서 입장할 수 있어요.';
          $('#ssoRetry', root).hidden = false; $('#ssoLogin', root).hidden = false;
          $$('.login-box[hidden]', root).forEach(b => { b.hidden = false; });
        }
      };
      $('#ssoRetry', root).addEventListener('click', go);
      go();
    }
    let mode = 'in';
    $('#loginMode', root).addEventListener('change', (e) => {
      mode = e.detail;
      $('#goLabel').textContent = mode === 'in' ? '라운지 입장' : '가입 신청 보내기';
      $$('.join-only', root).forEach(el => { el.hidden = mode === 'in'; });
    });
    const msg = (text) => { const m = $('#loginMsg', root); m.hidden = !text; m.textContent = text || ''; };
    const enterDoor = (then) => {
      const door = $('#door'); door.classList.add('close');
      setTimeout(() => { then(); location.hash = '#/home'; setTimeout(() => door.classList.remove('close'), 250); }, 950);
    };
    $('#loginForm', root).addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const v = { branch: f.get('branch'), name: f.get('name').trim(), id: f.get('id').trim().toLowerCase(), pw: f.get('pw'), phone: (f.get('phone') || '').trim() };
      msg('');
      if (!Store.remote) {
        if (mode === 'join') { toast('가입 신청을 보냈어요. 승인되면 알려드릴게요', 'solar:letter-unread-linear'); return; }
        enterDoor(() => Store.login(v.branch, v.name, v.id));
        return;
      }
      const btn = $('#goBtn', root); btn.disabled = true; const label = $('#goLabel').textContent; $('#goLabel').textContent = '확인 중…';
      try {
        if (mode === 'join') {
          const r = await Store.register(v);
          if (r.status === 'ok') { msg('관리자 아이디라 바로 승인됐어요. 이제 입장하기를 누르세요.'); }
          else { msg('가입 신청을 보냈어요. 관리자가 승인하면 입장할 수 있어요.'); }
          e.target.pw.value = '';
        } else {
          // 문은 바로 열고, 아이디·비번 확인과 고객 정보는 뒤에서 (틀리면 입장 화면으로 돌아옴)
          const door = $('#door'); door.classList.add('close');
          Store.loginRemote(v).catch(() => {});
          setTimeout(() => { location.hash = '#/home'; door.classList.remove('close'); }, 380);
        }
      } catch (err) { msg(err.message); }
      finally { btn.disabled = false; $('#goLabel').textContent = label; }
    });
  };

  /* ── 라운지 홈 ─────────────────────────────── */
  V.home = () => {
    const s = stats(), me = Store.me;
    const todayN = s.due.filter(x => x.n.diff <= 0).length;
    const maxW = Math.max(3, ...s.week.map(w => w.n));
    const methods = Object.entries(TC.METHODS).map(([k, m]) => ({ k, m, n: s.ts.filter(t => t.method === k).length })).filter(x => x.n).sort((a, b) => b.n - a.n);
    const recent = s.ts.slice().sort((a, b) => b.at - a.at).slice(0, 5);
    return `
    <section>
      ${window.XP && me.id ? (() => { const xp = me.xp || 0, lv = TC.levelOf(xp), t = TC.tierOf(lv); return `
      <a class="lv-strip reveal" href="levels.html" aria-label="내 멤버십 레벨">${TC.medal(lv, 64, { lite: true })}
        <span class="lv-txt"><span class="lv-k">${t.en} Membership</span><b>${t.name} Lv.${lv}</b><span class="lv-bar"><i style="width:${TC.progressOf(xp) * 100}%"></i></span><span class="lv-n">${xp} EXP · ${lv >= TC.LEVEL_MAX ? '최고 레벨' : '다음 레벨까지 ' + TC.levelInfo(xp).left}</span></span></a>
      ${lv < TC.LEVEL_MAX ? (() => { const need = TC.levelInfo(xp).left, per = TC.XP_RULES.customer + TC.XP_RULES.complete, k = Math.max(1, Math.ceil(need / per)); return `
      <a class="tempt tempt-home reveal" href="#/add"><span class="tempt-big">+<b>${per}</b><small>EXP</small></span>
        <span class="tempt-txt"><b>고객 ${k}명만 등록하면 Lv.${lv + 1}!</b><span class="small">이관고객 한 분 = 최대 +${per} EXP · 지금 바로 모시기</span></span>${ic('solar:arrow-right-linear', 'class="tempt-go"')}</a>`; })() : ''}`; })() : ''}
      <div class="eyebrow reveal">${fmtDate(new Date())} · Concierge</div>
      <h1 class="hero-title reveal">${esc(me.name)} 님, ${greet()}.<br>${Store.loading ? '고객 정보를 <em>불러오는 중</em>이에요…' : `오늘 <em>${todayN}분의 고객</em>이 기다리고 있어요.`}</h1>
      <p class="lead reveal">이관고객은 첫 30일이 관계의 전부를 정합니다. 라운지가 순서와 말을 준비해 두었어요.</p>
      <div class="row wrap gap-8 mt-24 reveal"><a class="btn btn-ghost" href="#/card/-/free">카드 스튜디오 · 그림 300여 장<span class="ico">${ic('solar:gallery-wide-linear')}</span></a></div>
    </section>

    <section class="bento mt-32">
      <div class="bezel gold-edge span-8 reveal"><div class="core">
        <div class="row between"><div><div class="eyebrow">Today</div><h2 style="font-size:22px;margin-top:6px">오늘의 컨시어지</h2></div>
          <a class="btn btn-ghost sm" href="#/customers">전체 고객<span class="ico">${ic('solar:arrow-right-linear')}</span></a></div>
        <div class="concierge mt-16">${Store.loading ? `<div class="empty">${ic('solar:hourglass-line-linear')}<p>잠시만요, 고객 정보를 가져오고 있어요…</p></div>` : s.due.length ? s.due.slice(0, 5).map(x => custRow(x.c, x.n)).join('') : `<div class="empty">${ic('solar:cup-hot-linear')}<p>오늘은 챙길 고객이 없어요. 여유로운 하루 되세요.</p></div>`}</div>
      </div></div>
      <div class="bezel span-4 reveal"><div class="core stack gap-16" style="justify-content:space-between">
        <div><div class="eyebrow">First touch</div><h2 style="font-size:20px;margin-top:6px">첫 인사 완료율</h2></div>
        <div class="row gap-16">${ring(Math.round(s.firstDone / Math.max(1, s.cs.length) * 100), 128, 'DONE')}
          <div class="legend">${[['1차 전', 0], ['진행 중', 1], ['관계 유지', 5]].map(([l, k], i) => {
            const n = k === 1 ? s.stage.slice(1, 5).reduce((a, b) => a + b, 0) : s.stage[k];
            return `<div><i style="background:${['rgba(255,255,255,.15)', '#A8844A', '#EBD5A4'][i]}"></i>${l}<b>${n}</b></div>`; }).join('')}</div></div>
        <p class="small muted">${s.cs.length - s.firstDone}분은 아직 첫 인사 전이에요.</p>
      </div></div>
    </section>

    <section class="grid-4 mt-24">
      ${[['solar:users-group-rounded-linear', '담당 이관고객', s.cs.length, '명', `이번 달 +${s.cs.filter(c => c.createdAt >= Date.now() - 30 * DAY).length}명`],
         ['solar:hand-heart-linear', '이번 달 터치', s.month.length, '회', '하루 평균 ' + (s.month.length / Math.max(1, new Date().getDate())).toFixed(1) + '회'],
         ['solar:chat-round-check-linear', '응답률', s.rate, '%', '반갑게+연락 닿음'],
         ['solar:fire-linear', '연속 활동', s.streak, '일', s.streak ? '흐름이 좋아요' : '오늘 한 분부터']]
        .map(([i, k, v, u, d]) => `<div class="card stat reveal"><div class="k">${ic(i)}${k}</div><div class="v"><span data-count="${v}">0</span><small>${u}</small></div><div class="d">${d}</div></div>`).join('')}
    </section>

    <section class="section bento">
      <div class="bezel span-7 reveal"><div class="core">
        <div class="row between"><div><div class="eyebrow">This week</div><h2 style="font-size:20px;margin-top:6px">이번 주 터치</h2></div><span class="tag gold num">${s.week.reduce((a, w) => a + w.n, 0)}회</span></div>
        <div class="bars mt-16">${s.week.map((w, i) => `<div class="b ${w.today ? 'today' : ''}"><em>${w.n || ''}</em><i style="--i:${i};height:${Math.max(4, w.n / maxW * 100)}%"></i><span>${w.today ? '오늘' : ['일', '월', '화', '수', '목', '금', '토'][w.d.getDay()]}</span></div>`).join('')}</div>
      </div></div>
      <div class="bezel span-5 reveal"><div class="core">
        <div class="eyebrow">Method</div><h2 style="font-size:20px;margin:6px 0 18px">어떤 방법으로 다가갔나</h2>
        <div class="stack gap-16">${methods.slice(0, 5).map(x => `<div><div class="row between small"><span class="row gap-8">${ic(x.m.icon, 'class="gold"')}${x.m.label}</span><b class="num">${x.n}</b></div><div class="meter mt-8"><i style="--p:${x.n / methods[0].n}"></i></div></div>`).join('')}</div>
      </div></div>
    </section>

    <section class="section">
      <div class="section-head reveal"><h2>최근 기록</h2><a class="more" href="#/activity">내 기록 전체 ${ic('solar:alt-arrow-right-linear')}</a></div>
      <div class="card reveal" style="padding:8px 22px">${histList(recent)}</div>
    </section>`;
  };
  V.after.home = (a, root) => { bindGo(root); animateRings(root); };

  function histList(list) {
    if (!list.length) return `<div class="empty">${ic('solar:notebook-linear')}<p>아직 기록이 없어요.</p></div>`;
    return `<div class="hist">${list.map(t => {
      const c = Store.customer(t.cid) || { name: '?' }; const m = TC.METHODS[t.method] || {}; const r = TC.RESULTS[t.result] || {};
      return `<div class="hist-item tap" data-go="#/customer/${t.cid}" style="border-radius:0"><span class="i">${ic(m.icon)}</span>
        <div><b>${esc(c.name)} · ${t.step}단계 ${esc(m.label)}</b><p>${r.label ? `<span class="tag ${r.tone}" style="margin-right:6px">${r.label}</span>` : ''}${esc(t.memo || '')}</p></div>
        <time>${fmtShort(t.at)}</time></div>`; }).join('')}</div>`;
  }
  V.histList = histList;

  /* ── 고객 목록 ─────────────────────────────── */
  const FILTERS = [['all', '전체'], ['due', '오늘 할 일'], ['new', '첫 인사 전'], ['doing', '진행 중'], ['keep', '관계 유지']];
  let filter = 'all', query = '';
  function custCards() {
    const ts = Store.touches();
    const list = Store.customers().map(c => {
      const steps = new Set(ts.filter(t => t.cid === c.id).map(t => t.step)).size;
      return { c, steps, n: TC.nextStep(c, ts), a: TC.analyze(c, ts) };
    }).filter(x => {
      if (query && !(x.c.name + x.c.region + x.c.job + x.c.products.join()).includes(query)) return false;
      if (filter === 'due') return x.n && x.n.diff <= 0;
      if (filter === 'new') return x.steps === 0;
      if (filter === 'doing') return x.steps > 0 && x.steps < 5;
      if (filter === 'keep') return x.steps === 5;
      return true;
    }).sort((a, b) => (a.n?.diff ?? 999) - (b.n?.diff ?? 999));
    if (!list.length) return `<div class="empty span-12">${ic('solar:minimalistic-magnifier-linear')}<p>조건에 맞는 고객이 없어요.</p></div>`;
    return list.map((x, i) => `
      <div class="card tap cust reveal" style="--d:${Math.min(i, 8)}" data-go="#/customer/${x.c.id}">
        <div class="top"><span class="avatar ${x.steps === 5 ? 'vip' : ''}">${esc(x.c.name[0])}</span>
          <div class="grow"><div class="name">${esc(x.c.name)} <span class="muted small" style="font-weight:400">${x.c.age}세 · ${x.c.gender === 'M' ? '남' : '여'}</span></div><div class="sub">${esc(x.c.region)} · ${esc(x.c.job)}</div></div>
          ${x.n ? `<span class="due ${x.n.dueClass}">${x.n.dueText}</span>` : `<span class="tag solid">VIP</span>`}</div>
        <div class="chips" style="gap:6px">${x.c.products.map(p => `<span class="tag">${esc(p)}</span>`).join('')}<span class="tag gold">${esc(x.a.persona.title)}</span></div>
        <div class="stage-dots">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= x.steps ? 'done' : k === x.steps + 1 ? 'now' : ''}"></i>`).join('')}</div>
        <div class="next">${ic(x.n ? 'solar:flag-2-linear' : 'solar:crown-minimalistic-linear')}${x.n ? `다음 · ${esc(x.n.title)}` : '모든 단계 완료 · 관계 유지 중'}</div>
      </div>`).join('');
  }
  V.customers = () => {
    const ts = Store.touches(), cs = Store.customers();
    const count = (k) => cs.filter(c => { const s = new Set(ts.filter(t => t.cid === c.id).map(t => t.step)).size; const n = TC.nextStep(c, ts);
      return k === 'all' ? true : k === 'due' ? n && n.diff <= 0 : k === 'new' ? s === 0 : k === 'doing' ? s > 0 && s < 5 : s === 5; }).length;
    return `
    <section class="row between wrap gap-16">
      <div><div class="eyebrow reveal">My clients</div><h1 class="hero-title reveal" style="margin-bottom:0">나의 이관고객 <span class="serif gold" style="font-weight:500">${cs.length}</span></h1></div>
      <a class="btn btn-gold reveal" href="#/add">새 고객 등록<span class="ico">${ic('solar:add-circle-linear')}</span></a>
    </section>
    <div class="row wrap gap-12 mt-32 reveal">
      <div style="position:relative;flex:1;min-width:220px"><input class="input" id="q" placeholder="이름·지역·직업·상품으로 찾기" value="${esc(query)}" style="padding-left:48px">${ic('solar:minimalistic-magnifier-linear', 'style="position:absolute;left:18px;top:17px;font-size:20px;color:var(--gold)"')}</div>
    </div>
    <div class="chips mt-16 reveal" id="filters">${FILTERS.map(([k, l]) => `<button class="chip ${filter === k ? 'on' : ''}" data-f="${k}">${l}<span class="n num">${count(k)}</span></button>`).join('')}</div>
    <div class="grid-3 mt-24" id="custGrid">${custCards()}</div>`;
  };
  V.after.customers = (a, root) => {
    const grid = $('#custGrid', root);
    const redraw = () => { grid.innerHTML = custCards(); bindGo(grid); UI.reveal(grid); };
    bindGo(root);
    $('#q', root).addEventListener('input', (e) => { query = e.target.value.trim(); redraw(); });
    $('#filters', root).addEventListener('click', (e) => {
      const b = e.target.closest('[data-f]'); if (!b) return;
      filter = b.dataset.f; $$('#filters .chip', root).forEach(x => x.classList.toggle('on', x === b)); redraw();
    });
  };

  /* ── 고객 등록 ─────────────────────────────── */
  V.add = () => `
    <a class="back" href="#/customers">${ic('solar:alt-arrow-left-linear')}고객 목록</a>
    <div class="eyebrow reveal">New client</div>
    <h1 class="hero-title reveal">이관고객을 <em>라운지에 모십니다</em></h1>
    <p class="lead reveal">입력하신 정보로 고객 유형을 읽고, 첫 인사부터 90일 뒤까지 접근 순서를 바로 짜 드려요.</p>
    <div class="tempt mt-24 reveal" id="tempt">
      <span class="tempt-big">+<b id="temptN">${TC.XP_RULES ? TC.XP_RULES.customer : 50}</b><small>EXP</small></span>
      <span class="tempt-txt"><b>이관고객 한 분 등록할 때마다</b>
        <span class="tempt-chips"><i class="on">등록 +${TC.XP_RULES?.customer || 50}</i><i id="bonusChip">휴대폰·주소까지 채우면 +${TC.XP_RULES?.complete || 20}</i></span></span>
    </div>
    <form id="addForm" class="bezel gold-edge mt-24 reveal"><div class="core">
      <div class="form-grid">
        <div class="field"><label>고객 이름 *</label><input class="input" name="name" required placeholder="예) 김하늘"></div>
        <div class="field"><label>성별</label><div class="seg full" id="g"><button type="button" class="on" data-v="F">여성</button><button type="button" data-v="M">남성</button></div></div>
        <div class="field"><label>나이 *</label><input class="input" name="age" type="number" min="1" max="110" required placeholder="예) 45" inputmode="numeric"></div>
        <div class="field"><label>휴대폰</label><input class="input" name="phone" placeholder="010-0000-0000" inputmode="tel"></div>
        <div class="field"><label>사는 곳 *</label><select class="input" name="region">${TC.REGIONS.map(r => `<option>${r}</option>`).join('')}</select></div>
        <div class="field"><label>이관일</label><input class="input" name="transferDate" type="date" value="${new Date().toISOString().slice(0, 10)}"></div>
        <div class="field full"><label>주소</label><input class="input" name="address" placeholder="동·읍까지만 적어도 충분해요"></div>
        <div class="field full"><label>직업 *</label><div class="chips" id="jobs">${TC.JOBS.filter(j => j !== '기타').map((j, i) => `<button type="button" class="chip ${i === 0 ? 'on' : ''}" data-v="${j}">${j}</button>`).join('')}<button type="button" class="chip" data-v="__other">${ic('solar:pen-new-round-linear')} 직접 입력</button></div>
          <div id="jobOtherWrap" hidden><input class="input mt-8" id="jobOther" maxlength="20" placeholder="예) 미용실 운영, 간호사, 화물 운송, 프리랜서"><p class="small muted mt-8" id="jobHint"></p></div></div>
        <div class="field full"><label>가입한 상품 * (여러 개 선택)</label><div class="chips" id="prods">${TC.PRODUCTS.map(p => `<button type="button" class="chip" data-v="${p}">${p}</button>`).join('')}</div></div>
        <div class="field"><label>월 보험료 (원)</label><input class="input" name="premium" type="number" inputmode="numeric" placeholder="예) 120000"></div>
        <div class="field"><label>메모</label><input class="input" name="memo" placeholder="전 담당자 메모, 특이사항"></div>
      </div>
      <div class="row between wrap gap-12 mt-32"><p class="small muted">${ic('solar:lock-keyhole-minimalistic-linear', 'class="gold"')} 고객 정보는 본인과 관리자만 볼 수 있어요.</p>
        <button class="btn btn-gold" type="submit">등록하고 <b class="exp-chip" id="submitExp">+${TC.XP_RULES?.customer || 50} EXP</b> 받기<span class="ico">${ic('solar:stars-minimalistic-linear')}</span></button></div>
    </div></form>`;
  V.after.add = (a, root) => {
    let gender = 'F';
    $('#g', root).addEventListener('change', e => { gender = e.detail; });
    $('#jobs', root).addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      $$('#jobs .chip', root).forEach(x => x.classList.toggle('on', x === b));
      const other = b.dataset.v === '__other';
      $('#jobOtherWrap', root).hidden = !other;
      if (other) setTimeout(() => $('#jobOther', root).focus(), 50);
    });
    $('#jobOther', root).addEventListener('input', e => {
      const v = e.target.value.trim();
      $('#jobHint', root).innerHTML = v ? `${ic('solar:stars-minimalistic-linear', 'class="gold"')} 분석할 때는 <b class="gold">${esc(TC.jobGroup(v))}</b> 고객으로 보고 추천해요` : '';
    });
    $('#prods', root).addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) b.classList.toggle('on'); });
    const bonus = () => {   // 휴대폰·주소를 채우면 보너스가 켜짐
      const f = $('#addForm', root), g = TC.customerAward ? TC.customerAward({ phone: f.phone.value.trim(), address: f.address.value.trim() }, Store.customers().filter(c => !c.owner || c.owner === Store.me.id)) : [];
      const n = g.reduce((a, x) => a + x.n, 0), full = g.length > 1;
      $('#bonusChip', root).classList.toggle('on', full);
      $('#temptN', root).textContent = n; $('#submitExp', root).textContent = '+' + n + ' EXP';
      $('#tempt', root).classList.toggle('full', full); $('#tempt', root).classList.toggle('none', !n);
    };
    ['phone', 'address'].forEach(k => $('#addForm', root)[k].addEventListener('input', bonus)); bonus();
    $('#addForm', root).addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(e.target);
      const products = $$('#prods .chip.on', root).map(b => b.dataset.v);
      if (!products.length) { toast('가입한 상품을 하나 이상 골라 주세요', 'solar:danger-triangle-linear'); return; }
      const jobSel = $('#jobs .chip.on', root).dataset.v;
      const job = jobSel === '__other' ? $('#jobOther', root).value.trim() : jobSel;
      if (!job) { toast('직업을 적어 주세요', 'solar:danger-triangle-linear'); $('#jobOther', root).focus(); return; }
      const id = Store.addCustomer({
        name: f.get('name').trim(), gender, age: +f.get('age'), phone: UI.fmtPhone(f.get('phone')), region: f.get('region'),
        address: f.get('address').trim(), job, products, premium: +f.get('premium') || 0,
        transferDate: f.get('transferDate') || new Date().toISOString().slice(0, 10), memo: f.get('memo').trim()
      });
      location.hash = '#/customer/' + id;
    });
  };

  /* ── 내 기록 (개인 대시보드) ────────────────── */
  V.activity = () => {
    const s = stats();
    const t0 = TC.startOf(new Date()).getTime();
    const days = Array.from({ length: 35 }, (_, i) => { const st = t0 - (34 - i) * DAY; return { d: new Date(st), n: s.ts.filter(t => t.at >= st && t.at < st + DAY).length }; });
    const res = Object.entries(TC.RESULTS).map(([k, r]) => ({ r, n: s.ts.filter(t => t.result === k).length }));
    const top = s.cs.map(c => ({ c, n: s.ts.filter(t => t.cid === c.id).length })).sort((a, b) => b.n - a.n).slice(0, 5);
    const quiet = s.cs.map(c => ({ c, last: Math.max(0, ...s.ts.filter(t => t.cid === c.id).map(t => t.at)) })).filter(x => !x.last || Date.now() - x.last > 14 * DAY).slice(0, 5);
    return `
    <div class="eyebrow reveal">My record</div>
    <h1 class="hero-title reveal">${esc(Store.me.name)} 님이 <em>챙긴 시간들</em></h1>
    <p class="lead reveal">누구를, 얼마나, 어떻게 터치했는지 한눈에 보여 드려요.</p>
    <section class="grid-4 mt-32">
      ${[['누적 터치', s.ts.length, '회'], ['이번 달', s.month.length, '회'], ['응답률', s.rate, '%'], ['관계 유지 고객', s.stage[5], '명']].map(([k, v, u]) => `<div class="card stat reveal"><div class="k">${k}</div><div class="v"><span data-count="${v}">0</span><small>${u}</small></div></div>`).join('')}
    </section>
    <section class="section bento">
      <div class="bezel span-7 reveal"><div class="core">
        <div class="eyebrow">Last 5 weeks</div><h2 style="font-size:20px;margin:6px 0 18px">활동 달력</h2>
        <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px">${days.map(d => `<div title="${fmtShort(d.d)} · ${d.n}회" style="aspect-ratio:1;border-radius:8px;background:${d.n ? `rgba(216,184,120,${Math.min(.95, .2 + d.n * .25)})` : 'rgba(255,255,255,.04)'};box-shadow:0 0 0 1px var(--line) inset"></div>`).join('')}</div>
        <div class="row gap-8 mt-16 small muted">적음 ${[.04, .3, .55, .8].map(o => `<i style="width:14px;height:14px;border-radius:4px;background:${o < .1 ? 'rgba(255,255,255,.04)' : `rgba(216,184,120,${o})`}"></i>`).join('')} 많음</div>
      </div></div>
      <div class="bezel span-5 reveal"><div class="core">
        <div class="eyebrow">Response</div><h2 style="font-size:20px;margin:6px 0 18px">고객 반응</h2>
        <div class="stack gap-16">${res.map(x => `<div><div class="row between small"><span class="row gap-8">${ic(x.r.icon, 'class="gold"')}${x.r.label}</span><b class="num">${x.n}</b></div><div class="meter mt-8"><i style="--p:${x.n / Math.max(1, s.ts.length)}"></i></div></div>`).join('')}</div>
      </div></div>
    </section>
    <section class="section grid-2">
      <div class="card reveal"><h3 style="font-size:17px;margin-bottom:8px">가장 자주 챙긴 고객</h3>${top.map((x, i) => `<div class="c-item" data-go="#/customer/${x.c.id}"><span class="serif gold" style="font-size:22px;width:22px">${i + 1}</span><span class="avatar">${esc(x.c.name[0])}</span><div class="meta"><b>${esc(x.c.name)}</b><p>${esc(x.c.region)} · ${esc(x.c.job)}</p></div><span class="tag gold num">${x.n}회</span></div>`).join('')}</div>
      <div class="card reveal"><h3 style="font-size:17px;margin-bottom:8px">2주 넘게 연락이 없는 고객</h3>${quiet.length ? quiet.map(x => `<div class="c-item" data-go="#/customer/${x.c.id}"><span class="avatar">${esc(x.c.name[0])}</span><div class="meta"><b>${esc(x.c.name)}</b><p>${x.last ? `마지막 연락 ${fmtShort(x.last)}` : '아직 첫 인사 전'}</p></div>${ic('solar:alt-arrow-right-linear', 'class="go"')}</div>`).join('') : `<div class="empty">${ic('solar:medal-ribbons-star-linear')}<p>모든 고객과 2주 안에 연락했어요.</p></div>`}</div>
    </section>
    <section class="section"><div class="section-head reveal"><h2>전체 기록</h2></div><div class="card reveal" style="padding:8px 22px">${histList(s.ts.slice().sort((a, b) => b.at - a.at).slice(0, 20))}</div></section>`;
  };
  V.after.activity = (a, root) => bindGo(root);
  V.bindGo = bindGo;
})();
