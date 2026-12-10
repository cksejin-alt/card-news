/* 탭 — [병명으로 특약 찾기] [담보 변천]  (자료 파일: riders.js · lex.js — tools/bosang_riders.py 로 만듦)
 * 자료: 메리츠 세일즈혁신TF 이헌수 「특약검색 · 보상시뮬레이터」(tool.html) 의 DATA · HISTORY · meai-lex
 * build.py 가 window.RIDER_DB / window.RIDER_HISTORY / MeaiLex 를 앞에 끼운 뒤 이 파일을 끼운다.
 */
(function () {
  'use strict';
  var DB = window.RIDER_DB, HIS = window.RIDER_HISTORY;
  if (!DB) return;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().replace(/[\s·\-,]/g, ''); }
  var LEX = window.MeaiLex ? window.MeaiLex.create(DB.codenames, DB.synonyms) : null;
  var CATNAME = {}; (DB.categories || []).forEach(function (c) { CATNAME[c.id] = c.label; });
  var MAX = 150;

  /* ── 질병코드 범위 비교: 'C00~C14' · 'C73' · 'D47.0' → [작은 키, 큰 키] ── */
  function bound(code, pad) { var k = code.replace('.', ''); while (k.length < 5) k += pad; return k; }
  function span(spec) {
    var p = String(spec).toUpperCase().split('~');
    return [bound(p[0].trim(), '0'), bound((p[1] || p[0]).trim(), '9')];
  }
  function overlap(a, b) { return a[0] <= b[1] && b[0] <= a[1]; }
  // 범위 넓이(좁을수록 그 병에 딱 맞는 특약) — 'C7300' → 글자 순번×10000 + 숫자
  function num(k) { return (k.charCodeAt(0) - 65) * 10000 + (parseInt(k.slice(1), 10) || 0); }
  function width(s) { return num(s[1]) - num(s[0]); }
  function inside(a, b) { return b[0] <= a[0] && a[1] <= b[1]; }

  function codesFor(q) {
    var t = q.trim(), out = {};
    if (/^[A-Za-z]\d{2}(\.\d+)?(~[A-Za-z]\d{2}(\.\d+)?)?$/.test(t)) out[t.toUpperCase()] = 1;
    [DB.synonyms[t], DB.aliases[t]].forEach(function (l) { (l || []).forEach(function (c) { out[c] = 1; }); });
    if (LEX) LEX.expand(t).codes.forEach(function (c) { out[c] = 1; });
    return Object.keys(out);
  }

  function search(q, prod) {
    var codes = q ? codesFor(q) : [], spans = codes.map(span), qn = norm(q), hits = [];
    DB.riders.forEach(function (r) {
      if (prod !== '전체' && r.p !== prod) return;
      var why = '', w = Infinity;
      if (spans.length && r.k.length) {
        var rs = r.k.map(span), xs = (r.x || []).map(span);
        spans.forEach(function (s) {
          if (xs.some(function (x) { return inside(s, x); })) return;
          rs.forEach(function (z) { if (overlap(s, z)) { why = 'code'; w = Math.min(w, width(z)); } });
        });
      }
      // 특약 전체 범위 합(넓을수록 뒤로) — 같은 좁기면 대상 병이 적은 특약 먼저
      if (!why && qn.length >= 2 && norm(r.n).indexOf(qn) !== -1) why = 'name';
      if (why) hits.push({ r: r, why: why, w: w, all: r.k.length });
    });
    hits.sort(function (a, b) {
      return (a.why === b.why ? 0 : a.why === 'code' ? -1 : 1) || a.w - b.w || a.all - b.all || a.r.n.localeCompare(b.r.n);
    });
    return { codes: codes, hits: hits };
  }

  /* ── 화면 ── */
  var css = '' +
    '.tabs{display:flex;gap:6px;margin:0 0 18px;padding:5px;border-radius:18px;background:rgba(120,20,40,.06);width:fit-content;max-width:100%;overflow-x:auto}' +
    '.tabs button{flex:0 0 auto;border:0;font:inherit;font-size:15.5px;font-weight:700;padding:11px 16px;border-radius:14px;background:transparent;color:var(--text2);cursor:pointer}' +
    '.tabs button.is-on{background:#fff;color:var(--ink);box-shadow:0 8px 18px -12px rgba(120,20,40,.5)}' +
    '.pane[hidden]{display:none}' +
    '.rp-meta{font-size:14px;color:var(--text2);margin:0 0 12px;line-height:1.6}.rp-meta code{background:#fff;padding:1px 6px;border-radius:6px;box-shadow:inset 0 0 0 1px var(--line);font-size:13px}' +
    '.rgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px}' +
    '.rcard{padding:14px 15px;border-radius:16px;background:#fff;box-shadow:inset 0 0 0 1px var(--line)}' +
    '.rcard b{display:block;font-size:15.5px;line-height:1.45;letter-spacing:-.01em}' +
    '.rcard .tg{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;font-size:12.5px}' +
    '.rcard .tg span{padding:2px 8px;border-radius:999px;background:var(--paper);box-shadow:inset 0 0 0 1px var(--line);color:var(--text2)}' +
    '.rcard .tg .pr{background:var(--ink);color:#fff;box-shadow:none}' +
    '.rcard .tg .nm{background:#FFF1CC;color:#7A4B00;box-shadow:none}' +
    '.hgroup{margin-bottom:22px}.hgroup h3{font-size:18px;margin:0 0 10px;letter-spacing:-.02em}' +
    '.hev{display:grid;grid-template-columns:78px 1fr;gap:12px;padding:12px 0;border-top:1px solid var(--line)}' +
    '.hev .d{font-weight:800;color:var(--red-d);font-size:15px}.hev b{font-size:15.5px}.hev .e{display:inline-block;margin-left:6px;font-size:12px;font-weight:700;padding:1px 8px;border-radius:999px;background:var(--pink);color:var(--red-d)}' +
    '.hev p{margin:4px 0 0;font-size:14.5px;line-height:1.6;color:var(--text2)}' +
    '.credit{margin-top:22px;font-size:13px;color:var(--mute);line-height:1.6}';
  document.head.insertAdjacentHTML('beforeend', '<style>' + css + '</style>');

  var wrap = document.querySelector('.wrap');
  var situ = document.createElement('section'); situ.className = 'pane'; situ.id = 'pane-situ';
  ['searchBox', 'hints', 'cats'].forEach(function (id) { situ.appendChild($(id)); });
  situ.appendChild(document.querySelector('.grid'));
  var note = $('note');
  wrap.insertBefore(situ, note);

  var prods = ['전체'].concat(DB.meta.products || []);
  var tabs = document.createElement('nav'); tabs.className = 'tabs'; tabs.setAttribute('role', 'tablist');
  tabs.innerHTML = '<button class="is-on" data-p="situ">상황별 보상</button><button data-p="rider">병명으로 특약 찾기</button>' + (HIS ? '<button data-p="hist">담보 변천</button>' : '');
  wrap.insertBefore(tabs, situ);

  var rider = document.createElement('section'); rider.className = 'pane'; rider.id = 'pane-rider'; rider.hidden = true;
  rider.innerHTML =
    '<div class="search" id="rBox"><iconify-icon icon="solar:magnifer-linear"></iconify-icon><input id="rq" type="search" placeholder="병명·질병코드·특약 이름 (예: 대장용종, 뇌졸중, C73, 깁스)" autocomplete="off"></div>' +
    '<div class="cats" id="rprod">' + prods.map(function (p, i) { return '<button data-prod="' + esc(p) + '" class="' + (i ? '' : 'is-on') + '">' + esc(p) + (i ? ' <span class="n">' + (DB.meta.prodcount[p] || '') + '</span>' : '') + '</button>'; }).join('') + '</div>' +
    '<p class="rp-meta" id="rmeta"></p><div class="rgrid" id="rlist"></div>' +
    '<p class="credit">특약 ' + DB.riders.length + '개 · 상품 ' + (prods.length - 1) + '개 · 자료: 메리츠 세일즈혁신TF 이헌수 「특약검색·보상시뮬레이터」 ' + esc(DB.meta.version) + '<br>어느 상품의 어느 특약이 그 병을 대상으로 하는지 찾아 주는 표예요. 지급 금액·면책·감액 조건은 약관 해당 쪽(p.)에서 꼭 확인하세요.</p>';
  wrap.insertBefore(rider, note);

  var hist = null;
  if (HIS) {
    hist = document.createElement('section'); hist.className = 'pane'; hist.id = 'pane-hist'; hist.hidden = true;
    hist.innerHTML = '<div class="search"><iconify-icon icon="solar:magnifer-linear"></iconify-icon><input id="hq" type="search" placeholder="담보 이름 (예: 암통치, 간병일당, 벌금)" autocomplete="off"></div>' +
      '<p class="rp-meta">고객이 <b>언제 가입했는지</b>에 따라 같은 이름의 담보라도 조건이 달라요. ' + esc(HIS.updated) + ' 기준.</p><div id="hlist"></div>';
    wrap.insertBefore(hist, note);
  }
  // 이 파일 뒤 '처음 글' 순서: 제목 설명도 탭에 맞춰 바꿈
  var H1 = document.querySelector('h1'), SUB = document.querySelector('.sub');
  var HEAD = {
    situ: [H1.innerHTML, SUB.innerHTML],
    rider: ['병명만 넣으면<br>보상하는 특약이 나와요', '통합간편·케어프리·운전자·치아·또또암 특약 ' + DB.riders.length + '개에서, 그 병(질병코드)을 대상으로 하는 특약을 찾아요.'],
    hist: ['담보가 언제<br>어떻게 바뀌었나', '출시·개정·판매중지 순서대로. 고객 가입 시기와 맞춰 보세요.']
  };

  var prod = '전체';
  function drawRider() {
    var q = $('rq').value.trim();
    if (!q) { $('rmeta').innerHTML = '병명이나 질병코드를 넣어 보세요. 일상 말(대장용종·중풍·쓸개돌)도 알아들어요.'; $('rlist').innerHTML = ''; return; }
    var res = search(q, prod), n = res.hits.length;
    var names = res.codes.slice(0, 6).map(function (c) { return '<code>' + esc(c) + '</code> ' + esc(DB.codenames[c] || ''); }).join(' · ');
    $('rmeta').innerHTML = (res.codes.length ? '찾은 질병코드: ' + names + (res.codes.length > 6 ? ' 외 ' + (res.codes.length - 6) + '개' : '') + '<br>' : '') +
      '<b>' + n + '개</b> 특약' + (n > MAX ? ' (앞 ' + MAX + '개만 표시 — 상품을 골라 좁혀 보세요)' : '');
    $('rlist').innerHTML = n ? res.hits.slice(0, MAX).map(function (h) {
      var r = h.r;
      return '<div class="rcard"><b>' + esc(r.n) + '</b><div class="tg"><span class="pr">' + esc(r.p) + '</span><span>' + esc(CATNAME[r.c] || r.c) + '</span><span>약관 p.' + esc(r.pg) + '</span>' +
        (h.why === 'name' ? '<span class="nm">이름에 "' + esc(q) + '"</span>' : '') + '</div></div>';
    }).join('') : '<div class="empty">맞는 특약이 없어요. 다른 병명이나 질병코드로 찾아보세요.</div>';
  }
  function drawHist() {
    var q = norm($('hq').value);
    $('hlist').innerHTML = HIS.groups.map(function (g) {
      var ev = g.events.filter(function (e) { return !q || norm(g.name + e.n + (e.syn || []).join('') + (e.note || '')).indexOf(q) !== -1; });
      if (!ev.length) return '';
      return '<div class="hgroup"><h3>' + esc(g.name) + '</h3>' + ev.map(function (e) {
        return '<div class="hev"><div class="d">' + esc(e.d) + '</div><div><b>' + esc(e.n) + '</b><span class="e">' + esc(e.e) + '</span>' + (e.note ? '<p>' + esc(e.note) + '</p>' : '') + '</div></div>';
      }).join('') + '</div>';
    }).join('') || '<div class="empty">맞는 담보가 없어요.</div>';
  }

  tabs.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-p]'); if (!b) return;
    tabs.querySelectorAll('button').forEach(function (x) { x.classList.toggle('is-on', x === b); });
    var p = b.dataset.p;
    situ.hidden = p !== 'situ'; rider.hidden = p !== 'rider'; if (hist) hist.hidden = p !== 'hist';
    note.hidden = p !== 'situ';
    H1.innerHTML = HEAD[p][0]; SUB.innerHTML = HEAD[p][1];
    if (p === 'hist') drawHist();
  });
  $('rq').addEventListener('input', drawRider);
  $('rprod').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-prod]'); if (!b) return; prod = b.dataset.prod;
    $('rprod').querySelectorAll('button').forEach(function (x) { x.classList.toggle('is-on', x === b); }); drawRider();
  });
  if (hist) $('hq').addEventListener('input', drawHist);
  drawRider();
})();
