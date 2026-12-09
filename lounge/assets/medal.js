/* 라운지 멤버십 메달 — TC.TIERS, TC.tierOf(lv), TC.medal(lv, size, {mini}), TC.medalLevelUp(el) */
(function () {
  const TIERS = [
    { min: 1, key: 'welcome', name: '웰컴', en: 'Welcome', icon: 'solar:key-bold', note: '라운지에 첫발을 들인 분' },
    { min: 10, key: 'silver', name: '실버', en: 'Silver', icon: 'solar:letter-bold', note: '꾸준히 안부를 전하는 분' },
    { min: 20, key: 'gold', name: '골드', en: 'Gold', icon: 'solar:star-bold', note: '고객이 먼저 찾는 분' },
    { min: 30, key: 'platinum', name: '플래티넘', en: 'Platinum', icon: 'mdi:diamond-stone', note: '관계를 단단히 지키는 분' },
    { min: 40, key: 'black', name: '블랙', en: 'Black', icon: 'solar:crown-minimalistic-bold', note: '라운지의 얼굴' },
    { min: 50, key: 'prestige', name: '프레스티지', en: 'Prestige', icon: 'solar:crown-bold', note: '단 한 단계 위의 이름' }
  ];
  const tierOf = (lv) => TIERS.slice().reverse().find(t => lv >= t.min) || TIERS[0];
  const rank = (t) => TIERS.indexOf(t);

  function medal(lv, size = 104, opt = {}) {
    lv = Math.max(1, Math.min(50, Math.floor(lv) || 1));
    const t = tierOf(lv), r = rank(t);
    const sparks = r >= 5 ? [[8, 12, 0], [84, 20, .9], [14, 80, 1.7], [88, 74, .5]].slice(0, r >= 5 ? 4 : 2)
      .map(([x, y, d]) => `<i class="m-spark" style="left:${x}%;top:${y}%;animation-delay:${d}s"></i>`).join('') : '';
    return `<span class="medal t-${t.key}${opt.mini ? ' mini' : ''}" style="--s:${size}px" role="img" aria-label="${t.name} 레벨 ${lv}">
      <i class="m-halo"></i>${r >= 2 ? '<i class="m-rays"></i>' : ''}${r >= 4 ? '<i class="m-orbit"></i>' : ''}
      <i class="m-burst"></i><i class="m-wave"></i><i class="m-wave d2"></i>
      <span class="m-tilt"><span class="m-coin"><i class="m-edge"></i><span class="m-back">${lv}</span>
        <span class="m-face"><iconify-icon class="m-ico" icon="${t.icon}"></iconify-icon><b class="m-lv"><small>LV</small>${lv}</b><i class="m-shine" style="animation-delay:${(lv % 7) * .4}s"></i></span>
      </span></span>${sparks}${t.key === 'prestige' ? '<em class="m-tag">PRESTIGE</em>' : ''}
    </span>`;
  }

  // 레벨업 연출: 동전이 세 바퀴 돌고, 금빛 번쩍 + 물결 + 금가루
  function levelUp(el) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // 움직임 줄이기 설정이면 연출 생략
    const coin = el.querySelector('.m-coin');
    coin.classList.remove('spin'); void coin.offsetWidth; coin.classList.add('spin');
    el.querySelectorAll('.m-burst,.m-wave').forEach(x => { x.classList.remove('go'); void x.offsetWidth; x.classList.add('go'); });
    for (let i = 0; i < 14; i++) {
      const d = document.createElement('i'), a = Math.PI * 2 * i / 14 + Math.random() * .3, r = 60 + Math.random() * 50;
      d.className = 'm-dust';
      d.style.cssText = `--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;animation-delay:${Math.random() * .25}s`;
      el.appendChild(d); setTimeout(() => d.remove(), 1900);
    }
    try { navigator.vibrate?.([12, 40, 12, 40, 30]); } catch (e) { /* 진동 없음 */ }
  }

  window.TC = Object.assign(window.TC || {}, { TIERS, tierOf, medal, medalLevelUp: levelUp });
})();
