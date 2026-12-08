/* 카드 그리기 — 고객 메시지 작업실의 고급 배치(갤러리·액자·아치·엽서)를 옮겨 오고 손편지지 배치를 더함.
   CardKit.render(canvas, opts, onFontReady) */
(function () {
  'use strict';
  const W = 1080, H = 1350;
  const PAPER = '#F8F6F2', INK = '#2B2622', MUTED = '#55504B', LINE = '#DDD5CB';
  const SANS = '"Noto Sans KR", sans-serif';
  const SERIF = '"Noto Serif KR", serif';
  let ctx, o, paperPat = null;
  const asked = new Set();

  function ensureFont(font, text, cb) {
    if (!document.fonts || !text) return;
    const key = font + '|' + text; if (asked.has(key)) return; asked.add(key);
    document.fonts.load(font, text).then(l => { if (l.length && cb) cb(); }).catch(() => {});
  }

  function gold(x0, y0, x1, y1) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#A8782E'); g.addColorStop(.3, '#E6CB86'); g.addColorStop(.55, '#B8893B'); g.addColorStop(.8, '#EBD597'); g.addColorStop(1, '#9C6E28');
    return g;
  }
  const luxe = () => o.finish === 'luxe';
  function pattern() {
    if (paperPat) return paperPat;
    const t = document.createElement('canvas'); t.width = t.height = 256; const g = t.getContext('2d');
    let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const img = g.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) { const v = 200 + rnd() * 55; img.data[i] = v; img.data[i + 1] = v * .98; img.data[i + 2] = v * .95; img.data[i + 3] = 18; }
    g.putImageData(img, 0, 0);
    g.strokeStyle = 'rgba(150,130,110,.08)'; g.lineWidth = .6;
    for (let i = 0; i < 40; i++) { const x = rnd() * 256, y = rnd() * 256, a = rnd() * Math.PI; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 20, y + Math.sin(a) * 8, x + Math.cos(a) * 40, y + Math.sin(a) * 14); g.stroke(); }
    paperPat = ctx.createPattern(t, 'repeat'); return paperPat;
  }
  function paper(x, y, w, h) {
    ctx.fillStyle = PAPER; ctx.fillRect(x, y, w, h);
    if (!luxe()) return;
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = pattern(); ctx.fillRect(x, y, w, h); ctx.restore();
  }
  function border(inset) { if (!luxe()) return; ctx.strokeStyle = gold(0, 0, W, H); ctx.lineWidth = 2; ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2); }

  function cover(x, y, w, h, ay = .5) {
    const img = o.img;
    if (img && img.complete && img.naturalWidth) {
      const s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s;
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) * ay, iw, ih); ctx.restore();
      return;
    }
    const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#2a2418'); g.addColorStop(1, '#6b5631');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  }

  function wrap(text, font, maxW) {
    ctx.font = font; const out = [];
    String(text || '').split('\n').forEach(par => {
      if (!par.trim()) { out.push(''); return; }
      let line = '';
      for (const word of par.split(' ')) {
        const test = line ? line + ' ' + word : word;
        if (ctx.measureText(test).width <= maxW) { line = test; continue; }
        if (line) out.push(line);
        line = '';
        for (const ch of word) { if (line && ctx.measureText(line + ch).width > maxW) { out.push(line); line = ch; } else line += ch; }
      }
      out.push(line);
    });
    return out;
  }
  function fitOne(text, weight, size, maxW, min, fam) { for (; size > min; size -= 2) { ctx.font = `${weight} ${size}px ${fam}`; if (ctx.measureText(text).width <= maxW) break; } return `${weight} ${size}px ${fam}`; }
  const head = (s) => `600 ${s}px ${SERIF}`;
  const body = (s) => `400 ${s}px ${SANS}`;

  function measure(maxW, maxHead, availH) {
    const lines0 = String(o.headline || '').split('\n').filter(l => l.trim()).slice(0, 4);
    let hs = maxHead, bs = 38, best;
    for (let i = 0; i < 30; i++) {
      let size = hs;
      for (; size > 44; size -= 4) { ctx.font = head(size); if (lines0.every(l => ctx.measureText(l).width <= maxW)) break; }
      const hl = wrap(lines0.join('\n'), head(size), maxW).slice(0, 4);
      const lh = Math.round(bs * 1.45);
      const bl = wrap(o.body, body(bs), maxW).filter(l => l).slice(0, 4);
      const h = (o.kicker ? 64 : 0) + hl.length * size * 1.22 + (bl.length ? 32 + bl.length * lh : 0);
      best = { size, hl, bl, bs, lh, h };
      if (!availH || h <= availH) break;
      if (hs > 48) hs -= 6; else if (bs > 32) bs -= 2; else break;
    }
    return best;
  }
  function block(b, x, y, fg, accent, maxW, align, bodyColor, noGold) {
    ctx.textBaseline = 'top'; ctx.textAlign = align;
    if (o.kicker) {
      ctx.font = fitOne(o.kicker, 500, 27, maxW, 20, SANS);
      ctx.fillStyle = (luxe() && !noGold) ? gold(x - 220, y, x + 220, y + 30) : accent;
      if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
      ctx.fillText(o.kicker, x, y); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; y += 64;
    }
    ctx.fillStyle = fg; ctx.font = head(b.size);
    b.hl.forEach(l => { ctx.fillText(l, x, y); y += b.size * 1.22; });
    if (b.bl.length) { y += 32; ctx.font = body(b.bs); ctx.fillStyle = bodyColor || fg; b.bl.forEach(l => { ctx.fillText(l, x, y); y += b.lh; }); }
    ctx.textAlign = 'left';
  }
  function sign(x, y, fg, maxW, align) {
    ctx.textBaseline = 'top'; ctx.textAlign = align;
    const lx = align === 'center' ? x - 24 : align === 'right' ? x - 48 : x;
    ctx.fillStyle = luxe() ? gold(lx, y, lx + 48, y + 2) : (fg === '#FFFFFF' ? 'rgba(255,255,255,.6)' : LINE);
    ctx.fillRect(lx, y, 48, 2);
    ctx.fillStyle = fg === '#FFFFFF' ? 'rgba(255,255,255,.92)' : MUTED;
    if (!o.sign) { ctx.font = body(30); ctx.fillText('궁금한 점은 편하게 물어보세요', x, y + 28); ctx.textAlign = 'left'; return; }
    let yy = y + 26;
    if (o.sign.who) { ctx.font = fitOne(o.sign.who, 400, 30, maxW, 20, SANS); ctx.fillText(o.sign.who, x, yy); yy += 44; }
    if (o.sign.phone) { ctx.font = fitOne(o.sign.phone, 500, 32, maxW, 22, SANS); ctx.fillText(o.sign.phone, x, yy); }
    ctx.textAlign = 'left';
  }

  const LAYOUT = {
    gallery() {
      paper(0, 0, W, H); border(40);
      const m = 96, ih = 640; cover(m, m, W - m * 2, ih, .12);
      ctx.strokeStyle = luxe() ? gold(m, m, W - m, m + ih) : LINE; ctx.lineWidth = luxe() ? 1.5 : 1; ctx.strokeRect(m + .5, m + .5, W - m * 2 - 1, ih - 1);
      const top = m + ih + 64, avail = H - 264 - top, b = measure(W - m * 2 - 40, 62, avail);
      block(b, W / 2, top + Math.max(0, (avail - b.h) / 2), INK, o.accent, W - m * 2 - 40, 'center', MUTED);
      sign(W / 2, H - 196, INK, W - m * 2, 'center');
    },
    frame() {
      cover(0, 0, W, H);
      const dark = o.lowerDark, b = measure(W - 220, 64, H - 680), top = H - 274 - b.h;
      const g = ctx.createLinearGradient(0, top - 260, 0, H), t = dark ? '10,12,18' : '250,248,244';
      g.addColorStop(0, `rgba(${t},0)`); g.addColorStop(.45, `rgba(${t},${dark ? .5 : .6})`); g.addColorStop(1, `rgba(${t},${dark ? .78 : .85})`);
      ctx.fillStyle = g; ctx.fillRect(0, top - 260, W, H - top + 260);
      ctx.strokeStyle = luxe() ? gold(0, 0, W, H) : 'rgba(255,255,255,.75)'; ctx.lineWidth = luxe() ? 3 : 2; ctx.strokeRect(44, 44, W - 88, H - 88);
      const fg = dark ? '#FFFFFF' : INK;
      block(b, W / 2, top, fg, dark ? '#F3D9A4' : o.accent, W - 220, 'center', dark ? 'rgba(255,255,255,.9)' : MUTED, !dark);
      sign(W / 2, H - 210, fg, W - 220, 'center');
    },
    arch() {
      paper(0, 0, W, H); border(40);
      const aw = 600, ah = 620, ax = (W - aw) / 2, ay = 100, r = aw / 2;
      const archPath = () => { ctx.beginPath(); ctx.moveTo(ax, ay + r); ctx.arc(ax + r, ay + r, r, Math.PI, 0); ctx.lineTo(ax + aw, ay + ah); ctx.lineTo(ax, ay + ah); ctx.closePath(); };
      ctx.save(); archPath(); ctx.clip(); cover(ax, ay, aw, ah, .12); ctx.restore();
      if (luxe()) { ctx.strokeStyle = gold(ax, ay, ax + aw, ay + ah); ctx.lineWidth = 1.5; archPath(); ctx.stroke(); }
      const top = ay + ah + 64, avail = H - 260 - top, b = measure(W - 200, 60, avail);
      block(b, W / 2, top + Math.max(0, (avail - b.h) / 2), INK, o.accent, W - 200, 'center', MUTED);
      sign(W / 2, H - 192, INK, W - 200, 'center');
    },
    postcard() {
      const ph = 650; cover(0, 0, W, ph, .1); paper(0, ph, W, H - ph);
      if (luxe()) { ctx.fillStyle = gold(0, ph, W, ph + 3); ctx.fillRect(0, ph, W, 3); }
      const m = 96, b = measure(W - m * 2, 62, H - 260 - (ph + 64));
      block(b, m, ph + 64, INK, o.accent, W - m * 2, 'left', MUTED);
      sign(m, H - 196, INK, W - m * 2, 'left');
    },
    letter() {   // 손편지지: 위쪽 그림 띠 + 줄 쳐진 편지 전문 + 오른쪽 아래 서명
      paper(0, 0, W, H); border(36);
      const m = 100, ih = 300, iy = 80; cover(m, iy, W - m * 2, ih, .3);
      ctx.strokeStyle = luxe() ? gold(m, iy, W - m, iy + ih) : LINE; ctx.lineWidth = 1; ctx.strokeRect(m + .5, iy + .5, W - m * 2 - 1, ih - 1);
      const fam = o.hand ? '"Nanum Pen Script", cursive' : '"Nanum Myeongjo", serif';
      const k = o.hand ? 1.35 : 1, top = iy + ih + 50, availH = H - top - 220;
      let size = Math.round(44 * k), lines = [], lh = 60;
      for (; size > 26 * k; size -= 2) { lines = wrap(o.letter, `${o.hand ? 400 : 700} ${size}px ${fam}`, W - m * 2 - 8); lh = Math.round(size * (o.hand ? 1.45 : 1.75)); if (lines.length * lh <= availH) break; }
      ctx.strokeStyle = 'rgba(168,132,74,.2)'; ctx.lineWidth = 1;
      for (let y = top + lh; y <= top + availH; y += lh) { ctx.beginPath(); ctx.moveTo(m, y); ctx.lineTo(W - m, y); ctx.stroke(); }
      ctx.fillStyle = INK; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.font = `${o.hand ? 400 : 700} ${size}px ${fam}`;
      lines.forEach((l, i) => ctx.fillText(l, m + 4, top + (i + 1) * lh - Math.round(lh * .22)));
      sign(W - m, H - 196, INK, W - m * 2, 'right');
    }
  };

  function render(canvas, opts, onFont) {
    o = opts; ctx = canvas.getContext('2d');
    if (canvas.width !== W) { canvas.width = W; canvas.height = H; }
    ensureFont(head(80), o.headline, onFont);
    ensureFont(body(38), [o.kicker, o.body, o.sign?.who, o.sign?.phone, '궁금한 점은 편하게 물어보세요'].join(' '), onFont);
    ensureFont(`500 30px ${SANS}`, [o.kicker, o.sign?.phone].join(' '), onFont);
    if (o.layout === 'letter') ensureFont(o.hand ? '400 46px "Nanum Pen Script"' : '700 40px "Nanum Myeongjo"', o.letter, onFont);
    ctx.clearRect(0, 0, W, H);
    (LAYOUT[o.layout] || LAYOUT.gallery)();
  }

  window.CardKit = { render, W, H, LAYOUTS: [['gallery', '갤러리'], ['frame', '액자'], ['arch', '아치 창'], ['postcard', '엽서'], ['letter', '손편지지']] };
})();
