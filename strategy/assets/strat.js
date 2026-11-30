/* 이달의 전략 — 고객 안내서 그리기
 * 링크: ?s=담보id(여러 개는 쉼표, 최대 3개)&c=컨설턴트&to=고객&p=전화
 * 화면 글자는 모두 textContent 로 넣고, **강조** 만 직접 바꾼다 (링크 값으로 HTML이 들어가지 않게)
 */
(function () {
  'use strict';
  var DATA = window.SY_STRATEGY || { MONTHS: [], ITEMS: {} };
  var MAX_PICK = 3;
  var q = new URLSearchParams(location.search);
  var clip = function (s, n) { return String(s || '').trim().slice(0, n); };
  var V = {
    ids: clip(q.get('s'), 80).split(',').filter(function (id) { return /^[a-z0-9-]+$/i.test(id) && Object.prototype.hasOwnProperty.call(DATA.ITEMS, id); }).slice(0, MAX_PICK),
    c: clip(q.get('c'), 12), to: clip(q.get('to'), 24), p: String(q.get('p') || '').replace(/[^\d]/g, '').slice(0, 11)
  };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }
  /* 데이터의 **강조** → <b class="hl"> (데이터는 우리가 쓴 글이지만 그래도 먼저 이스케이프) */
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b class="hl">$1</b>'); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function monthOf(id) { var m = DATA.MONTHS.filter(function (x) { return x.id === DATA.ITEMS[id].month; })[0]; return m || { label: '', full: '' }; }

  var R = {
    stats: function (b) {
      return '<div class="stats">' + b.items.map(function (it) {
        return '<div class="stat"><b class="num" data-count="' + esc(it.n) + '">' + esc(it.n) + '<small>' + esc(it.u || '') + '</small></b><span>' + rich(it.l) + '</span></div>';
      }).join('') + '</div>';
    },
    groups: function (b) {
      return '<ol class="groups">' + b.items.map(function (it) { return '<li><div><b>' + rich(it.name) + '</b><span>' + rich(it.desc || '') + '</span></div></li>'; }).join('') + '</ol>';
    },
    timeline: function (b) {
      var h = '<ol class="tl">' + b.items.map(function (it) {
        return '<li><div class="tl__when">' + esc(it.when) + '</div><div class="tl__row"><div><div class="tl__what">' + rich(it.what) + '</div>' +
          (it.tag ? '<span class="tl__tag">' + esc(it.tag) + '</span>' : '') + '</div>' + (it.amt ? '<b class="tl__amt num">' + esc(it.amt) + '</b>' : '') + '</div></li>';
      }).join('') + '</ol>';
      if (b.before && b.after) {
        h += '<div class="ba"><div class="b"><small>' + esc(b.before.l) + '</small><b class="num">' + esc(b.before.n) + '</b></div>' +
          '<div class="a"><small>' + esc(b.after.l) + '</small><b class="num">' + esc(b.after.n) + '</b></div></div>';
      }
      return h;
    },
    vs: function (b) {
      function side(x, cls) { return '<div class="' + cls + '"><small>' + esc(x.l) + '</small><b class="num">' + esc(x.n) + '<i>' + esc(x.u || '') + '</i></b>' + (x.sub ? '<p>' + rich(x.sub) + '</p>' : '') + '</div>'; }
      return '<div class="vs">' + side(b.left, 'l') + '<div class="mid">vs</div>' + side(b.right, 'r') + '</div>' + (b.note ? '<p class="note">' + rich(b.note) + '</p>' : '');
    },
    table: function (b) {
      var hl = b.hl;
      /* 짧은 값(숫자·금액)은 줄을 바꾸지 않는다 */
      function cell(tag, v, i) { var cls = [i === hl ? 'on' : '', String(v).replace(/\*\*/g, '').length <= 7 ? 'nw' : ''].join(' ').trim(); return '<' + tag + (cls ? ' class="' + cls + '"' : '') + '>' + rich(v) + '</' + tag + '>'; }
      return '<table class="tbl"><thead><tr>' + b.head.map(function (v, i) { return cell('th', v, i); }).join('') + '</tr></thead><tbody>' +
        b.rows.map(function (r) { return '<tr>' + r.map(function (v, i) { return cell(i === 0 ? 'th' : 'td', v, i); }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    },
    rate: function (b) {
      var n = b.cols.length;
      var h = '<div class="rate" style="--n:' + n + '"><div class="rate__row rate__head"><span></span>' + b.cols.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>';
      h += b.rows.map(function (r) {
        return '<div class="rate__row"><b>' + esc(r.h) + '</b>' + r.cells.map(function (v) {
          var pct = parseFloat(v) || 0; var a = v === '—' ? 0.04 : Math.max(0.08, pct / 100);
          return '<span class="rate__cell" style="--a:' + a.toFixed(2) + ';--c:' + (a > 0.45 ? '#fff' : 'var(--red-d)') + '">' + esc(v) + '</span>';
        }).join('') + '</div>';
      }).join('') + '</div>';
      return h + (b.note ? '<p class="note">' + rich(b.note) + '</p>' : '');
    },
    steps: function (b) { return '<ol class="steps">' + b.items.map(function (it) { return '<li><div><b>' + rich(it.t) + '</b><span>' + rich(it.d || '') + '</span></div></li>'; }).join('') + '</ol>'; },
    sum: function (b) {
      var h = '<div class="sum">' + b.parts.map(function (p, i) {
        return (i ? '<span class="op">+</span>' : '') + '<div><small>' + esc(p.l) + '</small><b class="num">' + esc(p.n) + '<i>' + esc(p.u || '') + '</i></b></div>';
      }).join('') + '</div>';
      if (b.total) h += '<div class="sum__total"><small>' + esc(b.total.l) + '</small><b class="num">' + esc(b.total.n) + '<i>' + esc(b.total.u || '') + '</i></b></div>';
      return h + (b.note ? '<p class="note">' + rich(b.note) + '</p>' : '');
    },
    checks: function (b) { return '<ul class="checks">' + b.items.map(function (t) { return '<li>' + rich(t) + '</li>'; }).join('') + '</ul>'; },
    notes: function (b) { return '<ul class="notes">' + b.items.map(function (t) { return '<li>' + rich(t) + '</li>'; }).join('') + '</ul>'; }
  };

  function block(b) {
    if (b.type === 'quote') return el('div', 'quote rv', rich(b.text));
    if (b.type === 'src') return el('p', 'src rv', '출처 · ' + b.items.map(esc).join(' · '));
    if (!R[b.type]) return null;
    var box = el('section', 'blk rv' + (b.type === 'notes' ? ' blk--notes' : ''));
    box.innerHTML = (b.title ? '<h2>' + rich(b.title) + '</h2>' : '') + (b.sub ? '<p class="sub">' + rich(b.sub) + '</p>' : '') + R[b.type](b);
    return box;
  }

  function strategy(id, i) {
    var it = DATA.ITEMS[id];
    var wrap = el('article', 'strat'); wrap.id = 'st-' + id;
    var hero = el('header', 'hero rv');
    hero.innerHTML = '<span class="hero__tag"></span>' + (i === 0 && V.to ? '<p class="hero__to"></p>' : '') +
      '<h1>' + rich(it.hero.title) + '</h1><p class="hero__sub">' + rich(it.hero.sub) + '</p>' +
      (it.img ? '<img class="hero__img' + (it.img2 ? ' hero__img--pair' : '') + '" alt="" src="assets/img/' + esc(it.img) + '.webp">' : '') +
      (it.img2 ? '<img class="hero__img2" alt="" src="assets/img/' + esc(it.img2) + '.webp">' : '');
    hero.querySelector('.hero__tag').textContent = it.tag;
    if (hero.querySelector('.hero__to')) hero.querySelector('.hero__to').textContent = V.to + ' 고객님께 드리는 ' + monthOf(id).label + ' 보장 안내';
    wrap.appendChild(hero);
    it.blocks.forEach(function (b) { var n = block(b); if (n) wrap.appendChild(n); });
    return wrap;
  }

  function askBox() {
    var names = V.ids.map(function (id) { return DATA.ITEMS[id].name; }).join(', ');
    var box = el('section', 'ask rv');
    box.innerHTML = '<h2></h2><p></p><ol class="how"><li>원하시면 보험 증권(또는 보험 앱 화면)을 준비해 주세요</li><li>아래 버튼으로 편하게 물어보세요</li><li>지금 보장과 겹치는지, 빠진 곳은 없는지 함께 봐 드려요</li></ol><div class="btns"></div>';
    box.querySelector('h2').textContent = '나에게도 맞는지 궁금하다면';
    box.querySelector('p').textContent = (V.c ? V.c + ' 컨설턴트에게 ' : '담당 컨설턴트에게 ') + '편하게 물어보세요. 지금 가입한 보험과 겹치는지도 같이 봐 드려요.';
    var btns = box.querySelector('.btns');
    var ask = el('button', 'btn btn--kakao', '<span>카톡으로 물어보기</span>'); ask.type = 'button';
    ask.addEventListener('click', function () {
      var text = (V.c ? V.c + ' 컨설턴트님, ' : '') + '보내주신 ' + names + ' 안내 봤어요. 제 보험에도 맞는지 확인 도와주세요.';
      function viaCopy() { copy(text).then(function (ok) { toast(ok ? '물어볼 문장을 복사했어요. 카톡에 붙여넣어 보내세요' : '복사가 안 됐어요'); }); }
      if (navigator.share) { navigator.share({ text: text }).catch(function (err) { if (!err || err.name !== 'AbortError') viaCopy(); }); return; }
      viaCopy();
    });
    btns.appendChild(ask);
    if (V.p.length >= 9) {
      var tel = el('a', 'btn btn--tel', '<span></span>'); tel.href = 'tel:' + V.p;
      tel.querySelector('span').textContent = (V.c ? V.c + ' 컨설턴트에게 ' : '') + '전화하기';
      btns.appendChild(tel);
    }
    return box;
  }

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
    return Promise.resolve(fallback());
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } ta.remove(); return ok;
    }
  }
  function toast(msg) { var t = document.getElementById('toast'); t.textContent = msg; t.classList.add('is-on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('is-on'); }, 2600); }

  function render() {
    var root = document.getElementById('app');
    if (!V.ids.length) {
      root.appendChild(el('p', 'missing', '안내서를 찾지 못했어요.<br>받으신 링크를 다시 눌러 보시거나 담당 컨설턴트에게 물어봐 주세요.'));
      return;
    }
    var top = el('div', 'top', '<span class="from"><i>✦</i><span></span></span><span class="month"></span>');
    top.querySelector('.from span').textContent = V.c ? V.c + ' 컨설턴트가 보냈어요' : '보장 안내서';
    top.querySelector('.month').textContent = monthOf(V.ids[0]).full + ' 보장 전략';
    root.appendChild(top);
    if (V.ids.length > 1) {
      var chips = el('nav', 'chips'); chips.setAttribute('aria-label', '안내 목록');
      V.ids.forEach(function (id, i) { var a = el('a', i ? '' : 'is-on'); a.href = '#st-' + id; a.textContent = DATA.ITEMS[id].tag; chips.appendChild(a); });
      root.appendChild(chips);
    }
    V.ids.forEach(function (id, i) { root.appendChild(strategy(id, i)); });
    root.appendChild(askBox());
    root.appendChild(el('p', 'foot', '이 안내는 이해를 돕기 위한 요약이에요. 사례·금액은 예시이며, 실제 보장과 지급 조건은 가입하는 상품과 약관에 따라 달라요. 판매 조건은 회사 사정에 따라 바뀔 수 있어요.'));
    document.title = (V.to ? V.to + ' 고객님 · ' : '') + V.ids.map(function (id) { return DATA.ITEMS[id].tag; }).join(' · ') + ' 안내';
    /* 사용 기록(sytrack.js 는 defer 로 늦게 뜸): 어떤 담보 안내가 열렸는지 */
    window.addEventListener('load', function () { if (window.sytrack) V.ids.forEach(function (id) { window.sytrack('pick', id); }); });
  }

  /* 숫자 올라가기 */
  function countUp(b) {
    var raw = b.getAttribute('data-count'); var target = parseFloat(String(raw).replace(/,/g, ''));
    if (isNaN(target)) return;
    var dec = (String(raw).split('.')[1] || '').length; var unit = b.querySelector('small'); var t0 = null;
    function step(t) {
      if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 900); var v = target * (1 - Math.pow(1 - k, 3));
      b.firstChild.nodeValue = v.toFixed(dec); if (k < 1) requestAnimationFrame(step); else b.firstChild.nodeValue = raw;
    }
    if (unit) requestAnimationFrame(step);
  }

  function motion() {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var items = document.querySelectorAll('.rv');
    if (reduce || !('IntersectionObserver' in window)) { items.forEach(function (x) { x.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in'); io.unobserve(e.target);
        e.target.querySelectorAll('[data-count]').forEach(countUp);
      });
    }, { threshold: 0.12 });
    items.forEach(function (x) { io.observe(x); });
    var bar = document.querySelector('.progress');
    var chips = document.querySelectorAll('.chips a');
    window.addEventListener('scroll', function () {
      var h = document.documentElement; var max = h.scrollHeight - h.clientHeight;
      bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
      if (chips.length) {
        var cur = 0;
        V.ids.forEach(function (id, i) { var s = document.getElementById('st-' + id); if (s && s.getBoundingClientRect().top < 120) cur = i; });
        chips.forEach(function (a, i) { a.classList.toggle('is-on', i === cur); });
      }
    }, { passive: true });
  }

  render();
  motion();
})();
