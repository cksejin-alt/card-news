/* 보상 지식 — 'AI에게 질문하기'
 * 질문과 가까운 카드(window.BOSANG_ALL)를 골라 함께 보내면, 서버(_worker/ask.js)의 AI가 그 카드 안에서만 답한다.
 * 답 아래에 근거 카드를 보여 주고, 누르면 그 카드가 열린다(window.bosangSelect). */
(function () {
  'use strict';
  var DATA = window.BOSANG_ALL || [];
  var EXAMPLES = [
    '도수치료 실비는 몇 번까지 받을 수 있나요?',
    '피보험자가 의식이 없으면 가족이 대신 보험금 받을 수 있나요?',
    'MRI를 1박 2일 입원해서 찍으면 입원비로 받나요?',
    '질병으로 깁스해도 깁스치료비가 나오나요?'
  ];
  // 예시는 창을 열 때마다 보상 카드 제목(질문형) 중 무작위 4개 — 늘 자료에 근거가 있는 질문
  function pickExamples() {
    var pool = DATA.map(function (it) { return it.title; }).filter(function (t) { return /\?\s*$/.test(t) && t.length >= 10 && t.length <= 45; });
    if (pool.length < 4) return EXAMPLES;
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    return pool.slice(0, 4);
  }
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) { return String(s).toLowerCase().replace(/\s+/g, ''); }

  // ---- 질문과 가까운 카드 고르기 ----
  function hay(it, f) {
    var v = it[f];
    if (!v) return '';
    if (f === 'table') return norm(v.head.join(' ') + ' ' + v.rows.map(function (r) { return r.join(' '); }).join(' '));
    return norm(Array.isArray(v) ? v.join(' ') : v);
  }
  var FIELDS = [['title', 10], ['tags', 6], ['a', 3], ['points', 1], ['table', 2], ['warn', 1]];
  function wscore(it, w) { var s = 0; FIELDS.forEach(function (f) { if (hay(it, f[0]).indexOf(w) !== -1) s += f[1]; }); return s; }
  function terms(q) {
    // 묻는 말 끝("나오나요", "되나요")·흔한 말은 빼고 찾음 (제목마다 있어 엉뚱한 카드가 걸림)
    var STOP = /^(나오|나와|되나|돼요|받나|받을|하나|인가|몇|하면|했는데|이내|어떻|어떤|있나|건가|그럼|혹시|고객|보험금|보험|경우|다|두번다)/;
    var raw = q.replace(/[?!.,·~()\[\]"'“”‘’]/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 2 && !STOP.test(w); });
    var out = [];
    // 조사·끝말 떼기: "수술을"→"수술", "수술비에서"→"수술비" (_worker/ask.js 와 같음)
    var TAIL = /(에서는|에서|으로는|으로|에게|까지|부터|인가요|인가|이나|하고|하면|했는데|을|를|이|가|은|는|에|로|의|도|만|요)$/;
    raw.forEach(function (t) {
      var w0 = norm(t), s = w0.replace(TAIL, '');
      var w = s.length >= 2 ? s : (!TAIL.test(w0) ? w0 : '');
      if (w.length < 2) return;
      var tries = [w];
      for (var n = w.length - 1; n >= 2; n--) tries.push(w.slice(0, n));   // "수술하면" → "수술"
      for (var i = 0; i < tries.length; i++) {
        var hit = false; for (var k = 0; k < DATA.length; k++) if (wscore(DATA[k], tries[i])) { hit = true; break; }
        if (hit) { if (out.indexOf(tries[i]) === -1) out.push(tries[i]); break; }
      }
    });
    return out;
  }
  function pick(q) {
    var ws = terms(q).map(function (w) {
      var df = DATA.filter(function (it) { return wscore(it, w) > 0; }).length || 1;
      return { w: w, idf: Math.log(1 + DATA.length / df) };
    });
    return DATA.map(function (it) { return { it: it, s: ws.reduce(function (a, x) { return a + wscore(it, x.w) * x.idf; }, 0) }; })
      .filter(function (r) { return r.s > 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, 6).map(function (r) { return r.it; });
  }
  function cardText(it) {
    var t = '제목: ' + it.title + '\n답: ' + (it.a || '');
    if (it.table) t += '\n표: ' + it.table.head.join(' | ') + ' / ' + it.table.rows.map(function (r) { return r.join(' | '); }).join(' / ');
    if (it.points) t += '\n알아둘 것: ' + it.points.join(' / ');
    if (it.warn) t += '\n주의: ' + it.warn.join(' / ');
    if (it.check) t += '\n(예전 기준일 수 있음: ' + it.check + ')';
    return t;
  }

  // ---- 화면 ----
  var css = document.createElement('style');
  css.textContent =
    '.ask-card{display:flex;align-items:center;gap:14px;width:100%;box-sizing:border-box;margin:16px 0 6px;padding:16px 16px 16px 18px;border:0;border-radius:22px;background:linear-gradient(135deg,#2a0f16,#4a1220);color:#fff;font:inherit;text-align:left;cursor:pointer;box-shadow:0 18px 34px -18px rgba(74,18,32,.9);transition:transform .4s cubic-bezier(.16,1,.3,1)}' +
    '.ask-card:active{transform:scale(.98)}.ask-card .ic{flex:none;width:46px;height:46px;border-radius:15px;background:#E5262F;display:flex;align-items:center;justify-content:center;font-size:26px}' +
    '.ask-card .tx{flex:1;min-width:0}.ask-card .t1{display:flex;align-items:center;gap:6px;font-size:17px;font-weight:800}.ask-card .t1 small{font-size:10.5px;font-weight:700;background:rgba(255,255,255,.18);padding:2px 7px;border-radius:999px}' +
    '.ask-card .t2{margin-top:3px;font-size:13.5px;color:#f3c9d0;line-height:1.45;word-break:keep-all}.ask-card .go{flex:none;font-size:22px;color:#fff;opacity:.85}' +
    '.find-label{display:flex;align-items:center;gap:8px;margin:18px 0 8px;font-size:14px;font-weight:800;color:#3f3f46}.find-label::after{content:"";flex:1;height:1px;background:#ececec}.find-label span{font-weight:600;color:#a1a1aa;font-size:12.5px}' +
    '.ask-bg{position:fixed;inset:0;z-index:2147483000;background:rgba(30,10,15,.45);display:none;align-items:center;justify-content:center;padding:16px}.ask-bg.on{display:flex}' +
    '.ask-box{width:100%;max-width:620px;max-height:92dvh;overflow:auto;background:#fff;border-radius:26px;padding:22px 20px 20px;box-shadow:0 30px 80px -20px rgba(0,0,0,.35)}' +
    '.ask-box h2{margin:0 0 4px;font-size:21px;display:flex;align-items:center;gap:8px}.ask-box .x{margin-left:auto;border:0;background:#f4f4f5;border-radius:999px;width:36px;height:36px;font-size:18px;cursor:pointer}' +
    '.ask-box .lead{margin:0 0 12px;color:#71717a;font-size:14px;line-height:1.6}' +
    '.ask-box textarea{width:100%;box-sizing:border-box;min-height:84px;border:1.5px solid #f1d5da;border-radius:16px;padding:12px 14px;font:inherit;font-size:16px;line-height:1.55;resize:vertical}' +
    '.ask-box textarea:focus{outline:none;border-color:#E5262F}' +
    '.ask-ex{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 12px}.ask-ex button{border:1px solid #f1d5da;background:#fff7f8;color:#7a1f2e;border-radius:999px;padding:7px 12px;font:inherit;font-size:13.5px;cursor:pointer;text-align:left}' +
    '.ask-ex .more{background:#fff;color:#a1a1aa;border-style:dashed}' +
    '.ask-go{width:100%;border:0;border-radius:16px;padding:14px;background:#E5262F;color:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer}.ask-go:disabled{opacity:.55;cursor:wait}' +
    '.ask-ans{margin-top:16px;padding:16px;border-radius:18px;background:#1f1416;color:#fff;font-size:15.5px;line-height:1.75;white-space:pre-wrap;display:none}.ask-ans.on{display:block}' +
    '.ask-ans .ref{display:inline-block;margin:0 2px;padding:0 7px;border-radius:999px;background:#E5262F;color:#fff;font-size:12px;font-weight:800;cursor:pointer;border:0}' +
    '.ask-src{margin-top:12px;display:none}.ask-src.on{display:block}.ask-src h3{font-size:14px;margin:0 0 6px;color:#3f3f46}' +
    '.ask-src button{display:block;width:100%;text-align:left;margin:5px 0;padding:10px 12px;border:1px solid #eee;border-radius:12px;background:#fafafa;font:inherit;font-size:14px;cursor:pointer}.ask-src b{color:#E5262F;margin-right:6px}' +
    '.ask-ans .ref.wk{background:#52525b;cursor:default}.wkrow{margin:5px 0;padding:10px 12px;border-radius:12px;background:#f4f4f5;font-size:14px;color:#3f3f46}.wkrow b{color:#52525b;margin-right:6px}' +
    '.ask-warn{margin-top:12px;font-size:12.5px;color:#a1a1aa;line-height:1.6}' +
    '.ask-dots::after{content:"";animation:askd 1.2s steps(4) infinite}@keyframes askd{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}';
  document.head.appendChild(css);

  var openBtn = document.createElement('button');
  openBtn.className = 'ask-card'; openBtn.type = 'button';
  openBtn.innerHTML = '<span class="ic"><iconify-icon icon="solar:magic-stick-3-bold"></iconify-icon></span>' +
    '<span class="tx"><span class="t1">AI에게 질문하기 <small>베타</small></span>' +
    '<span class="t2">고객이 물어본 문장 그대로 적으면 AI가 답해 드려요</span></span>' +
    '<iconify-icon class="go" icon="solar:alt-arrow-right-linear"></iconify-icon>';
  // 아래 검색창은 'AI 아님 · 단어로 카드 찾기'라고 따로 이름표를 붙여 헷갈리지 않게
  var findLabel = document.createElement('div');
  findLabel.className = 'find-label';
  findLabel.innerHTML = '<iconify-icon icon="solar:magnifer-linear"></iconify-icon>카드에서 직접 찾기 <span>단어로 검색</span>';
  var anchor = $('searchBox');
  if (anchor) { anchor.parentNode.insertBefore(openBtn, anchor); anchor.parentNode.insertBefore(findLabel, anchor); }

  var bg = document.createElement('div');
  bg.className = 'ask-bg';
  bg.innerHTML = '<div class="ask-box" role="dialog" aria-modal="true" aria-labelledby="askTitle">' +
    '<h2 id="askTitle"><iconify-icon icon="solar:magic-stick-3-bold" style="color:#E5262F"></iconify-icon>AI에게 질문하기<button class="x" id="askX" aria-label="닫기">✕</button></h2>' +
    '<p class="lead">고객이 물어본 그대로 적어 보세요. 스영툴 보상 자료 안에서 찾아 답하고, 근거 카드도 보여 드려요.</p>' +
    '<textarea id="askQ" maxlength="300" placeholder="예: 도수치료 실비는 몇 번까지 받을 수 있나요?"></textarea>' +
    '<div class="ask-ex" id="askEx"></div>' +
    '<button class="ask-go" id="askGo" type="button">질문하기</button>' +
    '<div class="ask-ans" id="askAns" aria-live="polite"></div>' +
    '<div class="ask-src" id="askSrc"></div>' +
    '<p class="ask-warn">AI 답은 틀릴 수 있어요. 고객에게 안내하기 전에 근거 카드와 해당 상품 약관을 꼭 확인하세요. 최종 지급 여부는 보험사 심사로 정해집니다.</p>' +
    '</div>';
  document.body.appendChild(bg);

  var lastCards = [];
  function fillEx() {
    var ex = pickExamples();
    $('askEx').innerHTML = ex.map(function (e) { return '<button type="button">' + esc(e) + '</button>'; }).join('') + '<button type="button" class="more" data-more="1">↻ 다른 예시</button>';
    $('askQ').placeholder = '예: ' + ex[0];
  }
  fillEx();
  function open() { if (!$('askQ').value) fillEx(); bg.classList.add('on'); setTimeout(function () { $('askQ').focus(); }, 50); }
  function close() { bg.classList.remove('on'); }
  openBtn.addEventListener('click', open);
  $('askX').addEventListener('click', close);
  bg.addEventListener('click', function (e) { if (e.target === bg) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bg.classList.contains('on')) close(); });
  $('askEx').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.more) { fillEx(); return; } $('askQ').value = b.textContent; ask(); });
  $('askGo').addEventListener('click', ask);
  $('askQ').addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) ask(); });

  function goCard(i) {
    var it = lastCards[i];
    if (!it || !window.bosangSelect) return;
    close(); window.bosangSelect(it.id);
  }
  $('askAns').addEventListener('click', function (e) { var b = e.target.closest('.ref'); if (b) goCard(Number(b.dataset.i)); });
  $('askSrc').addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (b) goCard(Number(b.dataset.i)); });

  var lastWiki = [], lastYak = [];
  function show(text) {
    // [1] 같은 자료 번호: 카드는 누르면 열리는 단추, 보험위키 단락은 이름표
    var html = esc(text).replace(/\[(\d{1,2})\]/g, function (m, n) {
      var i = Number(n) - 1;
      if (lastCards[i]) return '<button class="ref" data-i="' + i + '" title="' + esc(lastCards[i].title) + '">' + n + '</button>';
      var w = lastWiki.filter(function (x) { return x.n === Number(n); })[0];
      if (w) return '<span class="ref wk" title="보험위키: ' + esc(w.page + ' › ' + w.sec) + '">위키 ' + n + '</span>';
      var y = lastYak.filter(function (x) { return x.n === Number(n); })[0];
      return y ? '<span class="ref wk" title="' + esc(y.doc) + ' 약관 PDF ' + y.page + '쪽">약관 ' + y.page + '쪽</span>' : m;
    });
    $('askAns').innerHTML = html; $('askAns').classList.add('on');
  }

  function ask() {
    var q = $('askQ').value.trim();
    if (q.length < 4) { $('askQ').focus(); return; }
    lastCards = pick(q);
    $('askGo').disabled = true; $('askGo').innerHTML = '<span class="ask-dots">자료를 찾아 답을 만드는 중</span>';
    $('askAns').classList.add('on'); $('askAns').textContent = '잠시만요, 보상 자료에서 찾고 있어요…';
    $('askSrc').classList.remove('on');
    fetch('/api/ask', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
      body: JSON.stringify({ q: q, cards: lastCards.map(function (it) { return { t: cardText(it) }; }) })
    }).then(function (r) { return r.json().catch(function () { return { ok: false, error: '답을 읽지 못했어요.' }; }); })
      .then(function (j) {
        if (!j.ok) { $('askAns').textContent = j.error || '답을 받지 못했어요. 잠시 뒤 다시 눌러 주세요.'; return; }
        lastWiki = j.wiki || [];
        lastYak = j.yak || [];
        show(j.answer);
        var h = '';
        if (lastCards.length) h += '<h3>근거로 본 카드 (누르면 열려요)</h3>' + lastCards.map(function (it, i) { return '<button type="button" data-i="' + i + '"><b>' + (i + 1) + '</b>' + esc(it.title) + '</button>'; }).join('');
        if (lastWiki.length) h += '<h3 style="margin-top:12px">함께 본 보험위키 (약관·분류표 정리)</h3>' + lastWiki.map(function (w) { return '<div class="wkrow"><b>위키 ' + w.n + '</b>' + esc(w.page) + ' › ' + esc(w.sec) + '</div>'; }).join('');
        if (lastYak.length) h += '<h3 style="margin-top:12px">함께 본 약관 원문</h3>' + lastYak.map(function (y) { return '<div class="wkrow"><b>약관</b>' + esc(y.doc) + ' · PDF ' + y.page + '쪽</div>'; }).join('');
        if (h) { $('askSrc').innerHTML = h; $('askSrc').classList.add('on'); }
      })
      .catch(function () { $('askAns').textContent = '인터넷 연결을 확인하고 다시 눌러 주세요.'; })
      .then(function () { $('askGo').disabled = false; $('askGo').textContent = '질문하기'; });
  }
})();
