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
    c: clip(q.get('c'), 12), to: clip(q.get('to'), 24), rec: q.get('rec') === '1',
    l: ['zh', 'vi', 'ru'].indexOf(q.get('l')) > -1 ? q.get('l') : 'ko'
  };
  /* 화면 문구 (담보 글은 strategies.{언어}.js · 장면 대본은 shorts.board.{언어}.js) */
  var RU_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  function ruTimes(r) { var n = Math.floor(parseFloat(String(r).replace(',', '.'))); return (String(r).indexOf(',') > -1 || (n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14))) ? 'раза' : 'раз'; }
  var UI = {
    ko: { toFirst: function (t) { return t + '님, 혹시 알고 계셨어요?'; }, toMore: function (t) { return t + '님, 하나 더 있어요'; },
      consultant: function (c) { return c + ' 컨설턴트'; }, head: '이달의 보장', month: function (m) { return m + '월 새 보장'; },
      kick: '내 보험 확인', title: function (t) { return (t ? t + '님 보험에도\n' : '내 보험에도\n') + '**있을까요?**'; },
      sub: function (c) { return (c ? c + ' 컨설턴트에게 ' : '담당 컨설턴트에게 ') + '편하게 물어보세요. 겹치는지, 빠진 곳은 없는지 같이 봐 드려요.'; },
      sheet: '내 보험 점검표', ask: '있을까?', notes: '알아두실 점', foot: '사례·금액은 예시예요 · 실제 보장과 지급은 약관 기준이에요',
      tip: '누르면 넘어가요 · 꾹 누르면 멈춰요', sndOff: '🔇 눌러서 소리 켜기', sndOn: '🔊 소리 끄기', sndLoad: '🔊 소리 준비 중…',
      dlTop: '📥 영상', dlEnd: '📥 카톡용 영상 받기', file: '이달의보장_', suffix: ' 쇼츠', who: function (t) { return t + '님 · '; },
      missing: '쇼츠를 찾지 못했어요.<br>받으신 링크를 다시 눌러 보시거나 담당 컨설턴트에게 물어봐 주세요.',
      ratio: function (r, ex) { return (ex ? '' : '약 ') + r + '배'; }, dec: '.' },
    zh: { toFirst: function (t) { return t + '，您知道吗？'; }, toMore: function (t) { return t + '，还有一项'; },
      consultant: function (c) { return c + ' 顾问'; }, head: '本月保障', month: function (m) { return m + '月新保障'; },
      kick: '查看我的保险', title: function (t) { return (t ? t + '的保险里\n' : '我的保险里\n') + '**有这项吗？**'; },
      sub: function (c) { return (c ? c + '顾问' : '负责顾问') + '可以为您解答，一起看看是否重复、有没有遗漏。'; },
      sheet: '我的保险检查表', ask: '有吗？', notes: '注意事项', foot: '案例·金额均为示例 · 实际保障与理赔以条款为准',
      tip: '点击切换 · 长按暂停', sndOff: '🔇 点击开启声音', sndOn: '🔊 关闭声音', sndLoad: '🔊 正在准备声音…',
      dlTop: '📥 视频', dlEnd: '📥 下载KakaoTalk用视频', file: '本月保障_', suffix: ' 短视频', who: function (t) { return t + ' · '; },
      missing: '找不到短视频。<br>请重新点击收到的链接，或咨询负责顾问。',
      ratio: function (r, ex) { return (ex ? '' : '约') + r + '倍'; }, dec: '.' },
    vi: { toFirst: function (t) { return 'Quý khách ' + t + ', bạn đã biết chưa?'; }, toMore: function (t) { return 'Quý khách ' + t + ', còn một điều nữa'; },
      consultant: function (c) { return c; }, head: 'Bảo hiểm tháng này', month: function (m) { return 'Tháng ' + m; },
      kick: 'Kiểm tra bảo hiểm', title: function (t) { return (t ? 'Bảo hiểm của Quý khách ' + t + '\n' : 'Bảo hiểm của tôi\n') + '**đã có chưa?**'; },
      sub: function (c) { return 'Cứ thoải mái hỏi ' + (c ? 'tư vấn viên ' + c : 'tư vấn viên phụ trách') + '. Chúng tôi sẽ cùng xem có trùng hay còn thiếu không.'; },
      sheet: 'Bảng kiểm tra bảo hiểm', ask: 'Có chưa?', notes: 'Lưu ý', foot: 'Ví dụ và số tiền chỉ để minh họa · Chi trả thực tế theo điều khoản',
      tip: 'Chạm để chuyển · Giữ để dừng', sndOff: '🔇 Chạm để bật âm thanh', sndOn: '🔊 Tắt âm thanh', sndLoad: '🔊 Đang chuẩn bị âm thanh…',
      dlTop: '📥 Video', dlEnd: '📥 Tải video gửi KakaoTalk', file: 'BaoHiem_', suffix: ' – video ngắn', who: function (t) { return t + ' · '; },
      missing: 'Không tìm thấy video.<br>Hãy bấm lại đường link hoặc hỏi tư vấn viên phụ trách.',
      ratio: function (r, ex) { return 'gấp ' + (ex ? '' : '~') + r + ' lần'; }, dec: ',' },
    ru: { toFirst: function (t) { return t + ', вы знали?'; }, toMore: function (t) { return t + ', и ещё одно'; },
      consultant: function (c) { return c; }, head: 'Новое в страховании', month: function (m) { var r = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'][m - 1]; return r || ''; },
      kick: 'Проверьте полис', title: function (t) { return (t ? t + ', есть ли это\n' : 'Есть ли это\n') + '**в вашей страховке?**'; },
      sub: function (c) { return 'Спросите ' + (c ? 'консультанта ' + c : 'своего консультанта') + ' — вместе проверим пересечения и пробелы в защите.'; },
      sheet: 'Чек-лист страховки', ask: 'Есть?', notes: 'Важно знать', foot: 'Примеры и суммы условны · Выплаты — по условиям договора',
      tip: 'Нажмите — дальше · Удерживайте — пауза', sndOff: '🔇 Включить звук', sndOn: '🔊 Выключить звук', sndLoad: '🔊 Готовим звук…',
      dlTop: '📥 Видео', dlEnd: '📥 Скачать видео для KakaoTalk', file: 'Strahovka_', suffix: ' — видео', who: function (t) { return t + ' · '; },
      missing: 'Видео не найдено.<br>Откройте ссылку ещё раз или спросите своего консультанта.',
      ratio: function (r, ex) { return (ex ? 'в ' : '≈ в ') + r + ' ' + ruTimes(r); }, dec: ',' }
  };
  Object.assign(UI.ko, window.SY_SHORTS_UI || {}); /* 다른 사이트(돈되는 정보)가 화면 문구를 바꿀 때 */
  var L = UI[V.l];
  function vidSrc(id) { return 'video/' + id + (V.l === 'ko' ? '' : '.' + V.l) + '.mp4'; }
  function vidName(id) { return L.file + String(DATA.ITEMS[id].tag).replace(/[^\p{L}\p{N}]+/gu, '') + '.mp4'; }
  var DUR = { hook: 4800, vs: 5200, count: 5000, stack: 5600, board: 5200, ladder: 5200, grid: 5200, steps: 5000, tally: 5000, points: 5000, checks: 4600, price: 4600, outro: 7000 };
  var FOOT = L.foot;

  /* ---------- 글자 도우미 ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<span class="y">$1</span>').replace(/\n/g, '<br>'); }
  function noteP(s) { return s.note ? '<p class="note a" style="--d:2.4">' + rich(s.note) + '</p>' : ''; }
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
    var h = '<span class="nv">';
    String(str).split('').forEach(function (ch) {
      if (/\d/.test(ch)) {
        var strip = ''; for (var i = 0; i < 20; i++) strip += '<i>' + (i % 10) + '</i>';
        h += '<span class="rl"><b data-d="' + ch + '">' + strip + '</b></span>';
      } else if (ch === ' ') h += '<span class="rc rc--sp"></span>';
      else if (/[가-힣\u4e00-\u9fff]/.test(ch)) h += '<span class="rc rc--k">' + esc(ch) + '</span>';
      else h += '<span class="rc">' + esc(ch) + '</span>';
    });
    return h + '</span>';
  }
  /* 금액은 처음엔 안 보이다가(at초까지), 나타나면서 0부터 굴러 올라가 정확한 금액에서 멈춘다 (캡틴 2026-12-05) */
  function spin(root, at) {
    var strips = root.querySelectorAll('.rl b');
    var nums = root.classList.contains('num') ? [root] : Array.prototype.slice.call(root.querySelectorAll('.num'));
    nums.forEach(function (n) { n.style.animation = 'none'; void n.offsetWidth; n.style.animation = 'numIn .25s ease ' + at.toFixed(2) + 's both'; });
    strips.forEach(function (b) {
      b.style.transition = 'none';
      b.style.transform = 'translateY(0)';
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
    var ex = Math.abs(r * 10 - Math.round(r * 10)) < 1e-6, v = ex ? Math.round(r * 10) / 10 : (r >= 10 ? Math.floor(r) : Math.floor(r * 10) / 10);
    return L.ratio(String(v).replace('.', L.dec), ex);
  }
  /* 돈 터지기: 금화(₩)·지폐가 at초에 x·y(%) 지점에서 터져 나와 떨어진다 */
  function money(at, x, y, n) {
    var h = '', k;
    for (k = 0; k < (n || 16); k++) {
      var a = (k / (n || 16)) * Math.PI * 2 + (k % 3) * 0.4, sp = 18 + (k * 37 % 22);
      h += '<i class="' + (k % 4 === 3 ? 'bill' : 'coin') + '"' + st({ left: x + '%', top: y + '%', '--t': (at + (k % 5) * 0.03).toFixed(2) + 's',
        '--dx': Math.round(Math.cos(a) * sp) + 'vmin', '--up': Math.round(-Math.abs(Math.sin(a)) * sp - 8) + 'vmin', '--down': Math.round(30 + (k * 13 % 25)) + 'vmin', '--r': ((k * 47 % 360) - 180) + 'deg' }) + '>' + (k % 4 === 3 ? '' : '₩') + '</i>';
    }
    return '<div class="money">' + h + '</div>';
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
      var toLine = V.to ? (idx === 0 ? L.toFirst(V.to) : L.toMore(V.to)) : '';
      var graph = '<div class="hgraph">' + [18, 30, 44, 62, 88].map(function (v, i) { return '<i' + st({ '--h': v + '%', '--d': (0.2 + i * 0.28).toFixed(2) }) + '></i>'; }).join('') + '</div>';
      var html = graph + (n ? money(1.75, 42, 50, 18) : '') + '<span class="kick a pop" style="--d:0"></span>' +
        (toLine ? '<p class="hook__foot a" style="--d:.05;color:#fff;font-size:calc(var(--u)*4.4)"></p>' : '') +
        '<p class="hook__pre a" style="--d:.1">' + rich(h.pre) + '</p>' +
        (n ? '<div class="mega"' + st({ '--land': 1.75, '--mz': mz }) + '><div class="rays"></div>' + sparks +
          (h.lead ? '<span class="lead">' + esc(h.lead) + '</span>' : '') +
          '<span class="nu"><span class="n num">' + reel(n) + '</span>' + (h.unit ? '<span class="unit">' + esc(h.unit) + '</span>' : '') + '</span></div>' : '') +
        cap(h.cap, n ? 1.95 : 0.3) +
        (h.foot ? '<p class="hook__foot a" style="--d:2.5">' + esc(h.foot) + '</p>' : '') +
        (it.img ? '<img class="sticker" alt="" src="assets/img/' + esc(it.img) + '.webp">' : '');
      return { html: html, dur: DUR.hook, fill: function (el) {
        el.querySelector('.kick').textContent = it.tag + (total > 1 ? '  ' + (idx + 1) + '/' + total : '');
        if (toLine) el.querySelector('.hook__foot').textContent = toLine;
      }, enter: function (el) {
        var m = el.querySelector('.mega'); if (!m) return;
        spin(m, 0.65);
        /* 단위(만원·억 등)는 숫자가 멈추는 순간에 붙는다 */
        var u = m.querySelector('.unit'); if (u) { u.style.animation = 'none'; void u.offsetWidth; u.style.animation = 'numIn .2s ease 1.7s both'; }
      } };
    },
    vs: function (s) {
      var B0 = s._base || s, a = size(B0.L.n), b = size(B0.R.n), mx = Math.max(a, b) || 1;
      var hh = function (v) { return (Math.max(5, v / mx * 100) * 0.58).toFixed(1) + '%'; };
      var badge = s.badge || (s.low ? '' : ratio(a, b));
      /* 보험료 비교(low)는 스티커를 오른쪽 막대 금액 바로 위에 끼워 넣어 숫자를 가리지 않게 */
      var inBadge = badge ? '<div class="badge badge--in" style="--d:2.5">' + esc(badge) + '</div>' : '', badgeCol = s.low ? 'r' : (a <= b ? 'l' : 'r');
      function col(x, cls, d, v) {
        return '<div class="col ' + cls + '" style="--d:' + d + '">' + (cls === badgeCol ? inBadge : '') + '<div class="col__v num">' + reel(x.n) + (x.u ? '<small>' + esc(x.u) + '</small>' : '') + '</div>' +
          '<div class="col__bar" style="--h:' + hh(v) + ';--d:' + d + '"></div><div class="col__l">' + rich(x.l) + '</div></div>';
      }
      return { html: cap(s.cap, 0) + (s.low ? '' : money(2.3, 74, 42, 14)) + '<div class="vs">' + col(s.L, 'l', 0.7, a) + col(s.R, 'r', 1.4, b) + '</div>' +
        (badge && !inBadge ? '<div class="badge badge--' + (a <= b ? 'l' : 'r') + '" style="--d:2.5">' + esc(badge) + '</div>' : '') + (s.note ? '<p class="note a" style="--d:2.8">' + rich(s.note) + '</p>' : ''),
        enter: function (el) { spin(el.querySelector('.col.l'), 0.7); spin(el.querySelector('.col.r'), 1.4); } };
    },
    count: function (s) {
      return { html: cap(s.cap, 0) + '<div class="fill"><div class="tiles">' + s.items.slice(0, 3).map(function (x, i) {
        return '<div class="tile a slide" style="--d:' + (0.5 + i * 0.6) + '">' + U(x.n, x.u) + '<span>' + rich(x.l) + '</span></div>';
      }).join('') + '</div></div>' + noteP(s), enter: function (el) { el.querySelectorAll('.tile').forEach(function (t, i) { spin(t, 0.6 + i * 0.6); }); } };
    },
    stack: function (s) {
      var BP = (s._base || s).parts, pv = function (i) { return size((BP[i] || s.parts[i]).n) || 1; };
      var mx = Math.max.apply(null, s.parts.map(function (p, i) { return pv(i); }));
      var n = s.parts.length, last = 0.4 + n * 0.5;
      return { html: cap(s.cap, 0) + money(last + 0.9, 70, 80, 16) + '<div class="tower">' + s.parts.map(function (p, i) {
        return '<div class="blk a drop"' + st({ '--d': 0.4 + i * 0.5, '--f': (1 + pv(i) / mx * 3).toFixed(2) }) + '><span>' + rich(p.l) + '</span>' + U((i ? '+' : '') + p.n, p.u) + '</div>';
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
      var BR = (s._base || s).rows, br = function (i) { return BR[i] || s.rows[i]; };
      var mx = Math.max.apply(null, s.rows.map(function (r, i) { return Math.max(size(br(i)[1]) || 0, size(br(i)[2]) || 0); })) || 1;
      var w = function (v) { return Math.max(6, (size(v) || 0) / mx * 100).toFixed(1) + '%'; };
      return { html: cap(s.cap, 0) + '<div class="fill">' + (s.sub ? '<p class="lad__sub a" style="--d:.3">' + esc(s.sub) + '</p>' : '') +
        '<div class="ladder' + (s.down ? ' ladder--down' : '') + '">' + s.rows.map(function (r, i) {
          return '<div class="a" style="--d:' + (0.5 + i * 0.55) + '"><div class="lad__h"><span>' + rich(r[0]) + '</span><em>' + esc(r[1]) + '</em></div>' +
            '<div class="lad__b"><i class="was" style="--w0:' + w(br(i)[1]) + '"></i><i class="now"' + st({ '--w0': w(br(i)[1]), '--w1': w(br(i)[2]), '--d': 0.5 + i * 0.55 }) + '></i>' + U(r[2]) + '</div></div>';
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
      }).join('') + '</div></div>' + noteP(s) };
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
      }).join('') + '</div></div>' + noteP(s) };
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
    var sheet = '<div class="chk a pop" style="--d:.7"><div class="chk__h">' + esc(L.sheet) + '</div>' + V.ids.map(function (id, i) {
      return '<div class="chk__r" style="--i:' + i + '"><span>' + esc(DATA.ITEMS[id].tag) + '</span><b>' + esc(L.ask) + '</b></div>';
    }).join('') + '</div>';
    var html = '<div class="fill" style="justify-content:flex-start;gap:calc(var(--u)*4)"><span class="kick a pop" style="--d:0">' + esc(L.kick) + '</span>' +
      cap(L.title(V.to), 0.15, 'cta__h') + sheet +
      '<p class="cta__p a" style="--d:1.2"></p>' +
      (notes.length ? '<div class="notes a" style="--d:1.6"><h3>' + esc(L.notes) + '</h3><ul>' + notes.map(function (t) { return '<li>' + rich(t) + '</li>'; }).join('') + '<li>' + esc(FOOT) + '</li></ul></div>' : '') + '</div>';
    return { html: html, dur: DUR.outro, kind: 'outro', fill: function (el) {
      el.querySelector('.cta__p').textContent = L.sub(V.c);
    } };
  }

  /* ---------- 효과음 (녹음 파일 없이 브라우저가 직접 만드는 소리 · 영화 예고편 느낌) ----------
   * 모든 소리는 넓은 홀 잔향(리버브)을 거치고, 마지막에 소리 크기를 고르게 다듬는다(컴프레서).
   * 휴대폰은 사람이 한 번 눌러야 소리를 낼 수 있어서, '소리 켜기'를 누르면 처음부터 다시 재생한다. */
  var AC = null, master = null, revIn = null, sound = false, noiseBuf = null, nextBeat = 0, beatN = 0;
  var PAD = [[174.61, 220, 261.63, 329.63], [196, 246.94, 293.66, 392], [164.81, 196, 246.94, 293.66], [220, 261.63, 329.63, 392]]; /* Fmaj7 · G · Em7 · Am7 */
  function ac() {
    if (!AC) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      AC = new C(); buildChain();
    }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function buildChain() {
    {
      var comp = AC.createDynamicsCompressor();
      comp.threshold.value = -20; comp.knee.value = 14; comp.ratio.value = 3.5; comp.attack.value = 0.004; comp.release.value = 0.3;
      var air = AC.createBiquadFilter(); air.type = 'lowpass'; air.frequency.value = 11000;
      master = AC.createGain(); master.gain.value = 0.85;
      master.connect(air); air.connect(comp); comp.connect(AC.destination);
      /* 홀 잔향: 2.8초 동안 줄어드는 양쪽(스테레오) 잡음으로 만든 울림 */
      var len = Math.floor(AC.sampleRate * 2.8), ir = AC.createBuffer(2, len, AC.sampleRate);
      for (var ch = 0; ch < 2; ch++) { var d = ir.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      var rev = AC.createConvolver(); rev.buffer = ir;
      var revLo = AC.createBiquadFilter(); revLo.type = 'highpass'; revLo.frequency.value = 180;
      var revOut = AC.createGain(); revOut.gain.value = 0.38;
      revIn = AC.createGain(); revIn.connect(revLo); revLo.connect(rev); rev.connect(revOut); revOut.connect(comp);
    }
  }
  /* 소리 → (좌우 위치) → 원음 + 잔향으로 보내기 */
  function out(node, wet, pan, t, dur, sweep) {
    var p = node;
    if (AC.createStereoPanner && (pan != null || sweep)) {
      var sp = AC.createStereoPanner();
      if (sweep) { sp.pan.setValueAtTime(-0.85, t); sp.pan.linearRampToValueAtTime(0.85, t + dur); } else sp.pan.value = pan;
      node.connect(sp); p = sp;
    }
    p.connect(master);
    if (wet) { var w = AC.createGain(); w.gain.value = wet; p.connect(w); w.connect(revIn); }
  }
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  /* 기본 음 (o: a 올라오는 시간 · lp/lp1 밝기 변화 · detune · wet 잔향 · pan 좌우) */
  function tone(type, f0, f1, t, dur, peak, o) {
    o = o || {};
    var osc = AC.createOscillator(), g = AC.createGain(), a = o.a || 0.006;
    osc.type = type; osc.frequency.setValueAtTime(f0, t); if (f1) osc.frequency.exponentialRampToValueAtTime(f1, t + a + dur);
    if (o.detune) osc.detune.value = o.detune;
    env(g, t, a, peak, dur);
    if (o.lp) {
      var f = AC.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = o.q || 0.7;
      f.frequency.setValueAtTime(o.lp, t); if (o.lp1) f.frequency.exponentialRampToValueAtTime(o.lp1, t + a + dur);
      osc.connect(f); f.connect(g);
    } else osc.connect(g);
    out(g, o.wet || 0, o.pan, t, a + dur);
    osc.start(t); osc.stop(t + a + dur + 0.1);
  }
  /* 유리 종소리 (FM 합성) */
  function bell(fc, ratio, index, t, dur, peak, o) {
    o = o || {};
    var car = AC.createOscillator(), mod = AC.createOscillator(), mg = AC.createGain(), g = AC.createGain();
    car.frequency.value = fc; mod.frequency.value = fc * ratio;
    mg.gain.setValueAtTime(fc * index, t); mg.gain.exponentialRampToValueAtTime(fc * 0.02, t + dur * 0.7);
    mod.connect(mg); mg.connect(car.frequency);
    env(g, t, 0.003, peak, dur); car.connect(g);
    out(g, o.wet == null ? 0.5 : o.wet, o.pan, t, dur);
    car.start(t); mod.start(t); car.stop(t + dur + 0.1); mod.stop(t + dur + 0.1);
  }
  /* 바람·잡음 */
  function hiss(t, dur, peak, type, f0, f1, q, o) {
    o = o || {};
    if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); var dd = noiseBuf.getChannelData(0); for (var i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1; }
    var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), a = o.a || 0.01;
    s.buffer = noiseBuf; s.loop = true;
    f.type = type; f.Q.value = q || 0.7; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + a + dur);
    env(g, t, a, peak, dur); s.connect(f); f.connect(g);
    out(g, o.wet || 0, o.pan, t, a + dur, o.sweep);
    s.start(t); s.stop(t + a + dur + 0.1);
  }
  /* 따뜻한 화음 (톱니파 2개를 살짝 어긋나게 겹치고 어둡게 걸러 부드럽게) */
  function pad(freqs, t, a, dur, peak, lp, wet) {
    freqs.forEach(function (f) {
      [-7, 7].forEach(function (dt) { tone('sawtooth', f, 0, t, dur, peak, { a: a, lp: lp, detune: dt, wet: wet, pan: dt / 14 }); });
    });
  }
  /* 녹음된 효과음 (Mixkit 효과음 무료 조건 · assets/sfx/) — 파일마다 소리가 터지는 지점(off)과 크기(gain)를 맞춰 둠
   * impact: 0.85초부터 차오르다 2.15초에 가장 큼 · riser: 2.45초에 가장 큼 · glitter: 1.05초 · whoosh: 1.05초 · drum: 0.15초 */
  var SAMP = {}, sampLoad = null;
  var SFILES = ['impact', 'drum', 'whoosh', 'swoosh', 'glitter', 'riser', 'coin', 'click', 'chimes', 'bell'];
  function loadSamples() {
    if (sampLoad) return sampLoad;
    sampLoad = Promise.all(SFILES.map(function (n) {
      return fetch((window.SY_SHORTS_BASE || '') + 'assets/sfx/' + n + '.mp3').then(function (r) { return r.arrayBuffer(); })
        .then(function (b) { return new Promise(function (res, rej) { AC.decodeAudioData(b, res, rej); }); })
        .then(function (buf) { SAMP[n] = buf; })['catch'](function () { /* 못 받으면 만든 소리로 대신 */ });
    }).concat(S.filter(function (x) { return x.voice; }).map(function (x) {
      return fetch(x.voice.src).then(function (r) { return r.arrayBuffer(); })
        .then(function (b) { return new Promise(function (res, rej) { AC.decodeAudioData(b, res, rej); }); })
        .then(function (buf) { SAMP['v:' + x.voice.src] = buf; })['catch'](function () { /* 목소리 없이 */ });
    })));
    return sampLoad;
  }
  var vSrc = null;
  function speak(src, t) {
    var b = SAMP['v:' + src]; if (!b) return null;
    var s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = 1.15;
    s.connect(g); out(g, 0.04, null, t, b.duration); s.start(t); return s;
  }
  function samp(n, t, o) {
    o = o || {}; var b = SAMP[n]; if (!b) return false;
    var s = AC.createBufferSource(), g = AC.createGain(), gain = o.gain || 1, off = o.off || 0;
    var dur = Math.min(o.dur || 99, b.duration - off); if (dur <= 0.02) return false;
    s.buffer = b; if (o.rate) s.playbackRate.value = o.rate;
    g.gain.setValueAtTime(gain, t); g.gain.setValueAtTime(gain, t + Math.max(0.01, dur - 0.15)); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    s.connect(g); out(g, o.wet || 0, o.pan, t, dur);
    s.start(t, off, dur + 0.02);
    return true;
  }
  var SYN = {
    whoosh: function (t) { hiss(t, 0.42, 0.2, 'bandpass', 160, 2600, 0.8, { a: 0.16, wet: 0.45, sweep: true }); },
    boom: function (t) { tone('sine', 64, 30, t, 1.5, 0.95, { wet: 0.12 }); hiss(t, 0.7, 0.32, 'lowpass', 2400, 110, 0.6, { wet: 0.65 }); },
    bell: function (t, p) { bell(1318.5 * (p || 1), 3.5, 2.2, t, 1.6, 0.12, { wet: 0.6 }); }
  };
  var SFX = {
    /* 캡틴: '쓰윽' 전환 소리 별로 → 장면 전환·금액판 줄 소리는 뺌 (2026-12-05) */
    whoosh: function () {},
    swish: function () {},
    /* 캡틴: '자동차 바퀴' 같은 클릭·엔진 소리 말고 맑은 소리로 (2026-12-05) */
    pop: function (t, p) { bell(1567.98 * (p || 1), 2, 0.5, t, 0.4, 0.05, { wet: 0.45 }); },
    tick: function (t) { bell(2637, 2, 0.4, t, 0.3, 0.025, { wet: 0.5 }); },
    /* 숫자가 굴러갈 때: 맑은 종소리가 계단처럼 올라감 (도레미솔라 · 5음계) */
    spin: function (t, len) {
      len = len || 1; var P = [1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093, 2349.32, 2637.02], n = Math.max(5, Math.round(8 * len));
      for (var i = 0; i < n; i++) bell(P[i % P.length], 2, 0.6, t + i * (len * 0.85 / n), 0.45, 0.028 + i * 0.004, { wet: 0.55, pan: (i % 2 ? 0.3 : -0.3) });
    },
    /* 첫 장면: 숫자가 돌기 시작할 때 틀면 1초 뒤(숫자가 꽂히는 순간) 가장 크게 터진다 */
    build: function (t) { samp('impact', t, { off: 1.15, dur: 3.6, gain: 0.85, wet: 0.15 }) || SYN.boom(t + 1); },
    boom: function (t) { samp('impact', t, { off: 2.05, dur: 2.4, gain: 0.85, wet: 0.15 }) || SYN.boom(t); },
    ding: function (t) { samp('glitter', t, { off: 0.8, dur: 0.95, gain: 2.2, wet: 0.35 }); SYN.bell(t); },
    kaching: function (t) { samp('coin', t, { gain: 1.5, wet: 0.25 }) || SYN.bell(t, 1.6); },
    stamp: function (t) { samp('drum', t, { off: 0.1, dur: 1.3, gain: 0.9, wet: 0.2 }) || SYN.boom(t); },
    rise: function (t, dur) {
      dur = dur || 1; var P = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      P.forEach(function (f, i) { bell(f, 2, 0.8, t + i * (dur / P.length), 0.6, 0.035 + i * 0.006, { wet: 0.55 }); });
      pad([261.63, 392, 523.25], t, dur * 0.8, 0.4, 0.008, 1400, 0.6);
    },
    thud: function (t) { samp('drum', t, { off: 0.1, dur: 0.55, gain: 0.5, rate: 1.25 }); },
    tada: function (t) {
      samp('chimes', t, { gain: 0.8, wet: 0.35 }) || SYN.bell(t);
      samp('impact', t, { off: 2.05, dur: 1.6, gain: 0.35 });
      pad([261.63, 329.63, 392, 493.88, 587.33], t, 0.025, 1.9, 0.016, 2000, 0.6);
    },
    money: function (t) { samp('coin', t, { gain: 1.3, wet: 0.3 }); bell(2093, 2, 0.7, t + 0.02, 1.1, 0.07, { wet: 0.6, pan: -0.3 }); bell(2637.02, 2, 0.7, t + 0.09, 1.1, 0.06, { wet: 0.6, pan: 0.3 }); },
    check: function (t) { samp('bell', t, { gain: 0.45, dur: 0.8, wet: 0.2 }) || SYN.bell(t, 0.6); }
  };
  function play(name, arg) { if (!sound || !ac() || !SFX[name]) return; try { SFX[name](AC.currentTime + 0.01, arg); } catch (e) { /* 소리 실패는 무시 */ } }
  /* 배경음: 4초마다 바뀌는 따뜻한 화음 + 1초마다 아주 낮은 심장박동 같은 저음 */
  function beat() {
    if (!sound || paused || !AC) return;
    if (nextBeat < AC.currentTime) nextBeat = AC.currentTime + 0.05;
    while (nextBeat < AC.currentTime + 0.3) {
      var t = nextBeat, step = beatN % 16;
      if (step === 0) { var ch = PAD[(beatN / 16) % PAD.length]; pad(ch, t, 1.1, 3.6, 0.011, 950, 0.65); tone('sine', ch[0] / 2, 0, t, 3.4, 0.07, { a: 0.6 }); }
      if (beatN % 4 === 0) tone('sine', 58, 40, t, 0.32, 0.2, { lp: 260 });
      if (beatN % 4 === 2) hiss(t, 0.05, 0.012, 'highpass', 8500, 0, 0.7, { wet: 0.2 });
      nextBeat += 0.25; beatN++;
    }
  }
  /* 장면 종류별 소리 시점 (초) — 위 장면 그리기의 움직임 시간과 맞춘 것 */
  function cues(kind, spec, html) {
    var c = [], i;
    if (kind === 'hook') return spec.num ? [[0.2, 'rise', 1.4], [0.65, 'spin', 1.1], [0.75, 'build'], [1.76, 'money'], [1.78, 'ding']] : [[0.3, 'pop']];
    if (kind === 'outro') return [[0.15, 'pop'], [0.7, 'pop', 1.3], [1.4, 'check']];
    switch (spec.t) {
      case 'vs': c = [[0.7, 'rise', 1], [1.4, 'rise', 1.1], [2.3, spec.low ? 'ding' : 'money']]; if (html.indexOf('class="badge') > -1) c.push([2.5, 'stamp']); break;
      case 'count': for (i = 0; i < Math.min(3, spec.items.length); i++) { c.push([0.6 + i * 0.6, 'spin', 0.7], [1.45 + i * 0.6, 'ding']); } break;
      case 'stack': for (i = 0; i < spec.parts.length; i++) c.push([0.85 + i * 0.5, 'thud']); c.push([0.75 + spec.parts.length * 0.5, 'tada'], [1.3 + spec.parts.length * 0.5, 'money']); break;
      case 'board': for (i = 0; i < Math.min(5, spec.rows.length); i++) c.push([0.5 + i * 0.4, 'swish'], [1.4 + i * 0.4, 'tick']); if (spec.hl != null) c.push([1.5 + spec.hl * 0.4, 'ding']); break;
      case 'ladder': for (i = 0; i < spec.rows.length; i++) c.push([0.85 + i * 0.55, 'rise', 0.9], [1.75 + i * 0.55, 'ding']); break;
      case 'grid': var k = 0; spec.rows.forEach(function (r) { r.cells.forEach(function (v) { if (parseFloat(v) < 100) c.push([0.6 + k * 0.16, 'tick']); k++; }); }); c.push([2.4, 'stamp'], [2.5, 'ding']); break;
      case 'steps': for (i = 0; i < Math.min(4, spec.items.length); i++) c.push([0.5 + i * 0.55, 'pop', 1 + i * 0.15]); break;
      case 'tally': for (i = 0; i < spec.items.length; i++) c.push([0.9 + i * 0.52, 'pop', 1 + i * 0.12]); c.push([0.95 + (spec.items.length - 1) * 0.52, 'ding']); break;
      case 'points': for (i = 0; i < spec.items.length; i++) c.push([0.5 + i * 0.45, 'pop', 1 + i * 0.1]); break;
      case 'checks': for (i = 0; i < Math.min(3, spec.items.length); i++) c.push([0.8 + i * 0.5, 'check']); break;
      case 'price': c = [[0.3, 'swish'], [0.9, 'spin', 1], [1.9, 'kaching']]; break;
    }
    return c;
  }

  /* ---------- 재생 ---------- */
  var stage = document.getElementById('stage'), S = [], cur = -1, t0 = 0, elapsed = 0, paused = false, fills = [], flash, sndBtn, dlTop;
  function setDl(id) {
    if (!dlTop || !id) return;
    dlTop.href = vidSrc(id);
    dlTop.setAttribute('download', vidName(id));
  }

  function make(kind, spec, it, idx, total) {
    var r = kind === 'hook' ? T.hook(spec, it, idx, total) : kind === 'outro' ? outro() : (T[spec.t] ? T[spec.t](spec) : null);
    if (!r) return null;
    var el = document.createElement('section'); el.className = 'sc sc--' + (kind === 'hook' ? 'hook' : kind === 'outro' ? 'cta' : spec.t);
    el.innerHTML = r.html;
    if (r.fill) r.fill(el);
    var sfx = cues(kind, spec || {}, r.html).map(function (q) { return { at: q[0] * 1000, fn: function () { play(q[1], q[2]); } }; });
    return { el: el, dur: r.dur || DUR[spec && spec.t] || 5000, enter: r.enter, timed: (r.timed || []).concat(sfx), cueList: cues(kind, spec || {}, r.html), hook: kind === 'hook', outro: kind === 'outro' };
  }

  function go(i) {
    if (i >= S.length) { if (V.rec) { window.__shortsDone = true; return; } i = 0; } /* 다 보면 처음부터 다시 (녹화 모드는 한 번만) */
    if (i < 0) i = 0;
    if (paused) { paused = false; stage.classList.remove('paused'); }
    if (cur > -1) S[cur].el.classList.remove('on');
    var s = S[i]; void s.el.offsetWidth; s.el.classList.add('on');
    s.timed.forEach(function (x) { x.done = false; });
    if (s.enter) s.enter(s.el);
    flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
    play('whoosh');
    if (vSrc) { try { vSrc.stop(); } catch (e) { /* 이미 끝남 */ } vSrc = null; }
    if (sound && AC && s.voice) vSrc = speak(s.voice.src, AC.currentTime + 0.15);
    cur = i; elapsed = 0; t0 = performance.now();
    if (s.item) setDl(s.item);
    stage.classList.toggle('end', !!s.outro);
    fills.forEach(function (f, k) { f.style.width = k < i ? '100%' : '0'; });
    if (window.sytrack) { if (s.hook && s.id) window.sytrack('pick', 'short-' + s.id); if (s.outro) window.sytrack('pick', 'short-end'); }
  }
  function tick(now) {
    requestAnimationFrame(tick);
    if (paused || cur < 0) return;
    beat();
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
    stage.addEventListener('pointerdown', function (ev) {
      if (ev.target.closest('.snd')) return;
      downAt = Date.now(); held = false;
      holdT = setTimeout(function () { held = true; pause(true); }, 220);
    });
    stage.addEventListener('pointerup', function (ev) {
      if (!downAt || ev.target.closest('.snd')) return;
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

  /* ---------- 카톡용 영상: 녹화할 때 소리를 장면 시점에 맞춰 한 파일로 만든다 (WAV, base64) ---------- */
  function renderAudio() {
    var C = window.OfflineAudioContext || window.webkitOfflineAudioContext, sr = 44100;
    var total = S.reduce(function (a, x) { return a + x.dur; }, 0) / 1000 + 1.2;
    AC = new C(2, Math.ceil(sr * total), sr); buildChain(); noiseBuf = null; SAMP = {}; sampLoad = null;
    return loadSamples().then(function () {
      var t = 0;
      S.forEach(function (x) { x.cueList.forEach(function (q) { try { SFX[q[1]](t + q[0], q[2]); } catch (e) { /* 건너뜀 */ } }); if (x.voice) speak(x.voice.src, t + 0.15); t += x.dur / 1000; });
      for (var n = 0, bt = 0.05; bt < total - 0.6; n++, bt += 0.25) {
        if (n % 16 === 0) { var ch = PAD[(n / 16) % PAD.length]; pad(ch, bt, 1.1, 3.6, 0.011, 950, 0.65); tone('sine', ch[0] / 2, 0, bt, 3.4, 0.07, { a: 0.6 }); }
        if (n % 4 === 0) tone('sine', 58, 40, bt, 0.32, 0.2, { lp: 260 });
        if (n % 4 === 2) hiss(bt, 0.05, 0.012, 'highpass', 8500, 0, 0.7, { wet: 0.2 });
      }
      return AC.startRendering();
    }).then(function (buf) {
      var L = buf.getChannelData(0), R = buf.getChannelData(1), n = L.length, out = new DataView(new ArrayBuffer(44 + n * 4));
      function w(o, str) { for (var i = 0; i < str.length; i++) out.setUint8(o + i, str.charCodeAt(i)); }
      w(0, 'RIFF'); out.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true);
      out.setUint32(24, sr, true); out.setUint32(28, sr * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, n * 4, true);
      for (var i = 0, o = 44; i < n; i++, o += 4) { out.setInt16(o, Math.max(-1, Math.min(1, L[i])) * 32767, true); out.setInt16(o + 2, Math.max(-1, Math.min(1, R[i])) * 32767, true); }
      var bytes = new Uint8Array(out.buffer), bin = '', CH = 0x8000;
      for (var j = 0; j < bytes.length; j += CH) bin += String.fromCharCode.apply(null, bytes.subarray(j, j + CH));
      return btoa(bin);
    });
  }
  /* 끝 장면에 [카톡용 영상 받기] (담보마다 미리 만들어 둔 공용 영상 video/담보.mp4) */
  function addVideoLinks() {
    var end = S[S.length - 1].el.querySelector('.fill'); if (!end) return;
    var box = document.createElement('div'); box.className = 'vdl';
    V.ids.forEach(function (id) {
      var a = document.createElement('a'); a.className = 'vdl__btn'; a.href = vidSrc(id); a.setAttribute('download', vidName(id));
      a.setAttribute('data-track', 'video-' + id); a.textContent = L.dlEnd + (V.ids.length > 1 ? ' · ' + DATA.ITEMS[id].tag : '');
      a.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
      a.addEventListener('pointerup', function (ev) { ev.stopPropagation(); });
      box.appendChild(a);
    });
    var chk = end.querySelector('.chk'); if (chk && chk.nextSibling) end.insertBefore(box, chk.nextSibling); else end.appendChild(box);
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
    if (!V.ids.length) { stage.insertAdjacentHTML('beforeend', '<p class="missing">' + L.missing + '</p>'); return; }
    V.ids.forEach(function (id, i) {
      var it = DATA.ITEMS[id], base = BOARD[id], TRB = window.SY_SHORTS_I18N && window.SY_SHORTS_I18N[V.l], tr = V.l !== 'ko' && TRB && TRB[id];
      var bd = tr || (V.l === 'ko' ? base : null) || autoBoard(it);
      if (tr && base) (tr.scenes || []).forEach(function (sp, k) { if (base.scenes[k] && base.scenes[k].t === sp.t) sp._base = base.scenes[k]; });
      var h = make('hook', bd.hook, it, i, V.ids.length); h.id = id; h.item = id; S.push(h);
      (bd.scenes || []).forEach(function (sp) { var s = make('scene', sp); if (s) { s.item = id; S.push(s); } });
    });
    S.push(make('outro'));
    var VO = window.SY_SHORTS_VOICE || {};
    S.forEach(function (x, k) {
      if (x.outro) x.voice = VO._end; else if (x.item && VO[x.item]) x.voice = VO[x.item][S.slice(0, k).filter(function (y) { return y.item === x.item; }).length];
      if (x.voice) x.dur = Math.max(x.dur, (x.voice.dur + 0.15) * 1000 + 600);
    });

    var bar = document.createElement('div'); bar.className = 'bars';
    S.forEach(function () { var i = document.createElement('i'); var b = document.createElement('b'); i.appendChild(b); bar.appendChild(i); fills.push(b); });
    var head = document.createElement('div'); head.className = 'head';
    head.innerHTML = '<i>✦</i><span></span><em></em>';
    head.querySelector('span').textContent = V.c ? L.consultant(V.c) : L.head;
    var mid = DATA.ITEMS[V.ids[0]].month, mm = (DATA.MONTHS || []).filter(function (x) { return x.id === mid; })[0];
    head.querySelector('em').textContent = L.month(Number(String(mid).split('-')[1]) || 0);
    /* 처음부터 보이는 [📥 영상] — 지금 보고 있는 담보의 카톡용 영상 받기 (녹화 모드에는 없음) */
    if (!V.rec) {
      dlTop = document.createElement('a'); dlTop.className = 'hdl'; dlTop.textContent = L.dlTop; dlTop.setAttribute('data-track', 'video-top');
      ['pointerdown', 'pointerup'].forEach(function (t) { dlTop.addEventListener(t, function (ev) { ev.stopPropagation(); }); });
      head.insertBefore(dlTop, head.querySelector('em'));
      setDl(V.ids[0]);
    }
    flash = document.createElement('div'); flash.className = 'flash';
    var foot = document.createElement('p'); foot.className = 'foot'; foot.textContent = FOOT;
    var tip = document.createElement('p'); tip.className = 'tip'; tip.textContent = L.tip;
    /* 소리 켜기 버튼: 켜면 처음부터 소리와 함께 다시 */
    sndBtn = document.createElement('button'); sndBtn.type = 'button'; sndBtn.className = 'snd'; sndBtn.setAttribute('data-track', 'sound');
    function sndLabel() { sndBtn.textContent = sound ? L.sndOn : L.sndOff; sndBtn.classList.toggle('is-on', sound); }
    sndLabel();
    if (!(window.AudioContext || window.webkitAudioContext)) sndBtn.hidden = true;
    sndBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      sound = !sound;
      if (sound) { ac(); nextBeat = 0; beatN = 0; sndBtn.textContent = L.sndLoad; var started = false; var startNow = function () { if (started) return; started = true; sndLabel(); go(0); }; loadSamples().then(startNow); setTimeout(startNow, 2000); } else sndLabel();
      sndBtn.blur();
    });
    S.forEach(function (s) { stage.appendChild(s.el); });
    (V.rec ? [bar, head, flash, foot] : [bar, head, flash, foot, tip, sndBtn]).forEach(function (x) { stage.appendChild(x); });
    if (V.rec) { stage.classList.add('rec'); window.__shorts = { total: S.reduce(function (a, x) { return a + x.dur; }, 0), renderAudio: renderAudio, restart: function () { window.__shortsDone = false; go(0); } }; }
    else addVideoLinks();
    document.title = (V.to ? L.who(V.to) : '') + V.ids.map(function (id) { return DATA.ITEMS[id].tag; }).join(' · ') + L.suffix;

    controls();
    /* 글꼴이 다 온 뒤 시작 (느린 인터넷에서 첫 장면이 흘러가 버리지 않게), 최대 2.5초까지만 기다린다 */
    var begun = false;
    function begin() { if (begun) return; begun = true; fitMega(); go(0); requestAnimationFrame(tick); }
    window.addEventListener('resize', fitMega);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(begin); else begin();
    setTimeout(begin, 2500);
  }
  /* 번역 덮어쓰기: 담보 글(tag·name·msg·hero·blocks)만 바꾸고 그림·달은 한국어판 그대로 (strat.js 와 같은 방식) */
  function applyLang() {
    var tr = window.SY_STRATEGY_I18N && window.SY_STRATEGY_I18N[V.l];
    if (!tr || !tr.ITEMS) return false;
    Object.keys(tr.ITEMS).forEach(function (id) {
      var b = DATA.ITEMS[id], t = tr.ITEMS[id]; if (!b || !t) return;
      ['tag', 'name', 'msg', 'hero', 'blocks'].forEach(function (k) { if (t[k]) b[k] = t[k]; });
    });
    /* 다른 사이트(돈되는 정보)가 번역판 화면 문구도 바꿀 때 (2026-12-09) */
    var ui = window.SY_SHORTS_UI_I18N && window.SY_SHORTS_UI_I18N[V.l];
    if (ui) { Object.assign(L, ui); FOOT = L.foot; }
    return true;
  }
  function loadJs(src, cb) { var sc = document.createElement('script'); sc.src = src; sc.onload = function () { cb(true); }; sc.onerror = function () { cb(false); }; document.head.appendChild(sc); }
  document.documentElement.lang = V.l;
  if (V.l === 'ko') start();
  else loadJs('assets/strategies.' + V.l + '.js?v=1', function (ok) {
    if (!ok || !applyLang()) { V.l = 'ko'; L = UI.ko; FOOT = L.foot; document.documentElement.lang = 'ko'; start(); return; } /* 번역을 못 불러오면 한국어로 */
    loadJs('assets/shorts.board.' + V.l + '.js?v=2', function () { start(); });
  });
})();
