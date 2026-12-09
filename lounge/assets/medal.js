/* 라운지 멤버십 메달 — TC.TIERS, TC.tierOf(lv), TC.medal(lv, size, {mini}), TC.medalLevelUp(el) */
(function () {
  const TIERS = [
    { min: 1, key: 'welcome', name: '웰컴', en: 'Welcome', icon: 'solar:key-bold', note: '라운지에 첫발을 들인 분' },
    { min: 20, key: 'silver', name: '실버', en: 'Silver', icon: 'solar:letter-bold', note: '꾸준히 안부를 전하는 분' },
    { min: 40, key: 'gold', name: '골드', en: 'Gold', icon: 'solar:star-bold', note: '고객이 먼저 찾는 분' },
    { min: 60, key: 'platinum', name: '플래티넘', en: 'Platinum', icon: 'mdi:diamond-stone', note: '관계를 단단히 지키는 분' },
    { min: 80, key: 'black', name: '블랙', en: 'Black', icon: 'solar:crown-minimalistic-bold', note: '라운지의 얼굴' },
    { min: 100, key: 'prestige', name: '프레스티지', en: 'Prestige', icon: 'solar:crown-bold', note: '단 한 단계 위의 이름' }
  ];
  const tierOf = (lv) => TIERS.slice().reverse().find(t => lv >= t.min) || TIERS[0];
  const rank = (t) => TIERS.indexOf(t);

  function medal(lv, size = 104, opt = {}) {
    lv = Math.max(1, Math.min(100, Math.floor(lv) || 1));
    const t = tierOf(lv), r = rank(t);
    const pts = [[6, 10, 0], [86, 16, .9], [12, 82, 1.5], [88, 78, .4], [48, -6, 1.1], [-4, 46, .7]];
    const sparks = pts.slice(0, [2, 3, 4, 4, 5, 6][r]).map(([x, y, d]) => `<i class="m-spark" style="left:${x}%;top:${y}%;animation-delay:${d}s"></i>`).join('');
    const orbit = r >= 3 ? `<span class="m-orbit" style="position:absolute;inset:-26%"><i style="--od:3s"></i></span>${r >= 5 ? '<span class="m-orbit b" style="position:absolute;inset:-26%"><i style="--od:4.4s"></i></span>' : ''}` : '';
    return `<span class="medal t-${t.key}${opt.mini ? ' mini' : ''}${opt.lite ? ' lite' : ''}" style="--s:${size}px" role="img" aria-label="${t.name} 레벨 ${lv}">
      <i class="m-halo"></i><i class="m-rays"></i>${r >= 2 ? '<i class="m-rays rev"></i>' : ''}
      ${r >= 4 ? '<i class="m-ribbon l"></i><i class="m-ribbon r"></i>' : ''}${r >= 2 ? '<i class="m-frame"></i>' : ''}
      <i class="m-burst"></i><i class="m-wave"></i><i class="m-wave d2"></i>
      <span class="m-tilt"><span class="m-coin"><i class="m-edge"></i><span class="m-back">${lv}</span>
        <span class="m-face"><iconify-icon class="m-ico" icon="${t.icon}"></iconify-icon><b class="m-lv"><small>Lv.</small>${lv}</b><i class="m-shine" style="animation-delay:${(lv % 7) * .3}s"></i></span>
      </span></span><i class="m-ring"></i>${orbit}${opt.mini ? '' : sparks}${t.key === 'prestige' ? '<em class="m-tag">PRESTIGE</em>' : ''}
    </span>`;
  }

  // 레벨업 연출: 동전이 세 바퀴 돌고, 금빛 번쩍 + 물결 + 금가루
  function levelUp(el) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // 움직임 줄이기 설정이면 연출 생략
    const coin = el.querySelector('.m-coin');
    coin.classList.remove('spin'); void coin.offsetWidth; coin.classList.add('spin');
    el.querySelectorAll('.m-burst,.m-wave').forEach(x => { x.classList.remove('go'); void x.offsetWidth; x.classList.add('go'); });
    const cols = ['#FFD86A', '#FFF6D8', '#F0C860', '#FFFFFF', '#E8B4C8', '#BFE6FF'];
    for (let i = 0; i < 22; i++) {
      const d = document.createElement('i'), a = Math.PI * 2 * i / 22 + Math.random() * .3, r = 70 + Math.random() * 60;
      d.className = 'm-dust';
      d.style.cssText = `--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;--rot:${Math.random() * 720 - 360}deg;background:${cols[i % cols.length]};animation-delay:${Math.random() * .2}s`;
      el.appendChild(d); setTimeout(() => d.remove(), 1900);
    }
    try { navigator.vibrate?.([12, 40, 12, 40, 30]); } catch (e) { /* 진동 없음 */ }
  }

  // 저사양 폰이면 효과를 줄임
  try { if ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3) document.documentElement.classList.add('lowfx'); } catch (e) { /* 무시 */ }
  // 화면에 안 보이는 메달은 움직임을 멈춰 폰 부담을 줄임
  if ('IntersectionObserver' in window && 'MutationObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('paused', !e.isIntersecting)), { rootMargin: '60px' });
    const seen = new WeakSet();
    const scan = () => document.querySelectorAll('.medal').forEach(m => { if (!seen.has(m)) { seen.add(m); io.observe(m); } });
    new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', scan);
  }

  window.TC = Object.assign(window.TC || {}, { TIERS, tierOf, medal, medalLevelUp: levelUp });
})();
