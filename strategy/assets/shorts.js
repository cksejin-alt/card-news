/* 이달의 전략 — 세로 쇼츠 재생기 (shorts.html)
 * 링크: shorts.html?s=담보id(쉼표로 최대 3개)&c=컨설턴트&to=고객  (안내서 index.html 과 같은 값)
 * 장면 대본: shorts.board.js (SY_SHORTS) · 대본이 없는 담보는 strategies.js 블록으로 자동 구성
 * 끝 장면(물어보기 + 알아두실 점) 뒤에는 쇼츠처럼 처음부터 다시 재생한다.
 * 링크 값(c·to)은 textContent / esc 로만 넣는다.
 */
(function () {
  'use strict';
  var DATA = window.SY_STRATEGY || { MONTHS: [], ITEMS: {} };
  var BOARD = window.SY_SHORTS || {};
  var q = new URLSearchParams(location.search);
  var clip = function (s, n) { return String(s || '').trim().slice(0, n); };
  var V = {
    ids: clip(q.get('s'), 80).split(',').filter(function (id) { return /^[a-z0-9-]+$/i.test(id) && Object.prototype.hasOwnProperty.call(DATA.ITEMS, id); }).slice(0, 3),
    c: clip(q.get('c'), 12), to: clip(q.get('to'), 24)
  };
  var DUR = { hook: 4200, vs: 5200, count: 5000, stack: 5600, board: 5200, ladder: 5200, grid: 5200, steps: 5000, tally: 5000, points: 5000, checks: 4600, price: 4600, outro: 7000 };
  var FOOT = '사례·금액은 예시예요 · 실제 보장과 지급은 약관 기준이에요';

  /* ---------- 글자 도우미 ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<span class="y">$1</span>').replace(/\n/g, '<br>'); }
  function plain(s) { return String(s || '').replace(/\*\*/g, ''); }
  function st(o) { var s = ''; for (var k in o) s += k + ':' + o[k] + ';'; return ' style="' + s + '"'; }
  /* 자막: 한 단어씩 (b = 시작 초) */
  function cap(s, b, cls) {
    var out = '', k = 0, hot = false;
    String(s || '').split(/(\*\*|\n)/).forEach(function (part) {
      if (part === '**') { hot = !hot; return; }
      if (part === '\n') { out += '<br>'; return; }
      part.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { out += ' '; return; }
        out += '<span class="w' + (hot ? ' y' : '') + '" style="--k:' + (k++) + '">' + esc(w) + '</span>';
      });
    });
    return '<p class="' + (cls || 'cap') + '" style="--b:' + (b || 0) + '">' + out + '</p>';
  }
  /* 막대 길이용 크기: '1억 2천' → 12000, '3,000만 / 500만' → 3500 (같은 단위끼리 비교) */
  function size(s) {
    var str = String(s).replace(/,/g, ''), re = /(\d+(?:\.\d+)?)\s*(억|천|백)?/g, m, tot = 0, any = false;
    while ((m = re.exec(str))) { any = true; tot += parseFloat(m[1]) * (m[2] === '억' ? 10000 : m[2] === '천' ? 1000 : m[2] === '백' ? 100 : 1); }
    return any ? tot : NaN;
  }
  /* 슬롯머신 숫자: 숫자는 돌아가는 띠, 나머지 글자는 그대로 */
  function reel(str) {
    var h = '';
    String(str).split('').forEach(function (ch) {
      if (/\d/.test(ch)) {
        var strip = ''; for (var i = 0; i < 20; i++) strip += '<i>' + (i % 10) + '</i>';
        h += '<span class="rl"><b data-d="' + ch + '">' + strip + '</b></span>';
      } else if (ch === ' ') h += '<span class="rc rc--sp"></span>';
      else if (/[가-힣]/.test(ch)) h += '<span class="rc rc--k">' + esc(ch) + '</span>';
      else h += '<span class="rc">' + esc(ch) + '</span>';
    });
    return h;
  }
  function spin(root, at) {
    var strips = root.querySelectorAll('.rl b');
    strips.forEach(function (b, k) {
      var d = Number(b.getAttribute('data-d'));
      b.style.transition = 'none';
      b.style.transform = 'translateY(-' + Math.floor(Math.random() * 10) + 'em)';
    });
    void root.offsetWidth;
    strips.forEach(function (b, k) {
      var d = Number(b.getAttribute('data-d')), n = strips.length;
      b.style.transition = 'transform ' + (0.75 + (n - k) * 0.08).toFixed(2) + 's cubic-bezier(.15,.85,.25,1.06) ' + at.toFixed(2) + 's';
      b.style.transform = 'translateY(-' + (10 + d) + 'em)';
    });
  }
  function ratio(a, b) {
    var r = b / a; if (!isFinite(r) || r < 1.5) return '';
    if (Math.abs(r * 10 - Math.round(r * 10)) < 1e-6) return (Math.round(r * 10) / 10) + '배';
    return '약 ' + (r >= 10 ? Math.floor(r) : Math.floor(r * 10) / 10) + '배';
  }
  function U(n, u) { return '<span class="num">' + reel(n) + (u ? '<small>' + esc(u) + '</small>' : '') + '</span>'; }

  /* ---------- 장면 그리기 (각자 html · 시간 · 들어올 때 할 일) ---------- */
  var T = {
    hook: function (h, it, idx, total) {
      var n = String(h.num || ''), digits = (n.match(/[\d,.]/g) || []).length, ko = (n.match(/[가-힣]/g) || []).length, sp = (n.match(/ /g) || []).length;
      /* 숫자 + 단위가 한 줄(무대 너비 86%)에 들어가는 가장 큰 크기 */
      var w = digits * 0.6 + ko * 0.62 + sp * 0.22, unitW = h.unit ? String(h.unit).length * 10.6 + 2 : 0;
      var mz = Math.max(18, Math.min(44, Math.floor((86 - unitW) / Math.max(1, w))));
      var sparks = ''; for (var i = 0; i < 12; i++) { var ang = i / 12 * Math.PI * 2; sparks += '<i class="spark"' + st({ left: '40%', top: '45%', '--x': Math.round(Math.cos(ang) * 46) + 'vmin', '--yy': Math.round(Math.sin(ang) * 36) + 'vmin' }) + '></i>'; }
      var toLine = V.to ? (idx === 0 ? V.to + '님, 혹시 알고 계셨어요?' : V.to + '님, 하나 더 있어요') : '';
      var html = '<span class="kick a pop" style="--d:0"></span>' +
        (toLine ? '<p class="hook__foot a" style="--d:.05;color:#fff;font-size:calc(var(--u)*4.4)"></p>' : '') +
        '<p class="hook__pre a" style="--d:.1">' + rich(h.pre) + '</p>' +
        (n ? '<div class="mega"' + st({ '--land': 1.3, '--mz': mz }) + '><div class="rays"></div>' + sparks +
          (h.lead ? '<span class="lead">' + esc(h.lead) + '</span>' : '') +
          '<span class="nu"><span class="n num">' + reel(n) + '</span>' + (h.unit ? '<span class="unit">' + esc(h.unit) + '</span>' : '') + '</span></div>' : '') +
        cap(h.cap, n ? 1.45 : 0.3) +
        (h.foot ? '<p class="hook__foot a" style="--d:2">' + esc(h.foot) + '</p>' : '') +
        (it.img ? '<img class="sticker" alt="" src="assets/img/' + esc(it.img) + '.webp">' : '');
      return { html: html, dur: DUR.hook, fill: function (el) {
        el.querySelector('.kick').textContent = it.tag + (total > 1 ? '  ' + (idx + 1) + '/' + total : '');
        if (toLine) el.querySelector('.hook__foot').textContent = toLine;
      }, enter: function (el) { spin(el, 0.3); } };
    },
    vs: function (s) {
      var a = size(s.L.n), b = size(s.R.n), mx = Math.max(a, b) || 1;
      var hh = function (v) { return (Math.max(5, v / mx * 100) * 0.58).toFixed(1) + '%'; };
      var badge = s.badge || (s.low ? '' : ratio(a, b));
      /* 보험료 비교(low)는 스티커를 오른쪽 막대 금액 바로 위에 끼워 넣어 숫자를 가리지 않게 */
      var inBadge = s.low && badge ? '<div class="badge badge--in" style="--d:2.5">' + esc(badge) + '</div>' : '';
      function col(x, cls, d) {
        return '<div class="col ' + cls + '" style="--d:' + d + '">' + (cls === 'r' ? inBadge : '') + '<div class="col__v num">' + reel(x.n) + (x.u ? '<small>' + esc(x.u) + '</small>' : '') + '</div>' +
          '<div class="col__bar" style="--h:' + hh(size(x.n)) + ';--d:' + d + '"></div><div class="col__l">' + rich(x.l) + '</div></div>';
      }
      return { html: cap(s.cap, 0) + '<div class="vs">' + col(s.L, 'l', 0.7) + col(s.R, 'r', 1.4) + '</div>' +
        (badge && !inBadge ? '<div class="badge badge--' + (a <= b ? 'l' : 'r') + '" style="--d:2.5">' + esc(badge) + '</div>' : '') + (s.note ? '<p class="note a" style="--d:2.8">' + rich(s.note) + '</p>' : ''),
        enter: function (el) { spin(el.querySelector('.col.l'), 0.7); spin(el.querySelector('.col.r'), 1.4); } };
    },
    count: function (s) {
      return { html: cap(s.cap, 0) + '<div class="fill"><div class="tiles">' + s.items.slice(0, 3).map(function (x, i) {
        return '<div class="tile a slide" style="--d:' + (0.5 + i * 0.6) + '">' + U(x.n, x.u) + '<span>' + rich(x.l) + '</span></div>';
      }).join('') + '</div></div>', enter: function (el) { el.querySelectorAll('.tile').forEach(function (t, i) { spin(t, 0.6 + i * 0.6); }); } };
    },
    stack: function (s) {
      var mx = Math.max.apply(null, s.parts.map(function (p) { return size(p.n) || 1; }));
      var n = s.parts.length, last = 0.4 + n * 0.5;
      return { html: cap(s.cap, 0) + '<div class="tower">' + s.parts.map(function (p, i) {
        return '<div class="blk a drop"' + st({ '--d': 0.4 + i * 0.5, '--f': (1 + (size(p.n) || 1) / mx * 3).toFixed(2) }) + '><span>' + rich(p.l) + '</span>' + U((i ? '+' : '') + p.n, p.u) + '</div>';
      }).join('') + '</div><div class="total a pop" style="--d:' + last + '"><span>' + esc(s.total.l) + '</span>' + U(s.total.n, s.total.u) + '</div>' +
        (s.note ? '<p class="note a" style="--d:' + (last + 0.8) + '">' + rich(s.note) + '</p>' : ''),
        dur: DUR.stack + Math.max(0, n - 2) * 400,
        enter: function (el) { el.querySelectorAll('.blk').forEach(function (b, i) { spin(b, 0.5 + i * 0.5); }); spin(el.querySelector('.total'), last + 0.1); } };
    },
    board: function (s) {
      return { html: cap(s.cap, 0) + '<div class="fill"><div class="board">' + s.rows.slice(0, 5).map(function (r, i) {
        return '<div class="row a slide' + (i === s.hl ? ' row--hl' : '') + '" style="--d:' + (0.5 + i * 0.4) + '"><span>' + rich(r[0]) + '</span>' + U(r[1]) + '</div>';
      }).join('') + '</div>' + (s.note ? '<p class="note a" style="--d:2.6">' + rich(s.note) + '</p>' : '') + '</div>',
        enter: function (el) { el.querySelectorAll('.row').forEach(function (r, i) { spin(r, 0.6 + i * 0.4); }); } };
    },
    ladder: function (s) {
      var mx = Math.max.apply(null, s.rows.map(function (r) { return Math.max(size(r[1]) || 0, size(r[2]) || 0); })) || 1;
      var w = function (v) { return Math.max(6, (size(v) || 0) / mx * 100).toFixed(1) + '%'; };
      return { html: cap(s.cap, 0) + '<div class="fill">' + (s.sub ? '<p class="lad__sub a" style="--d:.3">' + esc(s.sub) + '</p>' : '') +
        '<div class="ladder' + (s.down ? ' ladder--down' : '') + '">' + s.rows.map(function (r, i) {
          return '<div class="a" style="--d:' + (0.5 + i * 0.55) + '"><div class="lad__h"><span>' + rich(r[0]) + '</span><em>' + esc(r[1]) + '</em></div>' +
            '<div class="lad__b"><i class="was" style="--w0:' + w(r[1]) + '"></i><i class="now"' + st({ '--w0': w(r[1]), '--w1': w(r[2]), '--d': 0.5 + i * 0.55 }) + '></i>' + U(r[2]) + '</div></div>';
        }).join('') + '</div>' + (s.note ? '<p class="note a" style="--d:3">' + rich(s.note) + '</p>' : '') + '</div>',
        dur: DUR.ladder + Math.max(0, s.rows.length - 3) * 500,
        enter: function (el) { el.querySelectorAll('.lad__b').forEach(function (b, i) { spin(b, 0.9 + i * 0.55); }); } };
    },
    grid: function (s) {
      var k = 0, h = '<div class="rate" style="--n:' + s.cols.length + '"><span></span>' + s.cols.map(function (c) { return '<span class="a" style="--d:.3">' + esc(c) + '</span>'; }).join('');
      s.rows.forEach(function (r) {
        h += '<b class="a" style="--d:.4">' + esc(r.h) + '</b>' + r.cells.map(function (v) {
          var p = parseFloat(v) || 0, top = p >= 100, d = (0.6 + (k++) * 0.16).toFixed(2);
          return '<div class="cell' + (top ? ' cell--top' : '') + '"' + st({ '--a': Math.max(0.12, p / 100).toFixed(2), '--d': top ? 2.4 : d }) + '>' + U(v) + '</div>';
        }).join('');
      });
      return { html: cap(s.cap, 0) + '<div class="fill">' + h + '</div>' + (s.note ? '<p class="note a" style="--d:2.8">' + rich(s.note) + '</p>' : '') + '</div>',
        enter: function (el) { el.querySelectorAll('.cell').forEach(function (c, i) { spin(c, c.classList.contains('cell--top') ? 2.4 : 0.6 + i * 0.16); }); } };
    },
    steps: function (s) {
      return { html: cap(s.cap, 0) + '<div class="fill"><div class="steps">' + s.items.slice(0, 4).map(function (x, i) {
        return '<div class="step a" style="--d:' + (0.5 + i * 0.55) + '"><i class="num">' + (i + 1) + '</i><b>' + rich(x.t) + '</b>' + (x.d ? '<span>' + rich(x.d) + '</span>' : '') + '</div>';
      }).join('') + '</div></div>' };
    },
    tally: function (s) {
      return { html: cap(s.cap, 0) + '<div class="fill tally"><div class="tally__big a pop" style="--d:.3"><span class="num">0</span><small>' + esc(s.unit || '') + '</small></div><div class="dots">' +
        s.items.map(function (x, i) { return '<div class="dot a" style="--d:' + (0.4 + i * 0.08) + '"><i>' + (i + 1) + '</i>' + esc(x) + '</div>'; }).join('') + '</div></div>',
        timed: s.items.map(function (x, i) {
          return { at: 900 + i * 520, fn: function (el) {
            el.querySelectorAll('.dot')[i].classList.add('lit');
            var n = el.querySelector('.tally__big .num'); n.textContent = String(i + 1); n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump');
          } };
        }),
        enter: function (el) { el.querySelector('.tally__big .num').textContent = '0'; el.querySelectorAll('.dot').forEach(function (d) { d.classList.remove('lit'); }); } };
    },
    points: function (s) {
      var n = s.items.length;
      return { html: cap(s.cap, 0) + '<div class="fill"><div class="points' + (n === 3 ? ' points--3' : '') + '">' + s.items.map(function (x, i) {
        return '<div class="pt a pop" style="--d:' + (0.5 + i * 0.45) + '"><b>' + rich(x.t) + '</b>' + (x.d ? '<span>' + rich(x.d) + '</span>' : '') + '</div>';
      }).join('') + '</div></div>' };
    },
    checks: function (s) {
      return { html: cap(s.cap, 0) + '<div class="fill"><ul class="checks">' + s.items.slice(0, 3).map(function (x, i) {
        return '<li class="a slide" style="--d:' + (0.5 + i * 0.5) + '"><i>✓</i>' + rich(x) + '</li>';
      }).join('') + '</ul></div>' };
    },
    price: function (s) {
      return { html: cap(s.cap, 0) + '<div class="fill"><div class="tag"><div class="tag__pre">' + esc(s.pre) + '</div>' + U(s.n, s.u) +
        (s.sub ? '<p class="tag__sub">' + esc(s.sub) + '</p>' : '') + '</div></div>',
        enter: function (el) { spin(el.querySelector('.tag'), 0.9); } };
    }
  };

  /* ---------- 대본이 없는 담보: strategies.js 블록으로 자동 구성 ---------- */
  function find(B, type, test) { for (var i = 0; i < B.length; i++) if (B[i].type === type && (!test || test(B[i]))) return B[i]; return null; }
  function autoBoard(it) {
    var B = it.blocks || [], vs = find(B, 'vs'), sum = find(B, 'sum', function (b) { return b.total; }), stt = find(B, 'stats');
    var lines = String(it.hero.title).split('\n'), num = '', unit = '';
    if (vs) { num = vs.right.n; unit = vs.right.u; } else if (sum) { num = sum.total.n; unit = sum.total.u; } else if (stt) { num = stt.items[0].n; unit = stt.items[0].u; }
    var sc = [];
    if (vs) sc.push({ t: 'vs', cap: vs.title, L: vs.left, R: vs.right, note: vs.note });
    if (stt) sc.push({ t: 'count', cap: stt.title, items: stt.items });
    if (sum) sc.push({ t: 'stack', cap: sum.title, parts: sum.parts, total: sum.total, note: sum.note });
    var stp = find(B, 'steps'); if (stp && sc.length < 3) sc.push({ t: 'steps', cap: stp.title, items: stp.items });
    var ck = find(B, 'checks'); if (ck) sc.push({ t: 'checks', cap: ck.title, items: ck.items });
    return { hook: { tag: it.tag, pre: plain(lines[0]), num: num, unit: unit, cap: lines.slice(1).join(' ') || it.hero.sub, foot: it.name }, scenes: sc.slice(0, 4) };
  }

  /* ---------- 끝 장면 ---------- */
  function outro() {
    var notes = [];
    V.ids.forEach(function (id) { var n = find(DATA.ITEMS[id].blocks || [], 'notes'); if (n) notes = notes.concat(n.items.slice(0, V.ids.length > 1 ? 1 : 2)); });
    /* 내 보험 점검표: 담보마다 '있음?' 칸이 깜빡인다 */
    var sheet = '<div class="chk a pop" style="--d:.7"><div class="chk__h">내 보험 점검표</div>' + V.ids.map(function (id, i) {
      return '<div class="chk__r" style="--i:' + i + '"><span>' + esc(DATA.ITEMS[id].tag) + '</span><b>있을까?</b></div>';
    }).join('') + '</div>';
    var html = '<div class="fill" style="justify-content:flex-start;gap:calc(var(--u)*4)"><span class="kick a pop" style="--d:0">내 보험 확인</span>' +
      cap((V.to ? V.to + '님 보험에도\n' : '내 보험에도\n') + '**있을까요?**', 0.15, 'cta__h') + sheet +
      '<p class="cta__p a" style="--d:1.2"></p>' +
      (notes.length ? '<div class="notes a" style="--d:1.6"><h3>알아두실 점</h3><ul>' + notes.map(function (t) { return '<li>' + rich(t) + '</li>'; }).join('') + '<li>' + esc(FOOT) + '</li></ul></div>' : '') + '</div>';
    return { html: html, dur: DUR.outro, kind: 'outro', fill: function (el) {
      el.querySelector('.cta__p').textContent = (V.c ? V.c + ' 컨설턴트에게 ' : '담당 컨설턴트에게 ') + '편하게 물어보세요. 겹치는지, 빠진 곳은 없는지 같이 봐 드려요.';
    } };
  }

  /* ---------- 재생 ---------- */
  var stage = document.getElementById('stage'), S = [], cur = -1, t0 = 0, elapsed = 0, paused = false, fills = [], flash;

  function make(kind, spec, it, idx, total) {
    var r = kind === 'hook' ? T.hook(spec, it, idx, total) : kind === 'outro' ? outro() : (T[spec.t] ? T[spec.t](spec) : null);
    if (!r) return null;
    var el = document.createElement('section'); el.className = 'sc sc--' + (kind === 'hook' ? 'hook' : kind === 'outro' ? 'cta' : spec.t);
    el.innerHTML = r.html;
    if (r.fill) r.fill(el);
    return { el: el, dur: r.dur || DUR[spec && spec.t] || 5000, enter: r.enter, timed: r.timed || [], hook: kind === 'hook', outro: kind === 'outro' };
  }

  function go(i) {
    if (i >= S.length) i = 0; /* 다 보면 처음부터 다시 */
    if (i < 0) i = 0;
    if (paused) { paused = false; stage.classList.remove('paused'); }
    if (cur > -1) S[cur].el.classList.remove('on');
    var s = S[i]; void s.el.offsetWidth; s.el.classList.add('on');
    s.timed.forEach(function (x) { x.done = false; });
    if (s.enter) s.enter(s.el);
    flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
    cur = i; elapsed = 0; t0 = performance.now();
    stage.classList.toggle('end', !!s.outro);
    fills.forEach(function (f, k) { f.style.width = k < i ? '100%' : '0'; });
    if (window.sytrack) { if (s.hook && s.id) window.sytrack('pick', 'short-' + s.id); if (s.outro) window.sytrack('pick', 'short-end'); }
  }
  function tick(now) {
    requestAnimationFrame(tick);
    if (paused || cur < 0) return;
    var s = S[cur], e = elapsed + (now - t0);
    s.timed.forEach(function (x) { if (!x.done && e >= x.at) { x.done = true; x.fn(s.el); } });
    if (fills[cur]) fills[cur].style.width = Math.min(100, e / s.dur * 100) + '%';
    if (e >= s.dur) go(cur + 1);
  }
  function pause(on) {
    if (on === paused) return;
    if (on) elapsed += performance.now() - t0; else t0 = performance.now();
    paused = on; stage.classList.toggle('paused', on);
  }
  function controls() {
    var downAt = 0, holdT = 0, held = false;
    stage.addEventListener('pointerdown', function () {
      downAt = Date.now(); held = false;
      holdT = setTimeout(function () { held = true; pause(true); }, 220);
    });
    stage.addEventListener('pointerup', function (ev) {
      if (!downAt) return;
      clearTimeout(holdT); downAt = 0;
      if (held) { pause(false); return; }
      var r = stage.getBoundingClientRect();
      go(ev.clientX - r.left < r.width * 0.3 ? cur - 1 : cur + 1);
    });
    stage.addEventListener('pointercancel', function () { clearTimeout(holdT); downAt = 0; if (held) pause(false); });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight') go(cur + 1); else if (ev.key === 'ArrowLeft') go(cur - 1); else if (ev.key === ' ') { ev.preventDefault(); pause(!paused); }
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(true); });
  }

  /* 첫 장면 큰 숫자: 숫자 + 단위가 한 줄에 꽉 차도록 실제 폭을 재서 글자 크기 조절 */
  function fitMega() {
    stage.querySelectorAll('.mega').forEach(function (m) {
      var nu = m.querySelector('.nu'), mz = 46;
      m.style.setProperty('--mz', mz);
      while (mz > 16 && nu.scrollWidth > m.clientWidth) { mz -= 1; m.style.setProperty('--mz', mz); }
    });
  }

  function start() {
    stage.innerHTML = '<div class="bg"><i></i><i></i><i></i></div><div class="grid-bg"></div><div class="vignette"></div>';
    if (!V.ids.length) { stage.insertAdjacentHTML('beforeend', '<p class="missing">쇼츠를 찾지 못했어요.<br>받으신 링크를 다시 눌러 보시거나 담당 컨설턴트에게 물어봐 주세요.</p>'); return; }
    V.ids.forEach(function (id, i) {
      var it = DATA.ITEMS[id], bd = BOARD[id] || autoBoard(it);
      var h = make('hook', bd.hook, it, i, V.ids.length); h.id = id; S.push(h);
      (bd.scenes || []).forEach(function (sp) { var s = make('scene', sp); if (s) S.push(s); });
    });
    S.push(make('outro'));

    var bar = document.createElement('div'); bar.className = 'bars';
    S.forEach(function () { var i = document.createElement('i'); var b = document.createElement('b'); i.appendChild(b); bar.appendChild(i); fills.push(b); });
    var head = document.createElement('div'); head.className = 'head';
    head.innerHTML = '<i>✦</i><span></span><em></em>';
    head.querySelector('span').textContent = V.c ? V.c + ' 컨설턴트' : '이달의 보장';
    var mid = DATA.ITEMS[V.ids[0]].month, mm = (DATA.MONTHS || []).filter(function (x) { return x.id === mid; })[0];
    head.querySelector('em').textContent = (mm ? mm.label : '') + ' 새 보장';
    flash = document.createElement('div'); flash.className = 'flash';
    var foot = document.createElement('p'); foot.className = 'foot'; foot.textContent = FOOT;
    var tip = document.createElement('p'); tip.className = 'tip'; tip.textContent = '누르면 넘어가요 · 꾹 누르면 멈춰요';
    S.forEach(function (s) { stage.appendChild(s.el); });
    [bar, head, flash, foot, tip].forEach(function (x) { stage.appendChild(x); });
    document.title = (V.to ? V.to + '님 · ' : '') + V.ids.map(function (id) { return DATA.ITEMS[id].tag; }).join(' · ') + ' 쇼츠';

    controls();
    /* 글꼴이 다 온 뒤 시작 (느린 인터넷에서 첫 장면이 흘러가 버리지 않게), 최대 2.5초까지만 기다린다 */
    var begun = false;
    function begin() { if (begun) return; begun = true; fitMega(); go(0); requestAnimationFrame(tick); }
    window.addEventListener('resize', fitMega);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(begin); else begin();
    setTimeout(begin, 2500);
  }
  start();
})();
