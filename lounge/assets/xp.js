/* 하루 한 번 접속 경험치 — 입장하면 메달 위로 "+EXP"가 팡팡팡 터지는 연출
   레벨: 최대 100, 올라갈수록 많이 — Lv.L→L+1에 40 + ⌊1.2×(L-1)⌋ EXP (처음엔 쉽게: Lv.1→2 40, Lv.10 약 1주 / Lv.99→100 157, 합계 9,742 ≈ 꾸준히 하면 6개월). */
(function () {
  const MAX = 100, needOf = (L) => 40 + Math.floor(1.2 * (L - 1));
  // 경험치 규칙 (서버 Code.gs의 XP_RULES와 같게 유지)
  const XP_RULES = { customer: 50, complete: 20, custPerDay: 10, step: [0, 15, 10, 25, 20, 10], good: 5,
    share: { plan: 50, money: 20, postal: 20, unse: 10 } };   // 스영툴 자료 보냄: 같은 고객·같은 자료는 한 달에 한 번
  const SHARE_NAMES = { plan: '보장 제안서', money: '돈되는 정보', postal: '마음 배달 우체통', unse: '오늘의 운세' };
  const kstMonth = (t) => kstDay(t).slice(0, 7);
  // 보장 제안서·돈되는 정보는 고객이 링크를 열었을 때 경험치 (서버 OPEN_KINDS와 같게)
  const OPEN_KINDS = { plan: 1, money: 1 };
  // 이번 달에 이 고객·이 자료로 경험치를 받았는지 (열람형은 열린 것만)
  const sharedThisMonth = (cid, kind, shares) => (shares || []).some(x => x.cid === cid && x.kind === kind &&
    (OPEN_KINDS[kind] ? x.status === 'opened' && kstMonth(x.openedAt) === kstMonth(Date.now()) : kstMonth(x.at) === kstMonth(Date.now())));
  // 보냈지만 고객이 아직 안 연 것
  const shareWaiting = (cid, kind, shares) => (shares || []).some(x => x.cid === cid && x.kind === kind && x.status === 'sent');
  function shareAward(s, shares) {
    if (!XP_RULES.share[s.kind] || OPEN_KINDS[s.kind] || sharedThisMonth(s.cid, s.kind, shares)) return [];
    return [{ label: SHARE_NAMES[s.kind] + ' 보냄', n: XP_RULES.share[s.kind] }];
  }
  const kstDay = (t) => new Date(Number(t) + 9 * 36e5).toISOString().slice(0, 10);
  // 미리 계산(화면 안내·시안용): 고객 등록
  function customerAward(c, mine) {
    const today = kstDay(Date.now());
    if ((mine || []).filter(x => kstDay(x.createdAt || 0) === today).length >= XP_RULES.custPerDay) return [];
    const g = [{ label: '이관고객 등록', n: XP_RULES.customer }];
    if (c.phone && c.address) g.push({ label: '정보 완성 보너스', n: XP_RULES.complete });
    return g;
  }
  // 터치: 고객·단계마다 처음 기록할 때만
  function touchAward(t, touches) {
    if ((touches || []).some(x => x.cid === t.cid && Number(x.step) === Number(t.step))) return [];
    const g = [{ label: t.step + '단계 터치', n: XP_RULES.step[t.step] || 0 }];
    if (t.result === 'good') g.push({ label: '반갑게 응대 보너스', n: XP_RULES.good });
    return g;
  }
  function levelInfo(xp) {
    let lv = 1, rest = Math.max(0, Number(xp) || 0);
    while (lv < MAX && rest >= needOf(lv)) { rest -= needOf(lv); lv++; }
    const need = lv >= MAX ? 0 : needOf(lv);
    return { lv, into: rest, need, left: need ? need - rest : 0 };
  }
  const levelOf = (xp) => levelInfo(xp).lv;
  const progressOf = (xp) => { const i = levelInfo(xp); return i.need ? i.into / i.need : 1; };
  const wait = (ms) => new Promise(r => setTimeout(r, ms));

  function confetti(host, n = 26) {
    const cols = ['#FFD86A', '#FFF6D8', '#F0C860', '#FFFFFF', '#E8B4C8', '#BFE6FF'];
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i'), a = Math.PI * 2 * i / n + Math.random() * .4, r = 90 + Math.random() * 110;
      d.className = 'xp-bit';
      d.style.cssText = `--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r - 40}px;--rot:${Math.random() * 720 - 360}deg;background:${cols[i % cols.length]};animation-delay:${Math.random() * .15}s`;
      host.appendChild(d); setTimeout(() => d.remove(), 1700);
    }
  }

  async function show(res, me, opt = {}) {
    if (!res || !res.gains?.length) return;   // 오늘 이미 받았으면(다른 기기) 받은 내역을 다시 보여 줌
    const before = res.before || 0, lv0 = levelOf(before);
    const ov = document.createElement('div');
    ov.className = 'xp-ov';
    ov.innerHTML = `
      <div class="xp-box" role="dialog" aria-label="오늘의 접속 경험치">
        <div class="xp-eyebrow">${opt.eyebrow || (res.already ? "Today's Welcome" : 'Daily Welcome')}</div>
        <h2 class="xp-title">${opt.title || `${UI.esc(me.name || '')} 님, ${res.already ? '오늘 받은 <em>경험치</em>예요' : '오늘도 <em>어서 오세요</em>'}`}</h2>
        <div class="xp-stage"><div class="xp-medal">${TC.medal(lv0, 150)}</div><div class="xp-pops"></div></div>
        <div class="xp-total"><b class="xp-num">+0</b><span>EXP</span></div>
        <div class="xp-lv"><span class="xp-lvname">${TC.tierOf(lv0).name} Lv.${lv0}</span><span class="xp-now">${before} EXP</span></div>
        <div class="xp-bar"><i style="width:${progressOf(before) * 100}%"></i></div>
        <ul class="xp-list"></ul>
        <button class="btn btn-gold block xp-go" type="button">${opt.button || '라운지로 입장'}</button>
      </div>`;
    document.body.appendChild(ov);
    const $ = (s) => ov.querySelector(s);
    const close = () => { ov.classList.add('out'); setTimeout(() => ov.remove(), 400); };
    $('.xp-go').addEventListener('click', close);
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
    requestAnimationFrame(() => ov.classList.add('in'));
    await wait(650);

    let xp = before, sum = 0;
    for (const g of res.gains) {   // 팡! 팡! 팡!
      xp += g.n; sum += g.n;
      const pop = document.createElement('div');
      pop.className = 'xp-pop'; pop.innerHTML = `<b>+${g.n}</b><span>${UI.esc(g.label)}</span>`;
      $('.xp-pops').appendChild(pop); setTimeout(() => pop.remove(), 1500);
      const m = $('.xp-medal .medal');
      m.querySelectorAll('.m-burst,.m-wave').forEach(x => { x.classList.remove('go'); void x.offsetWidth; x.classList.add('go'); });
      $('.xp-medal').classList.remove('bump'); void $('.xp-medal').offsetWidth; $('.xp-medal').classList.add('bump');
      confetti($('.xp-stage'), 12);
      try { navigator.vibrate?.(18); } catch (e) { /* 진동 없음 */ }
      $('.xp-num').textContent = '+' + sum;
      $('.xp-now').textContent = xp + ' EXP';
      $('.xp-bar i').style.width = (levelOf(xp) > levelOf(xp - g.n) ? 100 : progressOf(xp) * 100) + '%';
      const li = document.createElement('li'); li.innerHTML = `<span>${UI.esc(g.label)}</span><b>+${g.n}</b>`; $('.xp-list').appendChild(li);
      await wait(720);
    }
    const lv1 = levelOf(xp);
    if (lv1 > lv0) {   // 레벨업!
      $('.xp-medal').innerHTML = TC.medal(lv1, 150);
      TC.medalLevelUp($('.xp-medal .medal'));
      confetti($('.xp-stage'), 22);
      $('.xp-lvname').textContent = `${TC.tierOf(lv1).name} Lv.${lv1}`;
      $('.xp-title').innerHTML = `<em>LEVEL UP!</em> Lv.${lv1} 달성`;
      ov.classList.add('lvup');
      await wait(300); $('.xp-bar i').style.width = progressOf(xp) * 100 + '%';
    }
    $('.xp-total').classList.add('done');
  }

  // 터치 기록 같은 작은 보상: 화면 가운데 "+15 EXP"가 팡! (레벨이 오르면 큰 화면)
  function pop(award, me) {
    if (!award || !award.gains?.length) return;
    if (levelOf(award.xp) > levelOf(award.before)) { show(award, me, { eyebrow: 'Level up', title: '<em>LEVEL UP!</em>', button: '계속하기' }); return; }
    const sum = award.gains.reduce((a, g) => a + g.n, 0);
    const el = document.createElement('div');
    el.className = 'xp-float';
    el.innerHTML = `<b>+${sum}</b><span>EXP</span><small>${award.gains.map(g => UI.esc(g.label)).join(' · ')}</small>`;
    document.body.appendChild(el);
    confetti(el, 16);
    try { navigator.vibrate?.([14, 30, 14]); } catch (e) { /* 진동 없음 */ }
    setTimeout(() => el.remove(), 1900);
  }

  window.TC = Object.assign(window.TC || {}, { levelOf, progressOf, levelInfo, LEVEL_MAX: MAX, XP_RULES, customerAward, touchAward, shareAward, sharedThisMonth, shareWaiting, SHARE_OPEN_KINDS: OPEN_KINDS, SHARE_NAMES });
  window.XP = { show, pop };
})();
