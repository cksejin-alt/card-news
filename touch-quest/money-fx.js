/*
 * 수정P 적을 때 축하 효과 — 동전 우르르 소리 + 돈·동전 비 + 폭죽 팡팡 + 가운데 큰 금액
 * (사용자 "수정P 적으면 동전이 우루루 떨어지는 소리, 돈이 팡팡 터지는 인포그래픽, 화려하게 폭죽도")
 * 소리는 파일 없이 Web Audio로 만든다. 아이폰은 버튼을 누른 그 순간에 prime()으로 소리를 열어 둬야 난다.
 * MoneyFx.prime()  : 버튼 누를 때 바로 부름
 * MoneyFx.celebrate(cardEl, amountText) : 저장된 뒤 부름
 */
var MoneyFx = (function () {
  var ctx = null;
  var FX_MS = 3600, COIN_SOUNDS = 34, RAIN = 46, BURSTS = 7;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function prime() {
    try {
      var A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      if (!ctx) ctx = new A();
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { ctx = null; }
  }

  // ── 소리 ──
  function coin(at, pitch, vol) {
    // 동전 한 개 '찰랑': 높은 소리 두 개가 빨리 사라짐
    [1, 2.76].forEach(function (mul, i) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = i ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(pitch * mul, at);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol / (i + 1), at + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.18 + Math.random() * 0.12);
      o.connect(g).connect(ctx.destination);
      o.start(at); o.stop(at + 0.35);
    });
  }
  function pop(at, vol) {
    // 폭죽 '팡': 짧은 잡음
    var len = Math.floor(ctx.sampleRate * 0.25), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; f.type = 'lowpass'; f.frequency.value = 1800 + Math.random() * 1500; g.gain.value = vol;
    src.connect(f).connect(g).connect(ctx.destination);
    src.start(at);
  }
  function kaching(at) {
    // 처음 '짜잔' 금전등록기 느낌
    [1318, 1760, 2637].forEach(function (f, i) {
      var o = ctx.createOscillator(), g = ctx.createGain(), t = at + i * 0.07;
      o.type = 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.45);
    });
  }
  function sound() {
    if (!ctx) return;
    try {
      var t0 = ctx.currentTime + 0.02;
      kaching(t0);
      for (var i = 0; i < COIN_SOUNDS; i++) {
        // 처음엔 빽빽하게, 갈수록 드문드문 = 우르르 쏟아지는 느낌
        var at = t0 + 0.15 + Math.pow(Math.random(), 1.6) * 1.9;
        coin(at, 2200 + Math.random() * 2600, 0.05 + Math.random() * 0.06);
      }
      for (var j = 0; j < 5; j++) pop(t0 + 0.4 + j * 0.38 + Math.random() * 0.15, 0.35);
    } catch (e) { /* 소리 못 냄 */ }
  }

  // ── 화면 ──
  var css = null;
  function style() {
    if (css) return;
    css = document.createElement('style');
    css.textContent =
      '.mfx{position:fixed;inset:0;z-index:50;pointer-events:none;overflow:hidden}' +
      '.mfx canvas{position:absolute;inset:0;width:100%;height:100%}' +
      '.mfx .drop{position:absolute;top:-60px;font-size:30px;will-change:transform;animation:mfxFall var(--d) cubic-bezier(.3,.1,.7,1) var(--w) forwards}' +
      '@keyframes mfxFall{to{transform:translate(var(--x),112vh) rotate(var(--r))}}' +
      '.mfx .big{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%) scale(.2);opacity:0;text-align:center;white-space:nowrap;' +
      'animation:mfxBig 3.2s cubic-bezier(.2,1.6,.4,1) .15s forwards}' +
      '.mfx .big small{display:block;font-size:17px;font-weight:800;color:#fff;text-shadow:0 2px 10px #000}' +
      '.mfx .big b{display:block;font-size:40px;font-weight:900;letter-spacing:-1px;background:linear-gradient(90deg,#fff6c9,#ffd166,#ffb347,#ffd166,#fff6c9);' +
      'background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 14px rgba(255,209,102,.8));animation:mfxShine 1s linear infinite}' +
      '.mfx .big em{display:block;font-style:normal;font-size:18px;font-weight:800;color:#ffe08a;margin-top:4px;text-shadow:0 2px 8px #000}' +
      '@keyframes mfxBig{0%{opacity:0;transform:translate(-50%,-50%) scale(.2)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}25%{transform:translate(-50%,-50%) scale(1)}' +
      '85%{opacity:1}100%{opacity:0;transform:translate(-50%,-60%) scale(1)}}' +
      '@keyframes mfxShine{to{background-position:-300% 0}}' +
      '.mfx .flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,rgba(255,220,120,.55),transparent 60%);opacity:0;animation:mfxFlash .7s ease-out forwards}' +
      '@keyframes mfxFlash{20%{opacity:1}100%{opacity:0}}' +
      '.card.mp.boom{animation:mfxShake .5s ease-in-out}' +
      '@keyframes mfxShake{20%{transform:translate(-4px,2px) scale(1.02)}40%{transform:translate(4px,-2px)}60%{transform:translate(-3px,1px)}80%{transform:translate(2px,0)}}';
    document.head.appendChild(css);
  }

  var DROPS = ['🪙', '🪙', '🪙', '💰', '💵', '💸', '🪙', '💎', '🪙', '💴'];
  function rain(layer) {
    var n = reduce ? 10 : RAIN;
    for (var i = 0; i < n; i++) {
      var d = document.createElement('span');
      d.className = 'drop';
      d.textContent = DROPS[i % DROPS.length];
      d.style.left = (Math.random() * 100) + 'vw';
      d.style.fontSize = (22 + Math.random() * 24) + 'px';
      d.style.setProperty('--d', (1.4 + Math.random() * 1.4).toFixed(2) + 's');
      d.style.setProperty('--w', (Math.random() * 0.5).toFixed(2) + 's');   // 돈도 거의 바로 쏟아짐
      d.style.setProperty('--x', ((Math.random() - 0.5) * 120).toFixed(0) + 'px');
      d.style.setProperty('--r', ((Math.random() - 0.5) * 1080).toFixed(0) + 'deg');
      layer.appendChild(d);
    }
  }

  var COLORS = ['#ffd166', '#ff8fb1', '#8fe8ff', '#6ef0a8', '#ffb347', '#c9a6ff', '#ffffff'];
  function fireworks(canvas) {
    var dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    var c = canvas.getContext('2d'); c.scale(dpr, dpr);
    var parts = [], start = performance.now(), fired = 0;
    function burst() {
      var x = W * (0.15 + Math.random() * 0.7), y = H * (0.12 + Math.random() * 0.4);
      var col = COLORS[Math.floor(Math.random() * COLORS.length)], n = reduce ? 20 : 60;
      for (var i = 0; i < n; i++) {
        var a = Math.PI * 2 * i / n, v = 2 + Math.random() * 4.5;
        parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col: Math.random() < 0.25 ? '#fff' : col, r: 1.5 + Math.random() * 2 });
      }
    }
    (function frame(now) {
      var t = now - start;
      while (fired < BURSTS && t >= fired * 380) { burst(); fired++; }   // 첫 폭죽은 누르자마자
      c.clearRect(0, 0, W, H);
      c.globalCompositeOperation = 'lighter';
      parts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.07; p.vx *= 0.985; p.vy *= 0.985; p.life -= 0.012;
        if (p.life <= 0) return;
        c.globalAlpha = Math.max(0, p.life);
        c.fillStyle = p.col;
        c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
      });
      parts = parts.filter(function (p) { return p.life > 0; });
      if (t < FX_MS) requestAnimationFrame(frame);
    })(start);
  }

  function celebrate(card, amountText) {
    style();
    sound();
    if (navigator.vibrate) navigator.vibrate([40, 60, 40, 60, 80]);
    var layer = document.createElement('div');
    layer.className = 'mfx';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<div class="flash"></div><canvas></canvas>' +
      '<div class="big"><small>이번 달 내 수정P</small><b>' + UI.esc(amountText) + '</b><em>🏆 기네스 가즈아! 💰</em></div>';
    document.body.appendChild(layer);
    rain(layer);
    fireworks(layer.querySelector('canvas'));
    if (card) { card.classList.remove('boom'); void card.offsetWidth; card.classList.add('boom'); }
    setTimeout(function () { layer.remove(); }, FX_MS + 900);
  }

  return { prime: prime, celebrate: celebrate };
})();
