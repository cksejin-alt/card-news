/* 이달의 전략 — 고객 안내서 그리기
 * 링크: ?s=담보id(여러 개는 쉼표, 최대 3개)&c=컨설턴트&to=고객&p=전화&l=zh|ru|vi
 *   (짧은 링크 card-news/s/?토큰 은 이 주소로 풀어서 넘어온다 — short.js)
 * 언어(l)가 있으면 assets/strategies.{l}.js 번역을 불러와 담보 글을 바꾸고, 화면 문구는 아래 UI 사전에서 고른다.
 * 화면 글자는 모두 textContent 로 넣고, **강조** 만 직접 바꾼다 (링크 값으로 HTML이 들어가지 않게)
 */
(function () {
  'use strict';
  var DATA = window.SY_STRATEGY || { MONTHS: [], ITEMS: {} };
  var MAX_PICK = 3;
  var I18N_V = '1'; /* 번역 파일을 고치면 올린다 */
  var q = new URLSearchParams(location.search);
  var clip = function (s, n) { return String(s || '').trim().slice(0, n); };
  var V = {
    ids: clip(q.get('s'), 80).split(',').filter(function (id) { return /^[a-z0-9-]+$/i.test(id) && Object.prototype.hasOwnProperty.call(DATA.ITEMS, id); }).slice(0, MAX_PICK),
    c: clip(q.get('c'), 12), to: clip(q.get('to'), 24), p: String(q.get('p') || '').replace(/[^\d]/g, '').slice(0, 11),
    l: ['zh', 'ru', 'vi'].indexOf(q.get('l')) > -1 ? q.get('l') : 'ko'
  };

  /* ---------- 화면 문구 (담보 글은 strategies.{언어}.js) ---------- */
  var RU_MONTH = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  var RU_MONTH_IN = ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'];
  var UI = {
    ko: {
      from: function (c) { return c ? c + ' 컨설턴트가 보냈어요' : '보장 안내서'; },
      month: function (y, m, mm) { return mm.full + ' 보장 전략'; },
      to: function (to, y, m, mm) { return to + ' 고객님께 드리는 ' + mm.label + ' 보장 안내'; },
      chips: '안내 목록', askH: '나에게도 맞는지 궁금하다면',
      askP: function (c) { return (c ? c + ' 컨설턴트에게 ' : '담당 컨설턴트에게 ') + '편하게 물어보세요. 지금 가입한 보험과 겹치는지도 같이 봐 드려요.'; },
      how: ['원하시면 보험 증권(또는 보험 앱 화면)을 준비해 주세요', '아래 버튼으로 편하게 물어보세요', '지금 보장과 겹치는지, 빠진 곳은 없는지 함께 봐 드려요'],
      kakao: '카톡으로 물어보기',
      askMsg: function (c, names) { return (c ? c + ' 컨설턴트님, ' : '') + '보내주신 ' + names + ' 안내 봤어요. 제 보험에도 맞는지 확인 도와주세요.'; },
      copied: '물어볼 문장을 복사했어요. 카톡에 붙여넣어 보내세요', copyFail: '복사가 안 됐어요',
      tel: function (c) { return (c ? c + ' 컨설턴트에게 ' : '') + '전화하기'; },
      foot: '이 안내는 이해를 돕기 위한 요약이에요. 사례·금액은 예시이며, 실제 보장과 지급 조건은 가입하는 상품과 약관에 따라 달라요. 판매 조건은 회사 사정에 따라 바뀔 수 있어요.',
      missing: '안내서를 찾지 못했어요.<br>받으신 링크를 다시 눌러 보시거나 담당 컨설턴트에게 물어봐 주세요.',
      src: '출처', title: function (to, tags) { return (to ? to + ' 고객님 · ' : '') + tags + ' 안내'; }
    },
    zh: {
      from: function (c) { return c ? c + ' 顾问发来的说明' : '保障说明'; },
      month: function (y, m) { return y + '年' + m + '月 保障策略'; },
      to: function (to, y, m) { return '致' + to + '客户的' + m + '月保障说明'; },
      chips: '说明目录', askH: '想知道是否适合自己？',
      askP: function (c) { return (c ? c + '顾问' : '负责顾问') + '随时为您解答，也可以一起看看和现有保险是否重复。'; },
      how: ['方便的话，请准备好保险单（或保险App画面）', '点击下方按钮随时咨询', '一起确认是否与现有保障重复、有没有遗漏'],
      kakao: '用KakaoTalk咨询',
      askMsg: function (c, names) { return (c ? c + '顾问，' : '') + '我看了您发来的' + names + '说明，请帮我确认是否适合我的保险。'; },
      copied: '已复制咨询内容，请粘贴到KakaoTalk发送', copyFail: '复制失败',
      tel: function (c) { return c ? '给' + c + '顾问打电话' : '打电话'; },
      foot: '本说明是为方便理解而整理的摘要。案例和金额均为示例，实际保障和理赔条件以所投保的产品及条款为准。销售条件可能因公司情况而变更。',
      missing: '找不到说明。<br>请重新点击收到的链接，或咨询负责顾问。',
      src: '出处', title: function (to, tags) { return (to ? to + '客户 · ' : '') + tags + ' 说明'; }
    },
    ru: {
      from: function (c) { return c ? 'От консультанта ' + c : 'Памятка о страховании'; },
      month: function (y, m) { var s = RU_MONTH[m - 1] + ' ' + y; return s.charAt(0).toUpperCase() + s.slice(1); },
      to: function (to, y, m) { return to + ', что нового в страховании в ' + RU_MONTH_IN[m - 1]; },
      chips: 'Содержание', askH: 'Подходит ли это вам?',
      askP: function (c) { return 'Спросите ' + (c ? 'консультанта ' + c : 'своего консультанта') + ' — заодно проверим, не пересекается ли это с вашими полисами.'; },
      how: ['По желанию подготовьте полис (или экран страхового приложения)', 'Задайте вопрос кнопкой ниже', 'Вместе проверим пересечения и пробелы в защите'],
      kakao: 'Спросить в KakaoTalk',
      askMsg: function (c, names) { return (c ? c + ', з' : 'З') + 'дравствуйте! Я посмотрел(а) памятку: ' + names + '. Помогите проверить, подходит ли это к моей страховке.'; },
      copied: 'Текст вопроса скопирован. Вставьте его в KakaoTalk', copyFail: 'Не удалось скопировать',
      tel: function (c) { return c ? 'Позвонить консультанту ' + c : 'Позвонить'; },
      foot: 'Это краткая памятка для удобства. Примеры и суммы условны; фактическая защита и условия выплат зависят от продукта и правил страхования. Условия продаж могут измениться по решению компании.',
      missing: 'Памятка не найдена.<br>Откройте ссылку ещё раз или спросите своего консультанта.',
      src: 'Источники', title: function (to, tags) { return (to ? to + ' · ' : '') + tags + ' — памятка'; }
    },
    vi: {
      from: function (c) { return c ? 'Tư vấn viên ' + c + ' gửi' : 'Hướng dẫn bảo hiểm'; },
      month: function (y, m) { return 'Chiến lược tháng ' + m + '/' + y; },
      to: function (to, y, m) { return 'Gửi Quý khách ' + to + ': hướng dẫn bảo hiểm tháng ' + m; },
      chips: 'Mục lục', askH: 'Muốn biết có phù hợp với mình không?',
      askP: function (c) { return 'Cứ thoải mái hỏi ' + (c ? 'tư vấn viên ' + c : 'tư vấn viên phụ trách') + '. Chúng tôi sẽ cùng xem có trùng với bảo hiểm hiện có không.'; },
      how: ['Nếu tiện, hãy chuẩn bị hợp đồng bảo hiểm (hoặc màn hình ứng dụng)', 'Hỏi thoải mái bằng nút bên dưới', 'Cùng xem có trùng lặp hay còn thiếu gì không'],
      kakao: 'Hỏi qua KakaoTalk',
      askMsg: function (c, names) { return (c ? 'Chào tư vấn viên ' + c + ', t' : 'T') + 'ôi đã xem hướng dẫn ' + names + '. Nhờ anh/chị kiểm tra giúp có phù hợp với bảo hiểm của tôi không.'; },
      copied: 'Đã sao chép câu hỏi. Hãy dán vào KakaoTalk để gửi', copyFail: 'Không sao chép được',
      tel: function (c) { return c ? 'Gọi cho tư vấn viên ' + c : 'Gọi điện'; },
      foot: 'Đây là bản tóm tắt giúp dễ hiểu. Ví dụ và số tiền chỉ mang tính minh họa; quyền lợi và điều kiện chi trả thực tế tùy theo sản phẩm và điều khoản. Điều kiện bán có thể thay đổi theo tình hình công ty.',
      missing: 'Không tìm thấy hướng dẫn.<br>Hãy bấm lại đường link hoặc hỏi tư vấn viên phụ trách.',
      src: 'Nguồn', title: function (to, tags) { return (to ? 'Quý khách ' + to + ' · ' : '') + tags + ' — hướng dẫn'; }
    }
  };
  var T = UI[V.l];

  function esc(s) { return String(s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }
  /* 데이터의 **강조** → <b class="hl"> (데이터는 우리가 쓴 글이지만 그래도 먼저 이스케이프) */
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b class="hl">$1</b>'); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function monthOf(id) {
    var mid = DATA.ITEMS[id].month;
    var mm = DATA.MONTHS.filter(function (x) { return x.id === mid; })[0] || { label: '', full: '' };
    var ym = String(mid).split('-');
    return { y: Number(ym[0]), m: Number(ym[1]), mm: mm };
  }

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
        b.rows.map(function (r) { return '<tr>' + r.map(function (v, i) { return cell(i === 0 ? 'th' : 'td', v, i); }).join('') + '</tr>'; }).join('') + '</tbody></table>' +
        (b.note ? '<p class="note">' + rich(b.note) + '</p>' : '');
    },
    rate: function (b) {
      var n = b.cols.length;
      /* 왼쪽 이름 칸: 가장 긴 이름에 맞춰 64~112px (번역판에서 단어가 끊기지 않게) */
      var longest = Math.max.apply(null, b.rows.map(function (r) { return String(r.h).length; }));
      var lw = Math.min(120, Math.max(64, Math.round(longest * 8.6)));
      var h = '<div class="rate" style="--n:' + n + ';--lw:' + lw + 'px"><div class="rate__row rate__head"><span></span>' + b.cols.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>';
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
    if (b.type === 'src') return el('p', 'src rv', esc(T.src) + ' · ' + b.items.map(esc).join(' · '));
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
    var mo = monthOf(id);
    if (hero.querySelector('.hero__to')) hero.querySelector('.hero__to').textContent = T.to(V.to, mo.y, mo.m, mo.mm);
    wrap.appendChild(hero);
    it.blocks.forEach(function (b) { var n = block(b); if (n) wrap.appendChild(n); });
    return wrap;
  }

  function askBox() {
    var names = V.ids.map(function (id) { return DATA.ITEMS[id].name; }).join(', ');
    var box = el('section', 'ask rv');
    box.innerHTML = '<h2></h2><p></p><ol class="how">' + T.how.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol><div class="btns"></div>';
    box.querySelector('h2').textContent = T.askH;
    box.querySelector('p').textContent = T.askP(V.c);
    var btns = box.querySelector('.btns');
    var ask = el('button', 'btn btn--kakao', '<span></span>'); ask.type = 'button';
    ask.querySelector('span').textContent = T.kakao;
    ask.setAttribute('data-track', 'kakao-ask'); /* 사용 기록에 이름이 들어가지 않게 고정 이름 */
    ask.addEventListener('click', function () {
      var text = T.askMsg(V.c, names);
      function viaCopy() { copy(text).then(function (ok) { toast(ok ? T.copied : T.copyFail); }); }
      if (navigator.share) { navigator.share({ text: text }).catch(function (err) { if (!err || err.name !== 'AbortError') viaCopy(); }); return; }
      viaCopy();
    });
    btns.appendChild(ask);
    if (V.p.length >= 9) {
      var tel = el('a', 'btn btn--tel', '<span></span>'); tel.href = 'tel:' + V.p;
      tel.setAttribute('data-track', 'tel');
      tel.querySelector('span').textContent = T.tel(V.c);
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
    document.documentElement.lang = V.l;
    if (!V.ids.length) { root.appendChild(el('p', 'missing', T.missing)); return; }
    var mo = monthOf(V.ids[0]);
    var top = el('div', 'top', '<span class="from"><i>✦</i><span></span></span><span class="month"></span>');
    top.querySelector('.from span').textContent = T.from(V.c);
    top.querySelector('.month').textContent = T.month(mo.y, mo.m, mo.mm);
    root.appendChild(top);
    if (V.ids.length > 1) {
      var chips = el('nav', 'chips'); chips.setAttribute('aria-label', T.chips);
      V.ids.forEach(function (id, i) { var a = el('a', i ? '' : 'is-on'); a.href = '#st-' + id; a.textContent = DATA.ITEMS[id].tag; chips.appendChild(a); });
      root.appendChild(chips);
    }
    V.ids.forEach(function (id, i) { root.appendChild(strategy(id, i)); });
    root.appendChild(askBox());
    root.appendChild(el('p', 'foot', esc(T.foot)));
    document.title = T.title(V.to, V.ids.map(function (id) { return DATA.ITEMS[id].tag; }).join(' · '));
    /* 사용 기록(sytrack.js 는 defer 로 늦게 뜸): 어떤 담보 안내가 열렸는지 */
    window.addEventListener('load', function () { if (window.sytrack) V.ids.forEach(function (id) { window.sytrack('pick', id); }); });
  }

  /* 숫자 올라가기 */
  function countUp(b) {
    var raw = b.getAttribute('data-count'); var target = parseFloat(String(raw).replace(/,/g, ''));
    /* 러시아어·베트남어는 소수점이 쉼표·천 단위가 점이라 올라가는 효과를 쓰지 않는다 */
    if (isNaN(target) || !/^[\d.,]+$/.test(String(raw)) || V.l === 'ru' || V.l === 'vi') return;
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

  /* 번역 덮어쓰기: 담보 글(tag·name·msg·hero·blocks)만 바꾸고 그림·달은 한국어판 그대로 */
  function applyLang() {
    var tr = window.SY_STRATEGY_I18N && window.SY_STRATEGY_I18N[V.l];
    if (!tr || !tr.ITEMS) return;
    Object.keys(tr.ITEMS).forEach(function (id) {
      var base = DATA.ITEMS[id]; var t = tr.ITEMS[id];
      if (!base || !t) return;
      ['tag', 'name', 'msg', 'hero', 'blocks'].forEach(function (k) { if (t[k]) base[k] = t[k]; });
    });
  }

  function start() { render(); motion(); }

  if (V.l === 'ko') { start(); return; }
  var sc = document.createElement('script');
  sc.src = 'assets/strategies.' + V.l + '.js?v=' + I18N_V;
  sc.onload = function () { applyLang(); start(); };
  sc.onerror = function () { V.l = 'ko'; T = UI.ko; start(); }; /* 번역을 못 불러오면 한국어로 */
  document.head.appendChild(sc);
})();
