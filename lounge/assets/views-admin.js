/* 관리자 — ① 설계사 상세 기록 (#/admin/user/<아이디>)  ② 전체 고객 보기·다른 설계사에게 이관 (#/admin/customers[/<보낼 설계사>]) */
(function () {
  'use strict';
  const { $, $$, esc, ic, fmtShort, ago, toast, sheet, closeSheet } = window.UI;
  const V = window.Views;
  const baseView = V.admin, baseAfter = V.after.admin;
  const ACT = { login: '라운지 입장', register: '가입', addCustomer: '고객 등록', addTouch: '터치 기록', setStatus: '계정 관리', reassign: '고객 이관', 'card-save': '카드 저장', 'card-share': '카드 보내기', copy: '문구 복사', open: '열람', share: '자료 보냄', opened: '고객 열람' };
  const label = (s) => String(s).replace(/\b(sms|call|gift|letter|policy|visit|check|season)\b/g, m => TC.METHODS[m]?.label || m);
  const time = (ms) => { const d = new Date(ms); return `${fmtShort(d)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const lastTouchCell = (last) => last ? `${TC.METHODS[last.method]?.label} · <span class="tag ${TC.RESULTS[last.result]?.tone || ''}">${TC.RESULTS[last.result]?.label}</span> <span class="muted">${fmtShort(last.at)}</span>` : '<span class="due late">아직 없음</span>';
  const dots = (n) => `<div class="stage-dots" style="width:90px">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= n ? 'done' : ''}"></i>`).join('')}</div>`;
  const loading = `<div class="empty">${ic('solar:hourglass-line-linear')}<p>기록을 불러오는 중이에요…</p></div>`;
  const failBox = (e) => `<div class="empty">${ic('solar:danger-triangle-linear')}<p>${esc(e.message)}</p></div>`;

  V.admin = (args) => {
    if (Store.me.role !== 'admin') return baseView(args);
    if (args[0] === 'user') return `<a class="back" href="#/admin">${ic('solar:alt-arrow-left-linear')}관제실</a><div id="fcDetail">${loading}</div>`;
    if (args[0] === 'customers') return `<a class="back" href="#/admin">${ic('solar:alt-arrow-left-linear')}관제실</a><div id="allCust">${loading}</div>`;
    return baseView(args).replace('<section class="grid-4 mt-32">',
      `<div class="row wrap gap-8 mt-24 reveal"><a class="btn btn-gold" href="#/admin/customers">전체 고객 보기 · 다른 설계사에게 이관<span class="ico">${ic('solar:users-group-two-rounded-linear')}</span></a></div><section class="grid-4 mt-32">`);
  };

  V.after.admin = (args, root) => {
    if (args[0] === 'user') return loadDetail(args[1], root);
    if (args[0] === 'customers') return loadAll(args[1], root);
    return baseAfter(args, root);
  };

  /* ── ① 설계사 상세 ─────────────────────────── */
  function loadDetail(uid, root) {
    Store.adminUser(uid).then(d => {
      const box = $('#fcDetail', root); if (!box) return;
      box.innerHTML = detail(d); UI.reveal(box); UI.countUp(box);
      $$('[data-cust]', box).forEach(row => row.addEventListener('click', () => {
        const h = $('#hist-' + row.dataset.cust, box); if (h) h.hidden = !h.hidden;
      }));
      $('#fcFilter', box)?.addEventListener('input', e => {
        const q = e.target.value.trim();
        $$('[data-cust]', box).forEach(r => { r.hidden = !!q && !r.dataset.text.includes(q); if (r.hidden) { const h = $('#hist-' + r.dataset.cust, box); if (h) h.hidden = true; } });
      });
    }).catch(e => { const box = $('#fcDetail', root); if (box) box.innerHTML = failBox(e); });
  }

  function detail(d) {
    const u = d.user || {}, cs = d.customers || [], ts = (d.touches || []).slice().sort((a, b) => b.at - a.at);
    const names = { ...(d.names || {}), ...Object.fromEntries(cs.map(c => [c.id, c.name])) };
    const answered = ts.filter(t => t.result === 'good' || t.result === 'ok').length;
    const firstDone = cs.filter(c => ts.some(t => t.cid === c.id && t.step === 1)).length;
    const t30 = ts.filter(t => t.at >= Date.now() - 30 * 864e5).length;
    const tl = ts.map(t => ({ at: t.at, icon: TC.METHODS[t.method]?.icon, html: `<b>${esc(names[t.cid] || '이관된 고객')}</b> 고객 · ${t.step}단계 <span class="gold">${TC.METHODS[t.method]?.label || t.method}</span> · <span class="tag ${TC.RESULTS[t.result]?.tone || ''}">${TC.RESULTS[t.result]?.label || ''}</span>${t.memo ? `<br><span class="muted">“${esc(t.memo)}”</span>` : ''}` }))
      .concat((d.logs || []).filter(l => l.action !== 'addTouch').map(l => ({ at: l.at, icon: l.action === 'login' ? 'solar:login-3-linear' : l.action.startsWith('card') ? 'solar:gallery-wide-linear' : l.action === 'addCustomer' ? 'solar:user-plus-linear' : 'solar:document-text-linear', html: `${ACT[l.action] || l.action}${l.detail ? ` · <span class="muted">${esc(label(l.detail))}</span>` : ''}` })))
      .sort((a, b) => b.at - a.at).slice(0, 80);
    return `
    <section class="row between wrap gap-16 reveal">
      <div class="row gap-16"><span class="avatar lg">${esc((u.name || '?')[0])}</span>
        <div><div class="eyebrow">Advisor record</div><h1 style="font-size:30px;margin-top:4px">${esc(u.name || '')} <span class="muted" style="font-size:16px;font-weight:400">${esc(u.title || '')}</span></h1>
          <div class="chips mt-8" style="gap:6px"><span class="tag">${esc(u.branch || '')}</span><span class="tag">아이디 ${esc(u.id || '')}</span><span class="status ${u.status}">${u.status === 'ok' ? '사용 중' : u.status === 'wait' ? '승인 대기' : '차단'}</span><span class="tag">최근 접속 ${ago(d.lastSeen)}</span></div></div></div>
      ${cs.length ? `<a class="btn btn-ghost" href="#/admin/customers/${esc(u.id)}">이 설계사 고객 다른 설계사에게 이관<span class="ico">${ic('solar:transfer-horizontal-linear')}</span></a>` : ''}
    </section>
    <section class="grid-4 mt-32">
      ${[['solar:users-group-rounded-linear', '담당 이관고객', cs.length, '명'], ['solar:hand-heart-linear', '30일 터치', t30, '회'], ['solar:flag-2-linear', '첫 인사 완료', cs.length ? Math.round(firstDone / cs.length * 100) : 0, '%'], ['solar:chat-round-check-linear', '응답률', ts.length ? Math.round(answered / ts.length * 100) : 0, '%']]
        .map(([i, k, v, unit]) => `<div class="card stat reveal"><div class="k">${ic(i)}${k}</div><div class="v"><span data-count="${v}">0</span><small>${unit}</small></div></div>`).join('')}
    </section>
    <section class="section">
      <div class="section-head reveal"><h2>고객별 진행 <span class="muted num" style="font-weight:400;font-size:16px">${cs.length}명</span></h2>
        <input class="input" id="fcFilter" placeholder="고객 이름·지역·직업 찾기" style="max-width:260px;min-height:44px"></div>
      <div class="card reveal" style="padding:6px 16px">
        ${cs.length ? `<div class="table-wrap"><table class="lux"><thead><tr><th>고객</th><th>정보</th><th>연락처</th><th>가입 상품</th><th>이관일</th><th>진행</th><th>마지막 터치</th><th>횟수</th></tr></thead><tbody>
        ${cs.map(c => {
          const mine = ts.filter(t => t.cid === c.id);
          return `<tr data-cust="${esc(c.id)}" data-text="${esc(c.name + c.region + c.job + c.products.join())}" style="cursor:pointer">
            <td><div class="row"><span class="avatar" style="width:32px;height:32px;font-size:13px">${esc(c.name[0])}</span><b style="font-weight:600">${esc(c.name)}</b></div></td>
            <td class="muted">${c.age}세 · ${c.gender === 'M' ? '남' : '여'} · ${esc(c.region)} · ${esc(c.job)}</td>
            <td>${esc(c.phone || '-')}</td>
            <td>${c.products.map(p => `<span class="tag" style="margin-right:4px">${esc(p)}</span>`).join('')}</td>
            <td>${fmtShort(c.transferDate)}</td><td>${dots(new Set(mine.map(t => t.step)).size)}</td><td>${lastTouchCell(mine[0])}</td><td>${mine.length}</td></tr>
            <tr id="hist-${esc(c.id)}" hidden><td colspan="8" style="background:rgba(0,0,0,.25);white-space:normal">
              <div class="small muted" style="padding:4px 0 8px">주소 ${esc(c.address || '-')} · 월 보험료 ${c.premium ? Math.round(c.premium / 1000).toLocaleString() + '천원' : '-'}${c.memo ? ' · 메모 ' + esc(c.memo) : ''}</div>
              ${mine.length ? mine.map(t => `<div class="row gap-12" style="padding:6px 0">${ic(TC.METHODS[t.method]?.icon, 'class="gold"')}<span class="muted num" style="min-width:86px">${time(t.at)}</span><span>${t.step}단계 ${TC.METHODS[t.method]?.label} · <span class="tag ${TC.RESULTS[t.result]?.tone || ''}">${TC.RESULTS[t.result]?.label}</span>${t.memo ? ` <span class="muted">“${esc(t.memo)}”</span>` : ''}</span></div>`).join('') : '<span class="muted">아직 이 고객에게 남긴 터치 기록이 없어요.</span>'}
            </td></tr>`; }).join('')}
        </tbody></table></div>` : `<div class="empty">${ic('solar:users-group-rounded-linear')}<p>아직 등록한 이관고객이 없어요.</p></div>`}
      </div>
      <p class="small muted mt-8">고객 줄을 누르면 주소·메모와 그 고객에게 한 터치를 전부 볼 수 있어요.</p>
    </section>
    <section class="section">
      <div class="section-head reveal"><h2>활동 타임라인</h2><span class="small muted">최근 80건</span></div>
      <div class="card reveal" style="padding:8px 22px">${tl.length ? `<div class="hist">${tl.map(x => `<div class="hist-item"><span class="i">${ic(x.icon || 'solar:record-linear')}</span><div style="font-size:14px">${x.html}</div><time>${time(x.at)}</time></div>`).join('')}</div>` : `<div class="empty">${ic('solar:notebook-linear')}<p>아직 활동 기록이 없어요.</p></div>`}</div>
    </section>`;
  }

  /* ── ② 전체 고객 · 이관 ─────────────────────── */
  function loadAll(fromUid, root) {
    Store.adminCustomers().then(d => {
      const box = $('#allCust', root); if (!box) return;
      const st = { owner: fromUid || 'all', q: '', sel: new Set() };
      const users = d.users || [];
      const draw = () => {
        const list = (d.customers || []).filter(c => (st.owner === 'all' || c.owner === st.owner) && (!st.q || (c.name + c.phone + c.region + c.job + c.address + c.ownerName).includes(st.q)));
        if (fromUid && st.sel.size === 0 && st.owner === fromUid && !st.touched) list.forEach(c => st.sel.add(c.id));
        box.innerHTML = allView(d, list, st, users);
        bindAll(box, d, st, users, draw);
      };
      draw();
      UI.reveal(box);
    }).catch(e => { const box = $('#allCust', root); if (box) box.innerHTML = failBox(e); });
  }

  function allView(d, list, st, users) {
    const all = d.customers || [];
    const counts = {}; all.forEach(c => { counts[c.owner] = (counts[c.owner] || 0) + 1; });
    const owners = Object.keys(counts).map(id => ({ id, name: (all.find(c => c.owner === id) || {}).ownerName || id, n: counts[id] }));
    return `
    <div class="eyebrow reveal">All clients</div>
    <h1 class="hero-title reveal">등록된 <em>전체 이관고객</em> <span class="serif gold" style="font-weight:500">${all.length}</span></h1>
    <p class="lead reveal">설계사가 그만두거나 담당을 바꿀 때, 고객을 골라 다른 설계사에게 넘길 수 있어요. 넘긴 고객은 받는 설계사에게 새 이관고객으로 1단계부터 다시 시작돼요.</p>
    <div class="row wrap gap-12 mt-32 reveal">
      <select class="input" id="ownerSel" style="max-width:240px"><option value="all">전체 설계사 (${all.length}명)</option>${owners.map(o => `<option value="${esc(o.id)}" ${st.owner === o.id ? 'selected' : ''}>${esc(o.name)} (${o.n}명)</option>`).join('')}</select>
      <input class="input" id="allQ" placeholder="이름·전화·지역·주소·직업 찾기" value="${esc(st.q)}" style="flex:1;min-width:200px">
    </div>
    <div class="card mt-16 reveal" style="padding:6px 16px">
      ${list.length ? `<div class="table-wrap"><table class="lux"><thead><tr><th><input type="checkbox" id="selAll" ${list.every(c => st.sel.has(c.id)) ? 'checked' : ''} aria-label="모두 선택"></th><th>고객</th><th>담당 설계사</th><th>정보</th><th>연락처</th><th>주소</th><th>가입 상품</th><th>이관일</th><th>진행</th><th>마지막 터치</th></tr></thead><tbody>
      ${list.map(c => `<tr><td><input type="checkbox" data-sel="${esc(c.id)}" ${st.sel.has(c.id) ? 'checked' : ''} aria-label="${esc(c.name)} 선택"></td>
        <td><b style="font-weight:600">${esc(c.name)}</b></td><td><a class="gold" href="#/admin/user/${esc(c.owner)}">${esc(c.ownerName)}</a></td>
        <td class="muted">${c.age}세 · ${c.gender === 'M' ? '남' : '여'} · ${esc(c.job)}</td><td>${esc(c.phone || '-')}</td><td class="muted">${esc(c.region)} ${esc(c.address || '')}</td>
        <td>${c.products.map(p => `<span class="tag" style="margin-right:4px">${esc(p)}</span>`).join('')}</td>
        <td>${fmtShort(c.transferDate)}</td><td>${dots(c.steps || 0)}</td><td>${lastTouchCell(c.last)}</td></tr>`).join('')}
      </tbody></table></div>` : `<div class="empty">${ic('solar:minimalistic-magnifier-linear')}<p>조건에 맞는 고객이 없어요.</p></div>`}
    </div>
    <div class="bezel gold-edge mt-24 reveal" ${st.sel.size ? '' : 'hidden'}><div class="core row wrap gap-12">
      <b style="font-size:16px"><span class="gold num">${st.sel.size}</span>명 선택</b>
      <select class="input" id="toSel" style="max-width:260px;flex:1"><option value="">받을 설계사 고르기</option>${users.map(u => `<option value="${esc(u.id)}">${esc(u.name)} · ${esc(u.branch)}</option>`).join('')}</select>
      <button class="btn btn-gold" id="doMove">선택한 고객 이관하기<span class="ico">${ic('solar:transfer-horizontal-linear')}</span></button>
    </div></div>`;
  }

  function bindAll(box, d, st, users, draw) {
    $('#ownerSel', box).addEventListener('change', e => { st.owner = e.target.value; st.sel.clear(); st.touched = true; draw(); });
    $('#allQ', box).addEventListener('change', e => { st.q = e.target.value.trim(); draw(); });
    $('#selAll', box)?.addEventListener('change', e => { $$('[data-sel]', box).forEach(cb => { cb.checked = e.target.checked; e.target.checked ? st.sel.add(cb.dataset.sel) : st.sel.delete(cb.dataset.sel); }); st.touched = true; draw(); });
    $$('[data-sel]', box).forEach(cb => cb.addEventListener('change', () => { cb.checked ? st.sel.add(cb.dataset.sel) : st.sel.delete(cb.dataset.sel); st.touched = true; draw(); }));
    $('#doMove', box)?.addEventListener('click', () => {
      const to = $('#toSel', box).value;
      if (!to) { toast('받을 설계사를 골라 주세요', 'solar:danger-triangle-linear'); return; }
      const target = users.find(u => u.id === to), picked = (d.customers || []).filter(c => st.sel.has(c.id));
      sheet(`<div class="eyebrow">Transfer</div><h3 style="font-size:20px;margin:6px 0 12px">${picked.length}명을 <span class="gold">${esc(target.name)}</span> 설계사에게 넘길까요?</h3>
        <p class="muted small">${picked.slice(0, 12).map(c => esc(c.name) + '(' + esc(c.ownerName) + ')').join(', ')}${picked.length > 12 ? ` 외 ${picked.length - 12}명` : ''}</p>
        <ul class="list-dot mt-16"><li>받는 설계사에게 새 이관고객으로 보이고, 1단계부터 다시 시작돼요.</li><li>예전 담당자가 남긴 터치 기록은 관제실 기록에 그대로 남아요.</li><li>고객 메모 끝에 "이전 담당 → 날짜 이관"이 자동으로 적혀요.</li></ul>
        <div class="grid-2 mt-24" style="gap:10px"><button class="btn btn-ghost plain" id="mvNo">취소</button><button class="btn btn-gold plain" id="mvYes">이관하기</button></div>`);
      $('#mvNo').onclick = closeSheet;
      $('#mvYes').onclick = async () => {
        $('#mvYes').disabled = true; $('#mvYes').textContent = '옮기는 중…';
        try { const r = await Store.reassign([...st.sel], to); closeSheet(); toast(`${r.moved}명을 ${target.name} 설계사에게 이관했어요`, 'solar:transfer-horizontal-linear'); UI.render(); }
        catch (e) { closeSheet(); toast(e.message, 'solar:danger-triangle-linear'); }
      };
    });
  }
})();
