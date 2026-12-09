/* 레벨 마크 만들기 + 레벨업 연출. Badge.make(level, {size:'full'|'lite'|'mini'}) */
var Badge = (function () {
  // fx: 1 빛 테두리, 2 햇살, 3 궤도 구슬, 4 메달 테·리본, 5 전설 꼬리표
  var TIERS = {
    sprout:  { fx:0, icon:'🌱', c1:'#b8f5c8', c2:'#3fbf6f', c3:'#1d6b3f', rim:'#2a8a52', edge:'#17502f', glow:'rgba(80,230,140,.55)' },
    flower:  { fx:1, icon:'🌸', c1:'#ffd6e6', c2:'#f06ea0', c3:'#9b2a5a', rim:'#d0457f', edge:'#6e1d40', glow:'rgba(255,110,170,.6)' },
    star:    { fx:2, icon:'⭐', c1:'#cfe8ff', c2:'#4a9df0', c3:'#1b4f99', rim:'#2f7ad0', edge:'#143a70', glow:'rgba(90,170,255,.65)', ray:'rgba(140,200,255,.55)' },
    diamond: { fx:3, icon:'💎', c1:'#e6dcff', c2:'#9a74f0', c3:'#4b2a9b', rim:'#7d55d8', edge:'#321c6e', glow:'rgba(170,130,255,.7)', ray:'rgba(200,170,255,.55)' },
    crown:   { fx:4, icon:'👑', c1:'#fff1b8', c2:'#f2b631', c3:'#a3660a', rim:'#d99a1c', edge:'#6e4306', glow:'rgba(255,200,70,.75)', ray:'rgba(255,214,102,.6)', rib:'linear-gradient(#d0353f,#8f1a22)' },
    legend:  { fx:5, icon:'🏆', c1:'#fff', c2:'#fff', c3:'#fff', rim:'#ffffffaa', edge:'#7a5cc0', glow:'rgba(255,255,255,.8)', ray:'#fff', rib:'linear-gradient(#7d5cff,#3b1fa8)', legend:true }
  };
  var CONFETTI_COLORS = ['#ffd166','#ff8fb1','#8fe8ff','#9dffb0','#b18cff','#ffffff'];
  var CONFETTI_LIFE_MS = 1600;
  var EDGE_LAYERS = 6, EDGE_GAP = 1.6;
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var watcher = 'IntersectionObserver' in window
    ? new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('paused', !e.isIntersecting); }); })
    : null;

  function sparkSpots(count) {
    var spots = [];
    for (var i = 0; i < count; i++) {
      var a = (i / count) * Math.PI * 2 + 0.4, r = 56 + (i % 2) * 10;
      spots.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r]);
    }
    return spots;
  }

  function make(level, opts) {
    opts = opts || {};
    var size = opts.size || 'lite', full = size === 'full';
    var t = TIERS[TQ.tierOf(level).key];
    var stage = document.createElement('div');
    stage.className = 'stage' + (t.legend ? ' legend' : '') + (full ? '' : ' lite') + (size === 'mini' ? ' mini' : '');
    ['c1','c2','c3','rim','edge','glow','ray','rib'].forEach(function (k) { if (t[k]) stage.style.setProperty('--' + k, t[k]); });
    stage.style.setProperty('--sweep', (3 - t.fx * 0.35).toFixed(2) + 's');
    if (opts.px) stage.style.setProperty('--s', opts.px + 'px');

    var edges = '';
    for (var i = 0; i < EDGE_LAYERS; i++) edges += '<div class="edge" style="transform: translateZ(' + (-i * EDGE_GAP).toFixed(1) + 'px)"></div>';
    var backZ = (EDGE_LAYERS - 1) * EDGE_GAP + 0.5;
    var face = '<div class="icon">' + t.icon + '</div><div class="lv">Lv.' + level + '</div><div class="shine"></div>';
    var sparks = size === 'mini' ? '' : sparkSpots(full ? 4 + t.fx * 2 : 4 + t.fx).map(function (p, i) {
      return '<div class="spark" style="left:calc(' + p[0].toFixed(0) + '% - 7px);top:calc(' + p[1].toFixed(0) + '% - 7px);animation-delay:' + (i * 0.29).toFixed(2) + 's"></div>';
    }).join('');
    function dots(n) {
      var s = '';
      for (var k = 0; k < n; k++) s += '<i style="animation-delay:' + (-k * 3 / n).toFixed(2) + 's"></i>';
      return s;
    }
    stage.innerHTML = [
      '<div class="aura"></div>',
      t.fx >= 2 ? '<div class="rays"></div>' + (full ? '<div class="rays rev"></div>' : '') : '',
      t.fx >= 4 ? '<div class="ribbon l"></div><div class="ribbon r"></div><div class="frame"></div>' : '',
      t.fx >= 1 ? '<div class="ring"></div>' : '',
      '<div class="burst"></div><div class="wave"></div><div class="wave d2"></div>',
      '<div class="tilt"><div class="coin">' + edges +
        '<div class="face" style="transform: rotateY(180deg) translateZ(' + backZ.toFixed(1) + 'px)">' + face + '</div>' +
        '<div class="face" style="transform: translateZ(0.5px)">' + face + '</div></div></div>',
      t.fx >= 3 ? '<div class="orbit">' + dots(full ? 3 : 2) + '</div>' : '',
      t.fx >= 5 && full ? '<div class="orbit b" style="--od:4.2s">' + dots(3) + '</div>' : '',
      t.fx >= 5 && size !== 'mini' ? '<div class="tag">LEGEND</div>' : '',
      sparks
    ].join('');
    if (watcher && size !== 'mini') watcher.observe(stage);
    return stage;
  }

  function restartAll(pairs) {
    pairs.forEach(function (p) { p[0].classList.remove(p[1]); });
    void document.body.offsetWidth;
    pairs.forEach(function (p) { p[0].classList.add(p[1]); });
  }

  function confetti(stage, count) {
    stage.querySelectorAll('.confetti').forEach(function (c) { c.remove(); });
    for (var i = 0; i < count; i++) {
      var c = document.createElement('div');
      var a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 130;
      c.className = 'confetti';
      c.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      c.style.setProperty('--dx', (Math.cos(a) * d).toFixed(0) + 'px');
      c.style.setProperty('--dy', (Math.sin(a) * d - 30).toFixed(0) + 'px');
      c.style.setProperty('--r', (Math.random() * 720 - 360).toFixed(0) + 'deg');
      c.style.animationDelay = (Math.random() * 0.15).toFixed(2) + 's';
      c.onanimationend = c.onanimationcancel = remover(c);
      setTimeout(remover(c), CONFETTI_LIFE_MS);
      stage.append(c);
    }
  }
  function remover(el) { return function () { el.remove(); }; }

  // extra: [[element, className], ...] 함께 다시 재생할 연출 (배너 등)
  function celebrate(stage, extra) {
    if (REDUCED || !stage) return;
    var coin = stage.querySelector('.coin');
    coin.onanimationend = function () { coin.classList.remove('spin'); };
    var pairs = [[coin, 'spin'], [stage.querySelector('.burst'), 'go']];
    stage.querySelectorAll('.wave').forEach(function (w) { pairs.push([w, 'go']); });
    restartAll(pairs.concat(extra || []));
    confetti(stage, 16);
  }

  return { make: make, celebrate: celebrate };
})();
