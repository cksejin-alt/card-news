/* 으쌰으쌰(스영툴 팀게임) — 미니게임의 폰 화면.
 * 게임 하나 = function(el, ctx): el 안에 화면을 그리고, 점수가 바뀌면 ctx.report(점수)로 알린다.
 * ctx = { seed(모두 같은 난수 씨앗), leftMs()(남은 시간), report(점수), finish(끝 문구) }  /  돌려주는 함수는 정리용 */
(function () {
  'use strict';

  var TEAMS = [
    { emoji: '🔥', name: '불꽃', color: '#EF4444' }, { emoji: '⚡', name: '번개', color: '#F59E0B' },
    { emoji: '🌊', name: '파도', color: '#3B82F6' }, { emoji: '🍀', name: '클로버', color: '#10B981' },
    { emoji: '🚀', name: '로켓', color: '#8B5CF6' }, { emoji: '⭐', name: '별빛', color: '#EC4899' },
    { emoji: '🌪️', name: '태풍', color: '#14B8A6' }, { emoji: '💎', name: '다이아', color: '#6366F1' },
  ];

  var STOP_TARGET_SEC = 7.77;
  var STOP_HIDE_AFTER_SEC = 3;      // 3초 뒤부터 숫자를 가림
  var STOP_LOSS_PER_SEC = 500;      // 1초 틀릴 때마다 깎이는 점수
  var ORDER_CELLS = 16;
  var ORDER_POINT = 50;
  var ORDER_BONUS_PER_SEC = 20;
  var QUIZ_COUNT = 6;
  var QUIZ_ANSWER_MS = 6000;
  var QUIZ_SHOW_MS = 1300;
  var QUIZ_POINT = 100;
  var QUIZ_SPEED_BONUS = 50;
  var REPORT_EVERY_MS = 300;

  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* 진동 없는 기기 */ } }

  /* 씨앗이 같으면 모든 폰에서 같은 순서가 나오는 난수 */
  function seeded(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffled(list, rand) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  /* 1) 두드려라! — 누른 횟수가 점수 */
  function tap(el, ctx) {
    el.innerHTML = '<div class="g-big" id="gN">0</div>' +
      '<button type="button" class="g-tap" id="gTap" aria-label="두드리기">👊</button>' +
      '<p class="g-hint">두 손으로 빨리 두드리세요!</p>';
    var n = 0;
    var sent = 0;
    var num = el.querySelector('#gN');
    var btn = el.querySelector('#gTap');
    function hit(e) {
      e.preventDefault();
      if (ctx.leftMs() <= 0) return;
      n += 1;
      num.textContent = n;
      btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
      buzz(6);
    }
    btn.addEventListener('pointerdown', hit);
    var timer = setInterval(function () {
      if (n !== sent) { sent = n; ctx.report(n); }
      if (ctx.leftMs() <= 0) { clearInterval(timer); ctx.finish(n + '번 두드렸어요!'); }
    }, REPORT_EVERY_MS);
    return function () { clearInterval(timer); };
  }

  /* 박 터트리기 — 두드릴 때마다 콩주머니가 날아가 우리 팀 박을 맞힌다. 모든 팀의 박이 한 화면에 보인다.
   * 내 점수 = 내가 던진 개수, 박은 "팀 평균"이 BAK_GOAL 에 닿으면 터진다 (터진 뒤에도 계속 던지면 점수는 오른다) */
  var BAK_GOAL = 60;
  var BAK_COLS = 4;

  function bakField(el, ctx) {
    var html = '<div class="bak-field" style="--n:' + Math.min(ctx.teamCount, BAK_COLS) + '">';
    for (var i = 0; i < ctx.teamCount; i++) {
      var t = TEAMS[i];
      html += '<div class="bak-cell' + (i === ctx.myTeam ? ' mine' : '') + '" style="--c:' + t.color + '">' +
        '<em>' + (i === ctx.myTeam ? '우리 팀' : t.name + '팀') + '</em>' +
        '<div class="bak-wrap"><div class="bak-rope"></div><div class="bak"><div class="bak-h bak-l"></div><div class="bak-h bak-r"></div>' +
        '<svg class="bak-crack" viewBox="0 0 100 100" aria-hidden="true"><polyline points="50,4 44,22 56,38 45,55 55,72 48,96"/></svg>' +
        '<span class="bak-mark">' + t.emoji + '</span><div class="bak-banner"><b>대박</b></div></div></div>' +
        '<div class="bak-gauge"><i></i></div><b class="bak-v">0</b></div>';
    }
    el.innerHTML = html + '</div><p class="bak-rank" id="gRank"></p><p class="bak-top" id="gTop"></p>';
    return Array.prototype.slice.call(el.querySelectorAll('.bak-cell'));
  }

  /* 서버가 알려 준 팀 평균으로 모든 박의 금·터짐·순위를 다시 그린다. 우리 팀 박이 터졌으면 true */
  function bakUpdate(el, cells, ctx) {
    var live = ctx.live();
    var teams = live.teams || [];
    var minePopped = false;
    cells.forEach(function (cell, i) {
      var v = teams[i] || 0;
      var rate = Math.min(1, v / BAK_GOAL);
      var gourd = cell.querySelector('.bak');
      cell.querySelector('.bak-gauge i').style.width = Math.round(rate * 100) + '%';
      cell.querySelector('.bak-v').textContent = Math.round(v);
      gourd.classList.toggle('c1', rate >= 0.35);
      gourd.classList.toggle('c2', rate >= 0.7);
      if (rate >= 1) { gourd.classList.add('pop'); if (i === ctx.myTeam) minePopped = true; }
    });
    var order = cells.map(function (_, i) { return { i: i, v: teams[i] || 0 }; }).sort(function (a, b) { return b.v - a.v; });
    var rankEl = el.querySelector('#gRank');
    if (ctx.myTeam >= 0 && order.length > 1) {
      var mine = teams[ctx.myTeam] || 0;
      var place = order.filter(function (x) { return x.v > mine; }).length + 1;
      var lead = order[0];
      rankEl.textContent = place === 1
        ? '🔥 지금 1등! 2등과 ' + Math.round(mine - order[1].v) + '개 차이'
        : '지금 ' + place + '등 · 1등 ' + TEAMS[lead.i].emoji + TEAMS[lead.i].name + '팀과 ' + Math.round(lead.v - mine) + '개 차이!';
      rankEl.classList.toggle('first', place === 1);
    } else {
      rankEl.textContent = order.length && order[0].v > 0 ? '지금 1등은 ' + TEAMS[order[0].i].emoji + ' ' + TEAMS[order[0].i].name + '팀!' : '';
    }
    el.querySelector('#gTop').textContent = (live.top || []).length
      ? '많이 던진 사람  ' + live.top.map(function (p, k) { return ['🥇', '🥈', '🥉'][k] + TEAMS[p.team].emoji + p.name + ' ' + p.score; }).join('  ')
      : '';
    return minePopped;
  }

  function bak(el, ctx) {
    var cells = bakField(el, ctx);
    el.insertAdjacentHTML('beforeend', '<div class="g-big bak-n" id="gN">0</div>' +
      '<p class="g-hint" id="gHint">화면 아무 데나 빠르게 두드려 콩주머니를 던지세요!</p>');
    var n = 0;
    var sent = 0;
    var popped = false;
    var num = el.querySelector('#gN');
    var hint = el.querySelector('#gHint');
    var gourd = (cells[ctx.myTeam] || cells[0]).querySelector('.bak');
    function throwBag(e) {
      var bag = document.createElement('i');
      var box = el.getBoundingClientRect();
      var target = gourd.getBoundingClientRect();
      var x = (e.clientX || box.left + box.width / 2) - box.left;
      var y = (e.clientY || box.bottom - 40) - box.top;
      bag.className = 'bak-bag';
      bag.style.left = x + 'px';
      bag.style.top = y + 'px';
      bag.style.setProperty('--dx', (target.left + target.width / 2 - box.left - x) + 'px');
      bag.style.setProperty('--dy', (target.top + target.height / 2 - box.top - y) + 'px');
      el.appendChild(bag);
      setTimeout(function () { bag.remove(); }, 380);
    }
    function hit(e) {
      e.preventDefault();
      if (ctx.leftMs() <= 0) return;
      n += 1;
      num.textContent = n;
      throwBag(e);
      gourd.classList.remove('hit'); void gourd.offsetWidth; gourd.classList.add('hit');
      buzz(6);
    }
    el.addEventListener('pointerdown', hit);
    var timer = setInterval(function () {
      if (n !== sent) { sent = n; ctx.report(n); }
      if (bakUpdate(el, cells, ctx) && !popped) {
        popped = true;
        hint.textContent = '🎉 우리 팀 박이 터졌어요! 끝까지 던지면 점수가 더 올라요';
        buzz([60, 40, 120]);
      }
      if (ctx.leftMs() <= 0) {
        clearInterval(timer);
        ctx.finish(n + '개 던졌어요! ' + (popped ? '박 터트리기 성공 🎉' : '박이 조금 남았어요'));
      }
    }, REPORT_EVERY_MS);
    return function () { clearInterval(timer); el.removeEventListener('pointerdown', hit); };
  }

  /* TV·PC 큰 화면용: 모든 팀의 박만 크게 보여 준다 */
  function bakWatch(el, ctx) {
    var cells = bakField(el, ctx);
    var timer = setInterval(function () { bakUpdate(el, cells, ctx); }, REPORT_EVERY_MS);
    return function () { clearInterval(timer); };
  }

  /* 2) 7.77초에 멈춰라 — 감으로 딱 맞출수록 높은 점수, 한 번뿐 */
  function stop(el, ctx) {
    el.innerHTML = '<p class="g-hint">숫자는 3초 뒤에 가려져요. 감으로 <b>7.77초</b>에 멈추세요!</p>' +
      '<div class="g-big g-clock" id="gClock">0.00</div>' +
      '<button type="button" class="g-btn" id="gGo">시작</button>';
    var clock = el.querySelector('#gClock');
    var btn = el.querySelector('#gGo');
    var t0 = 0;
    var raf = 0;
    var done = false;
    function tick() {
      var sec = (performance.now() - t0) / 1000;
      clock.textContent = sec < STOP_HIDE_AFTER_SEC ? sec.toFixed(2) : '?.??';
      raf = requestAnimationFrame(tick);
    }
    function end(sec) {
      done = true;
      cancelAnimationFrame(raf);
      var diff = Math.abs(sec - STOP_TARGET_SEC);
      var score = Math.max(0, Math.round(1000 - diff * STOP_LOSS_PER_SEC));
      clock.textContent = sec.toFixed(2);
      btn.disabled = true;
      ctx.report(score);
      ctx.finish(sec.toFixed(2) + '초! ' + (diff < 0.005 ? '완벽해요 🎯' : diff.toFixed(2) + '초 차이') + ' · ' + score + '점');
    }
    btn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (done) return;
      if (!t0) { t0 = performance.now(); btn.textContent = '멈춰!'; btn.classList.add('hot'); buzz(10); tick(); return; }
      buzz(20);
      end((performance.now() - t0) / 1000);
    });
    var guard = setInterval(function () {
      if (done) { clearInterval(guard); return; }
      if (ctx.leftMs() <= 0) {
        clearInterval(guard);
        cancelAnimationFrame(raf);
        done = true;
        btn.disabled = true;
        ctx.report(0);
        ctx.finish('시간이 끝났어요 😅');
      }
    }, 200);
    return function () { clearInterval(guard); cancelAnimationFrame(raf); };
  }

  /* 3) 1부터 16까지 — 순서대로 빨리 누르기. 다 누르면 남은 시간만큼 덤 */
  function order(el, ctx) {
    var nums = shuffled(Array.from({ length: ORDER_CELLS }, function (_, i) { return i + 1; }), Math.random);
    el.innerHTML = '<p class="g-hint">다음 숫자 <b id="gNext">1</b></p><div class="g-grid" id="gGrid">' +
      nums.map(function (n) { return '<button type="button" class="g-cell" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div>';
    var next = 1;
    var done = false;
    var label = el.querySelector('#gNext');
    function finish(text) { done = true; ctx.finish(text); }
    el.querySelector('#gGrid').addEventListener('pointerdown', function (e) {
      var cell = e.target.closest('.g-cell');
      if (!cell || done || ctx.leftMs() <= 0) return;
      e.preventDefault();
      if (Number(cell.dataset.n) !== next) {
        cell.classList.remove('no'); void cell.offsetWidth; cell.classList.add('no');
        buzz(30);
        return;
      }
      cell.classList.add('ok');
      cell.disabled = true;
      buzz(6);
      var score = next * ORDER_POINT;
      next += 1;
      if (next > ORDER_CELLS) {
        var bonus = Math.floor((ctx.leftMs() / 1000) * ORDER_BONUS_PER_SEC);
        ctx.report(score + bonus);
        finish('🎉 성공! 전부 눌렀어요 · 덤 +' + bonus + '점');
        return;
      }
      label.textContent = next;
      ctx.report(score);
    });
    var guard = setInterval(function () {
      if (done) { clearInterval(guard); return; }
      if (ctx.leftMs() <= 0) { clearInterval(guard); finish('💀 탈락! ' + (next - 1) + '까지 눌렀어요'); }
    }, 200);
    return function () { clearInterval(guard); };
  }

  /* 4) 보험 OX 스피드 — 모두 같은 6문제, 빨리 맞힐수록 덤 */
  function quiz(el, ctx) {
    var list = shuffled(window.TG_QUIZ || [], seeded(ctx.seed)).slice(0, QUIZ_COUNT);
    var i = -1;
    var score = 0;
    var right = 0;
    var askedAt = 0;
    var timer = 0;
    var closed = false;
    function ask() {
      i += 1;
      if (i >= list.length || ctx.leftMs() <= 500) { closed = true; ctx.finish(list.length + '문제 중 ' + right + '개 정답!'); return; }
      el.innerHTML = '<p class="g-hint">' + (i + 1) + ' / ' + list.length + '</p>' +
        '<div class="g-q" id="gQ"></div><div class="g-bar"><i id="gBar"></i></div>' +
        '<div class="g-ox"><button type="button" class="g-o" data-a="1">O</button><button type="button" class="g-x" data-a="0">X</button></div>' +
        '<p class="g-why" id="gWhy"></p>';
      el.querySelector('#gQ').textContent = list[i].q;
      var bar = el.querySelector('#gBar');
      bar.style.transition = 'none'; bar.style.width = '100%'; void bar.offsetWidth;
      bar.style.transition = 'width ' + QUIZ_ANSWER_MS + 'ms linear'; bar.style.width = '0%';
      askedAt = performance.now();
      timer = setTimeout(function () { answer(null); }, QUIZ_ANSWER_MS);
    }
    function answer(choice) {
      clearTimeout(timer);
      var item = list[i];
      var ok = choice === item.a;
      var left = Math.max(0, QUIZ_ANSWER_MS - (performance.now() - askedAt));
      if (ok) {
        right += 1;
        score += QUIZ_POINT + Math.round((QUIZ_SPEED_BONUS * left) / QUIZ_ANSWER_MS);
        ctx.report(score);
      }
      buzz(ok ? 10 : 40);
      el.querySelectorAll('.g-ox button').forEach(function (b) {
        b.disabled = true;
        if ((b.dataset.a === '1') === item.a) b.classList.add('answer');
      });
      var why = el.querySelector('#gWhy');
      why.textContent = (choice === null ? '⏰ 시간 초과 · ' : ok ? '⭕ 정답! ' : '❌ 아쉬워요 · ') + item.why;
      why.className = 'g-why show ' + (ok ? 'good' : 'bad');
      timer = setTimeout(ask, QUIZ_SHOW_MS);
    }
    el.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('.g-ox button');
      if (!b || b.disabled || closed) return;
      e.preventDefault();
      answer(b.dataset.a === '1');
    });
    ask();
    return function () { closed = true; clearTimeout(timer); };
  }

  /* 줄다리기 — 두드린 만큼 줄이 우리 쪽으로 온다. 상대는 "우리 말고 가장 센 팀" (2팀이면 그대로 맞대결) */
  var TUG_SPAN = 25; // 팀 평균이 이만큼 앞서면 깃발이 끝까지 끌려옴

  var TUG_PLAY_MS = 10000;   // 한 경기
  var TUG_BOUT_MS = 13000;   // 한 경기 + 쉬는 시간(결과 보고 다음 팀 준비)
  var TUG_ROPE = '<div class="tug"><div class="tug-side" id="tgL"></div>' +
    '<div class="tug-rope"><i class="tug-mid"></i><span class="tug-flag" id="tgFlag">🚩</span></div><div class="tug-side" id="tgR"></div></div>';
  function tugSide(node, i, value, label) {
    var t = TEAMS[i];
    node.style.setProperty('--c', t.color);
    node.innerHTML = '<em>' + label + '</em><span>' + t.emoji + '</span><b>' + Math.round(value) + '</b>';
  }
  /* left·right = 팀 번호. 깃발은 앞선 팀 쪽으로 */
  function tugDraw(el, left, right, teams, leftLabel) {
    var a = teams[left] || 0;
    var b = teams[right] || 0;
    var pos = Math.max(-1, Math.min(1, (a - b) / TUG_SPAN));
    tugSide(el.querySelector('#tgL'), left, a, leftLabel || TEAMS[left].name + '팀');
    tugSide(el.querySelector('#tgR'), right, b, TEAMS[right].name + '팀');
    el.querySelector('#tgFlag').style.left = (50 - pos * 42) + '%';
    return a - b;
  }
  function topLine(live) {
    return (live.top || []).length
      ? '많이 당긴 사람  ' + live.top.map(function (p, k) { return ['🥇', '🥈', '🥉'][k] + TEAMS[p.team].emoji + p.name + ' ' + p.score; }).join('  ')
      : '';
  }

  function tugNames(bout) {
    return bout.map(function (i) { return TEAMS[i].emoji + ' ' + TEAMS[i].name; }).join('  vs  ');
  }
  function tugLeader(bout, teams) {
    return bout.slice().sort(function (a, b) { return (teams[b] || 0) - (teams[a] || 0); })[0];
  }
  /* 세 팀이 함께 붙는 경기: 줄 대신 막대 세 개, 가장 앞선 팀에 깃발 */
  function tug3Draw(el, bout, teams, myTeam) {
    var max = 1;
    bout.forEach(function (i) { max = Math.max(max, teams[i] || 0); });
    var lead = tugLeader(bout, teams);
    el.querySelector('#tgField').innerHTML = bout.map(function (i) {
      var v = teams[i] || 0;
      return '<div class="tug3-row' + (i === myTeam ? ' ours' : '') + '" style="--c:' + TEAMS[i].color + '"><span>' + TEAMS[i].emoji + '</span>' +
        '<div class="tug3-bar"><i style="width:' + Math.max(4, (v / max) * 100) + '%"></i></div><b>' + Math.round(v) + '</b><em>' + (v > 0 && i === lead ? '🚩' : '') + '</em></div>';
    }).join('');
  }

  /* 줄다리기: 한 번에 두 팀만 1:1로 붙고(홀수면 마지막은 세 팀) 나머지 팀은 구경한다. 대진은 서버가 정해 준다 */
  function tugGame(el, ctx, canPlay) {
    var all = [];
    for (var i = 0; i < ctx.teamCount; i++) all.push(i);
    var bouts = ctx.bouts && ctx.bouts.length ? ctx.bouts : [all];
    var myBout = -1;
    bouts.forEach(function (b, k) { if (b.indexOf(ctx.myTeam) >= 0) myBout = k; });
    el.innerHTML = '<p class="tug-sched" id="tgSched"></p><div id="tgField" class="tug-field"></div><p class="bak-rank" id="gRank"></p><p class="bak-top" id="gTop"></p>' +
      (canPlay ? '<div class="g-big bak-n" id="gN">0</div><p class="g-hint" id="gHint"></p>' : '');
    var field = el.querySelector('#tgField');
    var num = el.querySelector('#gN');
    var n = 0;
    var sent = 0;
    var shown = -1;
    var pulling = false; // 지금 우리 팀이 당길 차례인지
    function say(id, text) { var box = el.querySelector(id); if (box && box.textContent !== text) box.textContent = text; }
    function hit(e) {
      e.preventDefault();
      if (!pulling || ctx.leftMs() <= 0) return;
      n += 1;
      num.textContent = n;
      var rope = el.querySelector('.tug');
      if (rope) { rope.classList.remove('pull'); void rope.offsetWidth; rope.classList.add('pull'); }
      buzz(6);
    }
    if (canPlay) el.addEventListener('pointerdown', hit);
    var timer = setInterval(function () {
      if (n !== sent) { sent = n; ctx.report(n); }
      if (ctx.leftMs() <= 0) { clearInterval(timer); pulling = false; ctx.finish(canPlay ? n + '번 당겼어요! 영차!' : '끝!'); return; }
      var t = Math.max(0, ctx.now() - ctx.startAt);
      var k = Math.min(bouts.length - 1, Math.floor(t / TUG_BOUT_MS));
      var playing = t - k * TUG_BOUT_MS < TUG_PLAY_MS;
      var bout = bouts[k];
      var inBout = canPlay && k === myBout;
      pulling = inBout && playing;
      if (k !== shown) { shown = k; field.innerHTML = bout.length === 2 ? TUG_ROPE : ''; }
      var live = ctx.live();
      var teams = live.teams || [];
      var lead = tugLeader(bout, teams);
      var diff = 0;
      if (bout.length === 2) {
        var left = inBout ? ctx.myTeam : bout[0];
        diff = tugDraw(el, left, bout[0] === left ? bout[1] : bout[0], teams, inBout ? '우리 팀' : '');
      } else tug3Draw(el, bout, teams, ctx.myTeam);
      say('#tgSched', (bouts.length > 1 ? (k + 1) + '경기 / ' + bouts.length + '경기 · ' : '') + tugNames(bout));
      var rank = el.querySelector('#gRank');
      var text;
      if (!playing) text = ((teams[lead] || 0) > 0 ? '🏆 ' + TEAMS[lead].name + '팀 승!' : '경기 끝!') + (bouts[k + 1] ? '  다음 경기: ' + tugNames(bouts[k + 1]) : '');
      else if (!inBout) text = '📣 ' + TEAMS[lead].emoji + ' ' + TEAMS[lead].name + '팀이 앞서요! 응원해요';
      else if (bout.length === 2) text = diff > 0 ? '💪 이기고 있어요! +' + Math.round(diff) : diff < 0 ? '😱 밀리고 있어요! ' + Math.round(-diff) + '개 더 당겨요' : '팽팽해요! 조금만 더!';
      else text = lead === ctx.myTeam ? '💪 1등이에요! 계속 당겨요' : '😱 ' + TEAMS[lead].name + '팀이 앞서요! 더 당겨요';
      say('#gRank', text);
      rank.classList.toggle('first', playing && inBout && (bout.length === 2 ? diff > 0 : lead === ctx.myTeam));
      say('#gTop', topLine(live));
      if (!canPlay) return;
      el.classList.toggle('tug-rest', !pulling);
      say('#gHint', pulling ? '화면을 빠르게 두드려 줄을 당기세요! 영차!'
        : myBout > k || (inBout && !playing && t < TUG_PLAY_MS) ? '우리 팀은 ' + (myBout + 1) + '경기예요. 응원하며 기다려요 📣'
          : myBout === k + 1 ? '다음이 우리 차례! 손가락 준비 💪' : '우리 경기는 끝났어요. 응원해 주세요 📣');
    }, 150);
    return function () { clearInterval(timer); el.removeEventListener('pointerdown', hit); };
  }
  function tug(el, ctx) { return tugGame(el, ctx, true); }
  function tugWatch(el, ctx) { return tugGame(el, ctx, false); }

  /* 같은 순간에 모든 폰이 같은 문제를 보게: 서버 시계 기준으로 지금 몇 번째 문제이고 그 문제가 열린 지 몇 ms 인지 */
  function roundAt(ctx, roundMs) {
    var t = Math.max(0, ctx.now() - ctx.startAt);
    return { k: Math.floor(t / roundMs), ms: t % roundMs };
  }
  function runBar(el, ms) {
    var bar = el.querySelector('#gBar');
    if (!bar) return;
    bar.style.transition = 'none'; bar.style.width = '100%'; void bar.offsetWidth;
    bar.style.transition = 'width ' + ms + 'ms linear'; bar.style.width = '0%';
  }

  /* 이구동성 — 둘 중 하나! 우리 팀이 같은 답을 많이 고를수록 높은 점수 (점수는 서버가 계산) */
  var SAME_ROUNDS = 5;
  var SAME_ROUND_MS = 6000;
  var SAME_PICK_MS = 3000;

  function sameRows(live, k, pair, count, myTeam) {
    var tally = (live.tally && live.tally[k]) || [];
    var html = '';
    for (var i = 0; i < count; i++) {
      var c = tally[i] || [0, 0];
      var sum = c[0] + c[1];
      var pct = sum ? Math.round((Math.max(c[0], c[1]) / sum) * 100) : 0;
      html += '<div class="same-row' + (i === myTeam ? ' mine' : '') + '" style="--c:' + TEAMS[i].color + '"><span>' + TEAMS[i].emoji + '</span>' +
        '<b>' + c[0] + '</b><div class="same-bar"><i style="width:' + (sum ? (c[0] / sum) * 100 : 50) + '%"></i></div><b>' + c[1] + '</b>' +
        '<em>' + (sum ? pct + '%' : '-') + '</em></div>';
    }
    return '<div class="same-rows"><p class="same-head"><span>' + pair[0] + '</span><span>' + pair[1] + '</span><span>한마음</span></p>' + html + '</div>';
  }

  function sameGame(el, ctx, canPlay) {
    // 방마다 한 번 섞은 순서에서, 판마다 다음 5문제를 꺼낸다 → 문제를 다 쓸 때까지 같은 문제가 안 나옴
    var bank = shuffled(window.TG_SAME || [], seeded(ctx.deck));
    var list = [];
    for (var q = 0; q < SAME_ROUNDS && bank.length; q++) list.push(bank[(ctx.turn * SAME_ROUNDS + q) % bank.length]);
    var shown = -1;
    var revealed = -1;
    var mine = null;
    function ask(k) {
      shown = k;
      mine = null;
      el.innerHTML = '<p class="g-hint">' + (k + 1) + ' / ' + list.length + ' · 우리 팀은 뭘 고를까요?</p><div class="g-bar"><i id="gBar"></i></div>' +
        '<div class="same-ox"><button type="button" data-a="0"></button><span>vs</span><button type="button" data-a="1"></button></div>' +
        '<div id="gReveal" class="same-reveal"></div>';
      var buttons = el.querySelectorAll('.same-ox button');
      buttons[0].textContent = list[k][0];
      buttons[1].textContent = list[k][1];
      if (!canPlay) buttons.forEach(function (b) { b.disabled = true; });
      runBar(el, SAME_PICK_MS);
    }
    function reveal(k) {
      revealed = k;
      el.querySelectorAll('.same-ox button').forEach(function (b) { b.disabled = true; });
      var live = ctx.live();
      var box = el.querySelector('#gReveal');
      var text = '';
      if (canPlay) {
        var c = ((live.tally && live.tally[k]) || [])[ctx.myTeam] || [0, 0];
        var major = c[0] === c[1] ? -1 : c[0] > c[1] ? 0 : 1;
        text = mine === null ? '⏰ 못 골랐어요!' : major < 0 ? '🤔 우리 팀이 반반 갈렸어요' : mine === major ? '🎉 우리 팀과 통했어요!' : '😅 우리 팀은 "' + list[k][major] + '"였어요';
      }
      box.innerHTML = '<p class="same-msg"></p>' + sameRows(live, k, list[k], ctx.teamCount, ctx.myTeam);
      box.querySelector('.same-msg').textContent = text;
    }
    function onPick(e) {
      var b = e.target.closest('.same-ox button');
      if (!b || b.disabled || mine !== null) return;
      e.preventDefault();
      mine = Number(b.dataset.a);
      ctx.pick(shown, mine);
      b.classList.add('on');
      el.querySelectorAll('.same-ox button').forEach(function (x) { x.disabled = true; });
      buzz(10);
    }
    el.addEventListener('pointerdown', onPick);
    var timer = setInterval(function () {
      var r = roundAt(ctx, SAME_ROUND_MS);
      if (r.k >= list.length || ctx.leftMs() <= 0) { clearInterval(timer); ctx.finish('우리 팀 마음이 얼마나 맞았을까요?'); return; }
      if (r.k !== shown) ask(r.k);
      if (r.ms >= SAME_PICK_MS + 400 && revealed !== r.k) reveal(r.k);
    }, 150);
    return function () { clearInterval(timer); el.removeEventListener('pointerdown', onPick); };
  }
  function same(el, ctx) { return sameGame(el, ctx, true); }
  function sameWatch(el, ctx) { return sameGame(el, ctx, false); }

  /* OX 서바이벌 — 모두 같은 문제를 동시에. 틀리거나 못 누르면 탈락, 끝까지 남으면 덤 */
  var SURV_ROUNDS = 8;
  var SURV_ROUND_MS = 7500;
  var SURV_ANSWER_MS = 5000;
  var SURV_POINT = 100;
  var SURV_BONUS = 200;

  function survAlive(live, count, myTeam) {
    var alive = live.alive || [];
    var html = '';
    for (var i = 0; i < count; i++) {
      html += '<span class="surv-chip' + (i === myTeam ? ' mine' : '') + '" style="--c:' + TEAMS[i].color + '">' + TEAMS[i].emoji + ' <b>' + (alive[i] === undefined ? '-' : alive[i]) + '</b>명</span>';
    }
    return html;
  }

  function survGame(el, ctx, canPlay) {
    var list = shuffled(window.TG_QUIZ || [], seeded(ctx.seed)).slice(0, SURV_ROUNDS);
    var shown = -1;
    var revealed = -1;
    var choice = null;
    var alive = canPlay;
    var score = 0;
    function ask(k) {
      shown = k;
      choice = null;
      el.innerHTML = '<div class="surv-alive" id="gAlive"></div>' +
        '<p class="g-hint">' + (k + 1) + ' / ' + list.length + (canPlay ? (alive ? ' · 틀리면 탈락!' : ' · 탈락 💀 응원해 주세요') : ' · 살아남은 사람') + '</p>' +
        '<div class="g-q" id="gQ"></div><div class="g-bar"><i id="gBar"></i></div>' +
        '<div class="g-ox"><button type="button" class="g-o" data-a="1">O</button><button type="button" class="g-x" data-a="0">X</button></div>' +
        '<p class="g-why" id="gWhy"></p>';
      el.querySelector('#gQ').textContent = list[k].q;
      if (!alive) el.querySelectorAll('.g-ox button').forEach(function (b) { b.disabled = true; });
      runBar(el, SURV_ANSWER_MS);
    }
    function reveal(k) {
      revealed = k;
      var item = list[k];
      var ok = choice === item.a;
      el.querySelectorAll('.g-ox button').forEach(function (b) {
        b.disabled = true;
        if ((b.dataset.a === '1') === item.a) b.classList.add('answer');
      });
      var why = el.querySelector('#gWhy');
      var head = '정답은 ' + (item.a ? 'O' : 'X') + ' · ';
      if (alive) {
        if (ok) { score += SURV_POINT; ctx.report(score); head = '⭕ 생존! '; buzz(10); }
        else { alive = false; head = (choice === null ? '⏰ 못 눌러서 탈락! ' : '💀 탈락! ') + head; buzz([80, 40, 80]); }
      }
      why.textContent = head + item.why;
      why.className = 'g-why show ' + (ok ? 'good' : 'bad');
    }
    function onPick(e) {
      var b = e.target.closest('.g-ox button');
      if (!b || b.disabled || !alive || choice !== null) return;
      e.preventDefault();
      choice = b.dataset.a === '1';
      b.classList.add('on');
      el.querySelectorAll('.g-ox button').forEach(function (x) { if (x !== b) x.disabled = true; });
      buzz(8);
    }
    el.addEventListener('pointerdown', onPick);
    var timer = setInterval(function () {
      var r = roundAt(ctx, SURV_ROUND_MS);
      if (r.k >= list.length || ctx.leftMs() <= 0) {
        clearInterval(timer);
        if (alive) { score += SURV_BONUS; ctx.report(score); }
        ctx.finish(!canPlay ? '끝!' : alive ? '끝까지 살아남았어요! 🏆' : (score / SURV_POINT) + '문제까지 버텼어요');
        return;
      }
      if (r.k !== shown) ask(r.k);
      if (r.ms >= SURV_ANSWER_MS && revealed !== r.k) reveal(r.k);
      var box = el.querySelector('#gAlive');
      if (box) box.innerHTML = survAlive(ctx.live(), ctx.teamCount, ctx.myTeam);
    }, 150);
    return function () { clearInterval(timer); el.removeEventListener('pointerdown', onPick); };
  }
  function surv(el, ctx) { return survGame(el, ctx, true); }
  function survWatch(el, ctx) { return survGame(el, ctx, false); }

  /* 숫자 눈치게임 — 몰래 숫자 하나. 클수록 점수가 크지만 같은 숫자를 고른 사람끼리 나눠 가진다.
   * 혼자만 고른 가장 큰 숫자 = 눈치왕 (점수는 서버가 계산, 고르는 동안에는 남의 선택이 안 보임) */
  var NUN_ROUNDS = 3;
  var NUN_ROUND_MS = 10000;
  var NUN_PICK_MS = 6000;
  var NUN_POINT = 10;
  var NUN_KING = 100;
  var NUN_PEEK_AFTER_MS = 600;   // 고르기가 끝나고 이만큼 뒤에 서버에 결과를 물어본다
  var NUN_PEEK_EVERY_MS = 1000;  // 답이 안 오면 다시 물어보는 간격
  var NUN_DEFAULT_MAX = 30;

  function nunGame(el, ctx, canPlay) {
    var max = ctx.max || NUN_DEFAULT_MAX;
    var cols = max <= 20 ? 5 : max <= 30 ? 6 : 7;
    var shown = -1;
    var revealed = -1;
    var locked = -1;
    var mine = null;
    var lastPeek = 0;
    function say(id, text) { var box = el.querySelector(id); if (box) box.textContent = text; }
    function ask(k) {
      shown = k;
      mine = null;
      var cells = '';
      for (var n = 1; n <= max; n++) cells += '<button type="button" data-n="' + n + '"' + (canPlay ? '' : ' disabled') + '><b>' + n + '</b><i></i></button>';
      el.innerHTML = '<p class="g-hint">' + (k + 1) + ' / ' + NUN_ROUNDS + ' · 혼자만 고른 가장 큰 숫자가 눈치왕 👑</p><div class="g-bar"><i id="gBar"></i></div>' +
        '<p class="nun-msg" id="gMsg"></p><div class="nun-grid" style="--cols:' + cols + '">' + cells + '</div><p class="nun-foot" id="gFoot"></p>';
      say('#gMsg', canPlay ? '몰래 하나 고르세요! 겹치면 점수를 나눠 가져요' : '모두 몰래 고르는 중이에요 🤫');
      runBar(el, NUN_PICK_MS);
    }
    function lock(k) {
      locked = k;
      el.querySelectorAll('.nun-grid button').forEach(function (b) { b.disabled = true; });
      say('#gMsg', '두구두구… 숫자를 세는 중 🥁');
      say('#gFoot', '');
    }
    function reveal(k, round) {
      revealed = k;
      el.querySelectorAll('.nun-grid button').forEach(function (b) {
        var n = Number(b.dataset.n);
        var c = round.counts[n - 1] || 0;
        b.classList.add(n === round.king ? 'king' : c === 0 ? 'none' : c === 1 ? 'solo' : 'many');
        b.querySelector('i').textContent = n === round.king ? '👑' : c > 1 ? c + '명' : '';
      });
      var text = round.king ? '이번 눈치왕은 누구?' : '눈치왕 없음! 혼자 고른 숫자가 없어요';
      if (canPlay) {
        var same = mine === null ? 0 : round.counts[mine - 1] || 0;
        var pts = same ? Math.round((mine * NUN_POINT) / same) + (mine === round.king ? NUN_KING : 0) : 0;
        text = !same ? '⏰ 못 골랐어요!' : mine === round.king ? '👑 눈치왕! +' + pts + '점' : same === 1 ? '🎉 혼자 골랐어요! +' + pts + '점' : '😅 ' + same + '명이 같이 골라 나눠 가져요 +' + pts + '점';
        buzz(mine === round.king ? [60, 40, 120] : 10);
      }
      say('#gMsg', text);
      say('#gFoot', round.king ? '👑 눈치왕 ' + (TEAMS[round.kingTeam] ? TEAMS[round.kingTeam].emoji + ' ' : '') + round.kingName + '님 (' + round.king + ')' : '큰 숫자는 다 겹쳤어요. 다음 판엔 눈치껏!');
    }
    function onPick(e) {
      var b = e.target.closest('.nun-grid button');
      if (!b || b.disabled || roundAt(ctx, NUN_ROUND_MS).ms >= NUN_PICK_MS) return;
      var n = Number(b.dataset.n);
      if (n === mine) return;
      mine = n;
      ctx.pick(shown, n);
      el.querySelectorAll('.nun-grid button').forEach(function (x) { x.classList.toggle('on', x === b); });
      say('#gMsg', n + ' 골랐어요 · 시간 안에 바꿀 수 있어요');
      buzz(8);
    }
    el.addEventListener('click', onPick);
    var timer = setInterval(function () {
      var r = roundAt(ctx, NUN_ROUND_MS);
      if (r.k >= NUN_ROUNDS || ctx.leftMs() <= 0) { clearInterval(timer); ctx.finish(canPlay ? '눈치 싸움 끝!' : '끝!'); return; }
      if (r.k !== shown) ask(r.k);
      var nun = ctx.live().nun || { rounds: [], picked: 0 };
      if (r.ms < NUN_PICK_MS) {
        if (nun.rounds.length === r.k && nun.picked) say('#gFoot', '🙋 ' + nun.picked + '명이 골랐어요');
        return;
      }
      if (locked !== r.k) lock(r.k);
      if (revealed === r.k) return;
      if (nun.rounds[r.k]) return reveal(r.k, nun.rounds[r.k]);
      if (r.ms >= NUN_PICK_MS + NUN_PEEK_AFTER_MS && Date.now() - lastPeek >= NUN_PEEK_EVERY_MS) { lastPeek = Date.now(); ctx.peek(); }
    }, 150);
    return function () { clearInterval(timer); el.removeEventListener('click', onPick); };
  }
  function nunchi(el, ctx) { return nunGame(el, ctx, true); }
  function nunchiWatch(el, ctx) { return nunGame(el, ctx, false); }

  /* 이어달리기 — 팀마다 한 번에 한 사람만 달린다. 내 차례에만 버튼이 켜지고, 구간을 다 채우면 다음 사람에게 넘어간다.
   * 누가 주자인지와 달린 거리는 서버가 정한다 (폰은 두드린 횟수만 보냄) */
  var RELAY_SEND_EVERY_MS = 120;
  var RELAY_SEND_MAX = 8;
  var RELAY_ASK_EVERY_MS = 1000;   // 소식이 없을 때 서버에 지금 상황을 물어보는 간격
  var RELAY_STALE_MS = 3300;       // 주자가 이만큼 가만히 있으면 다음 사람으로 넘겨 달라고 물어본다
  var RELAY_RESYNC_MS = 1200;      // 다 뛰었는데 바통이 안 넘어가면 서버 숫자에 다시 맞춘다
  var RELAY_FINISH_DEG = 350;      // 한 바퀴를 거의 다 돌면 결승선 (출발선과 겹치지 않게 조금 앞)
  var RELAY_LANE_OUT = 44;         // 가장 바깥·안쪽 레인의 크기(%)
  var RELAY_LANE_IN = 30;

  /* 원형 트랙 위의 자리(%): 꼭대기가 출발선이자 결승선, 시계 방향으로 한 바퀴 돌면 도착 */
  function relaySpot(frac, radius) {
    var a = ((-90 + Math.min(1, frac) * RELAY_FINISH_DEG) * Math.PI) / 180;
    return { x: 50 + radius * Math.cos(a), y: 50 + radius * Math.sin(a) };
  }
  function relayLane(team, count) {
    return count < 2 ? (RELAY_LANE_OUT + RELAY_LANE_IN) / 2 : RELAY_LANE_OUT - ((RELAY_LANE_OUT - RELAY_LANE_IN) / (count - 1)) * team;
  }
  function relayRing(count, myTeam) {
    var html = '<i class="relay-flag">🏁</i><div class="relay-mid" id="gMid"></div>';
    for (var i = 0; i < count; i++) {
      var p = relaySpot(0, relayLane(i, count));
      html += '<span class="relay-run' + (i === myTeam ? ' ours' : '') + '" data-team="' + i + '" style="--c:' + TEAMS[i].color + ';left:' + p.x + '%;top:' + p.y + '%">' + TEAMS[i].emoji + '</span>';
    }
    return '<div class="relay-ring" id="gRing">' + html + '</div>';
  }

  function relayGame(el, ctx, canPlay) {
    var leg = ctx.leg || 10;
    var goal = ctx.goal || leg * 6;
    el.innerHTML = relayRing(ctx.teamCount, ctx.myTeam) + '<p class="relay-order" id="gOrder"></p>' +
      (canPlay ? '<p class="relay-msg" id="gMsg"></p><button type="button" class="g-tap relay-go" id="gGo" disabled>🏃</button><p class="g-hint" id="gNext"></p>' : '<div class="relay-list" id="gList"></div>');
    var ring = el.querySelector('#gRing');
    var go = el.querySelector('#gGo');
    var pending = 0;       // 두드렸지만 아직 서버에 안 보낸 횟수
    var myLap = -1;        // 내가 뛰고 있는 차례 번호
    var base = 0;          // 내 차례가 시작됐을 때 이미 채워져 있던 횟수
    var local = 0;         // 이번 차례에 내가 두드린 횟수
    var doneAt = 0;        // 다 뛰고 바통이 넘어가기를 기다리기 시작한 때
    var lastAsk = 0;
    function say(id, text) { var box = el.querySelector(id); if (box && box.textContent !== text) box.textContent = text; }
    function ask() { if (Date.now() - lastAsk >= RELAY_ASK_EVERY_MS) { lastAsk = Date.now(); ctx.peek(); } }
    function hit(e) {
      e.preventDefault();
      if (!go || go.disabled || ctx.leftMs() <= 0 || base + local >= leg) return;
      local += 1;
      pending += 1;
      go.classList.remove('pop'); void go.offsetWidth; go.classList.add('pop');
      buzz(6);
      if (base + local >= leg) { doneAt = Date.now(); go.disabled = true; }
    }
    if (go) go.addEventListener('pointerdown', hit);
    var sender = setInterval(function () {
      if (pending < 1) return;
      var n = Math.min(pending, RELAY_SEND_MAX);
      pending -= n;
      ctx.run(n);
    }, RELAY_SEND_EVERY_MS);
    function mineTurn(r) {
      if (r.lap !== myLap) { // 새로 내 차례가 됨
        myLap = r.lap; base = r.leg; local = 0; pending = 0; doneAt = 0;
        buzz([120, 60, 120]);
      } else if (doneAt && Date.now() - doneAt > RELAY_RESYNC_MS) { // 서버가 덜 받았으면 남은 만큼 더 뛰게
        base = r.leg; local = 0; doneAt = 0;
      }
      var left = Math.max(0, Math.min(leg - base - local, goal - r.dist));
      go.disabled = left < 1;
      go.classList.add('on');
      say('#gMsg', left ? '내 차례! 달려요 🔥 ' + left + '번 남음' : '바통 넘기는 중…');
      say('#gNext', r.size > 1 ? '다음 주자: ' + r.next + '님' : '혼자라서 계속 달려요');
    }
    function waitTurn(r) {
      myLap = -1;
      go.disabled = true;
      go.classList.remove('on');
      if (r.place) { say('#gMsg', '🏁 완주! ' + r.place + '등으로 들어왔어요'); say('#gNext', '다른 팀을 기다려요'); return; }
      say('#gMsg', r.nextNo === ctx.myNo ? '👀 다음이 내 차례! 준비하세요' : r.size ? '📣 ' + r.name + '님 달리는 중! 응원해요' : '');
      say('#gNext', r.nextNo === ctx.myNo ? r.name + '님이 달리는 중' : r.size ? '다음 주자: ' + r.next + '님' : '');
    }
    /* 트랙 위 선수를 옮기고, 가운데에 우리 팀(큰 화면은 1등 팀)이 결승선까지 얼마나 남았는지 적는다 */
    function draw(list) {
      var order = [];
      list.forEach(function (r, k) {
        var dot = ring.querySelector('.relay-run[data-team="' + k + '"]');
        var p = relaySpot(r.dist / goal, relayLane(k, ctx.teamCount));
        dot.style.left = p.x + '%';
        dot.style.top = p.y + '%';
        dot.classList.toggle('done', !!r.place);
        if (r.size) order.push(k);
        if (!r.place && r.size > 1 && ctx.now() - r.since > RELAY_STALE_MS) ask();
      });
      order.sort(function (a, b) { return (list[a].place || 99) - (list[b].place || 99) || list[b].dist - list[a].dist; });
      say('#gOrder', order.map(function (k, i) { return (i + 1) + '등 ' + TEAMS[k].emoji + (list[k].place ? '🏁' : ''); }).join('   '));
      var focus = list[ctx.myTeam] && list[ctx.myTeam].size ? ctx.myTeam : order[0];
      var f = list[focus];
      var mid = ring.querySelector('#gMid');
      if (f && mid) {
        mid.style.setProperty('--c', TEAMS[focus].color);
        mid.innerHTML = '<small>' + TEAMS[focus].emoji + ' ' + (focus === ctx.myTeam ? '우리 팀' : TEAMS[focus].name + '팀') + '</small><b>' + (f.place ? f.place + '등 🏁' : goal - f.dist) + '</b><small>' + (f.place ? '완주!' : '결승선까지') + '</small>';
      }
      var box = el.querySelector('#gList');
      if (box) {
        box.innerHTML = order.map(function (k) { return '<p style="--c:' + TEAMS[k].color + '"><span>' + TEAMS[k].emoji + ' ' + TEAMS[k].name + '팀</span><em data-who="' + k + '"></em><b>' + (list[k].place ? list[k].place + '등 🏁' : list[k].dist + ' / ' + goal) + '</b></p>'; }).join('');
        order.forEach(function (k) { box.querySelector('[data-who="' + k + '"]').textContent = list[k].place ? '완주!' : (list[k].lap + 1) + '번째 주자 · ' + list[k].name; });
      }
    }
    var timer = setInterval(function () {
      if (ctx.leftMs() <= 0) { clearInterval(timer); ctx.finish(canPlay ? '끝! 수고했어요 🏁' : '끝!'); return; }
      var list = ctx.live().relay;
      if (!list) return ask();
      draw(list);
      var mine = list[ctx.myTeam];
      if (!canPlay || !mine) return;
      if (mine.no === ctx.myNo && !mine.place) mineTurn(mine); else waitTurn(mine);
    }, 150);
    return function () { clearInterval(timer); clearInterval(sender); if (go) go.removeEventListener('pointerdown', hit); };
  }
  function relay(el, ctx) { return relayGame(el, ctx, true); }
  function relayWatch(el, ctx) { return relayGame(el, ctx, false); }

  /* 순서 기억하기 — 불이 켜진 순서를 보고 그대로 누른다. 맞히면 하나 더 길어진다.
   * 다시 할 기회는 한 판 통틀어 딱 한 번, 그다음에 또 틀리면 탈락(그때까지 점수는 남음). 각자 자기 속도로 30초 동안. 점수 = 맞힌 판의 길이 × 10 을 더한 것 */
  var MEM_START = 3;
  var MEM_POINT = 10;
  var MEM_FLASH_MS = 420;    // 한 칸이 켜져 있는 시간
  var MEM_GAP_MS = 130;      // 칸과 칸 사이 쉬는 시간
  var MEM_READY_MS = 600;    // 보여 주기 전 숨 고르기
  var MEM_RETRY_MS = 800;
  var MEM_CHANCES = 1;       // 다시 할 기회 (한 판 통틀어)
  var MEM_TAP_LIGHT_MS = 160;
  var MEM_PADS = [{ e: '🍎', c: '#EF4444' }, { e: '🐳', c: '#3B82F6' }, { e: '🍀', c: '#10B981' }, { e: '⭐', c: '#F59E0B' }];

  function memory(el, ctx) {
    el.innerHTML = '<div class="g-big" id="gN">0</div><p class="mem-msg" id="gMsg"></p><div class="mem-pads">' +
      MEM_PADS.map(function (p, i) { return '<button type="button" data-i="' + i + '" style="--c:' + p.c + '">' + p.e + '</button>'; }).join('') +
      '</div><p class="g-hint" id="gLife"></p>';
    var rand = seeded(ctx.seed);
    var pads = el.querySelectorAll('.mem-pads button');
    var box = el.querySelector('.mem-pads');
    var num = el.querySelector('#gN');
    var msg = el.querySelector('#gMsg');
    var len = MEM_START;
    var seq = [];
    var at = 0;
    var canTap = false;
    var score = 0;
    var chances = MEM_CHANCES;
    var out = false;
    var waits = [];
    var life = el.querySelector('#gLife');
    function showLife() { life.textContent = chances > 0 ? '💚 다시 할 기회 ' + chances + '번 · 또 틀리면 탈락' : '💔 기회 없음 · 틀리면 탈락!'; }
    showLife();
    function later(fn, ms) { waits.push(setTimeout(fn, ms)); }
    function light(i, ms) {
      pads[i].classList.add('lit');
      later(function () { pads[i].classList.remove('lit'); }, ms);
    }
    function show() {
      canTap = false;
      seq = [];
      for (var i = 0; i < len; i++) seq.push(Math.floor(rand() * MEM_PADS.length));
      box.classList.remove('go', 'bad');
      msg.textContent = '👀 잘 보세요! ' + len + '개';
      seq.forEach(function (p, k) { later(function () { light(p, MEM_FLASH_MS); }, MEM_READY_MS + k * (MEM_FLASH_MS + MEM_GAP_MS)); });
      later(function () {
        at = 0;
        canTap = true;
        box.classList.add('go');
        msg.textContent = '👉 순서대로 누르세요!';
      }, MEM_READY_MS + len * (MEM_FLASH_MS + MEM_GAP_MS));
    }
    function onTap(e) {
      var b = e.target.closest('.mem-pads button');
      if (!b || !canTap || ctx.leftMs() <= 0) return;
      e.preventDefault();
      var i = Number(b.dataset.i);
      light(i, MEM_TAP_LIGHT_MS);
      if (i !== seq[at]) {
        canTap = false;
        box.classList.remove('go');
        box.classList.add('bad');
        buzz([80, 40, 80]);
        if (chances < 1) { // 기회를 다 썼으면 여기서 끝 (점수는 그대로)
          out = true;
          ctx.finish('💀 탈락! ' + (score ? score + '점 · ' + (len - 1) + '개까지 기억했어요' : '다음엔 더 잘할 수 있어요'));
          return;
        }
        chances -= 1;
        showLife();
        msg.textContent = '😅 아깝다! 마지막 기회, ' + len + '개 다시';
        later(show, MEM_RETRY_MS);
        return;
      }
      at += 1;
      buzz(6);
      if (at < seq.length) { msg.textContent = at + ' / ' + len; return; }
      canTap = false;
      score += len * MEM_POINT;
      ctx.report(score);
      num.textContent = score;
      len += 1;
      msg.textContent = '🎉 성공! 다음은 ' + len + '개';
      later(show, MEM_RETRY_MS);
    }
    el.addEventListener('pointerdown', onTap);
    show();
    var timer = setInterval(function () {
      if (ctx.leftMs() > 0 && !out) return;
      clearInterval(timer);
      canTap = false;
      if (out) return;
      ctx.finish(score ? score + '점! ' + (len - 1) + '개까지 기억했어요 🧠' : '다음엔 더 잘할 수 있어요!');
    }, 200);
    return function () { clearInterval(timer); waits.forEach(clearTimeout); el.removeEventListener('pointerdown', onTap); };
  }

  /* 폭탄 돌리기 — 폭탄이 내 폰에 오면 5번 두드려 다른 팀으로 넘긴다. 언제 터질지는 아무도 모른다.
   * 누가 들고 있는지·언제 터지는지는 서버가 정한다 (폰은 두드린 횟수만 보냄) */
  var BOMB_TAPS = 5;
  var BOMB_RESYNC_MS = 1200;       // 다 눌렀는데 안 넘어가면 서버 숫자에 다시 맞춘다
  var BOMB_ASK_PER_PERSON_MS = 150; // 사람이 많을수록 한 사람이 서버에 덜 자주 물어본다 (모두 합쳐 1초에 6~7번)
  var BOMB_ASK_MIN_MS = 600;
  var BOMB_ASK_MAX_MS = 3000;
  var BOMB_NEWS_MS = 2200;         // 폭발 소식을 보여 주는 시간
  var BOMB_FX_MS = 900;            // 퐝! 불꽃이 보이는 시간
  var BOMB_TEAM_R = 39;            // 팀이 놓이는 원의 크기(%)
  var BOMB_DOT_R = 20;             // 폭탄이 놓이는 안쪽 원의 크기(%)
  var BOMB_SPREAD_DEG = 22;        // 한 팀에 폭탄이 여러 개일 때 벌리는 각도
  var BOMB_SPREAD_MAX_DEG = 110;

  /* 원 위의 자리(%): 팀은 바깥 원에, 그 팀이 든 폭탄은 안쪽 원에 둔다 */
  function bombSpot(team, count, radius, shiftDeg) {
    var a = ((-90 + (360 / count) * team + (shiftDeg || 0)) * Math.PI) / 180;
    return { x: 50 + radius * Math.cos(a), y: 50 + radius * Math.sin(a) };
  }

  function bombArena(count, myTeam) {
    var html = '';
    for (var i = 0; i < count; i++) {
      var p = bombSpot(i, count, BOMB_TEAM_R);
      html += '<div class="bomb-node' + (i === myTeam ? ' ours' : '') + '" data-team="' + i + '" style="--c:' + TEAMS[i].color + ';left:' + p.x + '%;top:' + p.y + '%">' +
        '<span>' + TEAMS[i].emoji + '</span><em>' + TEAMS[i].name + '</em><b>0</b><small></small></div>';
    }
    return '<div class="bomb-arena" id="gArena">' + html + '</div>';
  }

  function bombGame(el, ctx, canPlay) {
    el.innerHTML = bombArena(ctx.teamCount, ctx.myTeam) + '<p class="bomb-news" id="gNews"></p>' +
      (canPlay ? '<p class="relay-msg" id="gMsg"></p><button type="button" class="g-tap bomb-btn" id="gGo" disabled>💣</button>' +
        '<p class="g-hint">폭탄이 오면 ' + BOMB_TAPS + '번 눌러 다른 팀에 넘겨요 · 넘기면 +10, 터지면 −50</p>' : '');
    var arena = el.querySelector('#gArena');
    var go = el.querySelector('#gGo');
    var dots = {};         // 폭탄 번호 → 화면의 폭탄
    var waits = [];
    var pending = 0;
    var holding = false;
    var local = 0;         // 지금 든 폭탄을 내가 두드린 횟수
    var thrownAt = 0;      // 다 두드리고 넘어가기를 기다리기 시작한 때
    var lastNews = -1;
    var newsUntil = 0;
    var askEvery = Math.min(BOMB_ASK_MAX_MS, Math.max(BOMB_ASK_MIN_MS, (ctx.people || 1) * BOMB_ASK_PER_PERSON_MS)) * (0.7 + Math.random() * 0.6);
    var lastAsk = 0;
    function say(id, text) { var box = el.querySelector(id); if (box && box.textContent !== text) box.textContent = text; }
    function hit(e) {
      e.preventDefault();
      if (!go || go.disabled || !holding || thrownAt || ctx.leftMs() <= 0) return;
      local += 1;
      pending += 1;
      go.classList.remove('pop'); void go.offsetWidth; go.classList.add('pop');
      buzz(8);
      if (local >= BOMB_TAPS) thrownAt = Date.now();
    }
    if (go) go.addEventListener('pointerdown', hit);
    var sender = setInterval(function () {
      if (pending < 1) return;
      var n = pending;
      pending = 0;
      ctx.run(n);
    }, 120);
    /* 새로 터진 폭탄 소식만 골라 돌려준다 (게임 도중에 들어와 처음 본 소식은 지나간 일) */
    function freshNews(info) {
      var last = info.news[info.news.length - 1];
      if (lastNews < 0) { lastNews = last ? last.k : 0; return []; }
      var fresh = info.news.filter(function (x) { return x.k > lastNews; });
      if (!fresh.length) return fresh;
      lastNews = last.k;
      newsUntil = Date.now() + BOMB_NEWS_MS;
      say('#gNews', '💥 퐝! ' + TEAMS[last.team].emoji + ' ' + last.name + '님 손에서 터졌어요');
      if (fresh.some(function (x) { return x.no === ctx.myNo; })) { buzz([200, 80, 200]); say('#gMsg', '💥 내 손에서 터졌어요… 우리 팀 −50'); }
      return fresh;
    }
    /* 퐝! — 터진 팀 앞에서 불꽃이 커졌다 사라지고 그 팀이 흔들린다 */
    function explode(team) {
      var p = bombSpot(team, ctx.teamCount, BOMB_DOT_R);
      var fx = document.createElement('div');
      fx.className = 'bomb-fx';
      fx.style.left = p.x + '%';
      fx.style.top = p.y + '%';
      fx.innerHTML = '<span>💥</span><b>퐝!</b>';
      arena.appendChild(fx);
      var node = arena.querySelector('.bomb-node[data-team="' + team + '"]');
      if (node) { node.classList.remove('hit'); void node.offsetWidth; node.classList.add('hit'); }
      waits.push(setTimeout(function () { fx.remove(); }, BOMB_FX_MS));
    }
    function draw(info, teams, fresh) {
      var held = {};
      info.bombs.forEach(function (b) { held[b.team] = (held[b.team] || 0) + 1; });
      for (var i = 0; i < ctx.teamCount; i++) {
        var node = arena.querySelector('.bomb-node[data-team="' + i + '"]');
        var stat = info.stat[i] || { boom: 0 };
        node.classList.toggle('hot', !!held[i]);
        node.querySelector('b').textContent = Math.round(teams[i] || 0);
        node.querySelector('small').textContent = stat.boom ? '💥' + stat.boom : '';
      }
      var slot = {};
      info.bombs.forEach(function (b) {
        var n = held[b.team];
        var j = slot[b.team] || 0;
        slot[b.team] = j + 1;
        var p = bombSpot(b.team, ctx.teamCount, BOMB_DOT_R, (j - (n - 1) / 2) * Math.min(BOMB_SPREAD_DEG, BOMB_SPREAD_MAX_DEG / n));
        var dot = dots[b.id];
        var reborn = fresh.some(function (x) { return x.b === b.id; });
        if (!dot || reborn) { // 처음 나온 폭탄·터지고 새로 생긴 폭탄은 날아오지 않고 그 자리에 뿅 나타남
          if (dot) dot.remove();
          dot = dots[b.id] = document.createElement('i');
          dot.className = 'bomb-dot';
          dot.textContent = '💣';
          arena.appendChild(dot);
        }
        dot.style.left = p.x + '%'; // 팀이 바뀌면 원을 가로질러 날아간다 (CSS transition)
        dot.style.top = p.y + '%';
        dot.classList.toggle('me', b.no === ctx.myNo);
      });
      fresh.forEach(function (x) { explode(x.team); });
    }
    function mine(info) {
      var b = info.bombs.filter(function (x) { return x.no === ctx.myNo; })[0];
      if (!b) {
        holding = false; thrownAt = 0;
        go.disabled = true;
        go.classList.remove('on');
        if (Date.now() > newsUntil) say('#gMsg', '😮‍💨 지금은 안전! 폭탄 ' + info.bombs.length + '개가 돌아다녀요');
        return;
      }
      if (!holding) { holding = true; local = b.taps; thrownAt = 0; pending = 0; buzz([120, 60, 120]); }
      else if (thrownAt && Date.now() - thrownAt > BOMB_RESYNC_MS) { local = b.taps; thrownAt = 0; }
      go.disabled = !!thrownAt;
      go.classList.add('on');
      say('#gMsg', thrownAt ? '슝~ 넘기는 중!' : '💣 폭탄이다! ' + Math.max(1, BOMB_TAPS - local) + '번 눌러 넘겨요');
    }
    var seen = null;
    var timer = setInterval(function () {
      if (ctx.leftMs() <= 0) { clearInterval(timer); ctx.finish(canPlay ? '끝! 살아남았어요 😅' : '끝!'); return; }
      if (Date.now() - lastAsk >= askEvery) { lastAsk = Date.now(); ctx.peek(); }
      var live = ctx.live();
      var info = live.bomb;
      if (!info) return;
      if (live !== seen) { seen = live; draw(info, live.teams || [], freshNews(info)); } // 서버 소식이 새로 왔을 때만 다시 그림
      if (Date.now() > newsUntil) say('#gNews', '');
      if (canPlay) mine(info);
    }, 100);
    ctx.peek();
    return function () { clearInterval(timer); clearInterval(sender); waits.forEach(clearTimeout); if (go) go.removeEventListener('pointerdown', hit); };
  }
  function bomb(el, ctx) { return bombGame(el, ctx, true); }
  function bombWatch(el, ctx) { return bombGame(el, ctx, false); }

  window.TG = {
    TEAMS: TEAMS,
    GAMES: {
      bak: { icon: '🎊', name: '박 터트리기', desc: '콩주머니를 던져 우리 팀 박을 터트려요', sec: 15, play: bak, watch: bakWatch },
      tug: { icon: '🪢', name: '줄다리기', desc: '1:1 대결! 다른 팀은 응원해요 · 한 경기', sec: 10, play: tug, watch: tugWatch },
      same: { icon: '🤝', name: '이구동성', desc: '3초 안에! 우리 팀은 같은 답을 고를까?', sec: 32, play: same, watch: sameWatch },
      surv: { icon: '🙆', name: 'OX 서바이벌', desc: '틀리면 탈락! 끝까지 살아남기', sec: 60, play: surv, watch: survWatch },
      bomb: { icon: '💣', name: '폭탄 돌리기', desc: '폭탄이 오면 빨리 넘겨요! 언제 터질지 몰라요', sec: 40, play: bomb, watch: bombWatch },
      memory: { icon: '🧠', name: '순서 기억하기', desc: '불 켜진 순서를 그대로! 두 번 틀리면 탈락', sec: 30, play: memory },
      relay: { icon: '🏃', name: '이어달리기', desc: '한 명씩 차례로 달려 결승선까지! 내 차례에 두드려요', sec: 35, play: relay, watch: relayWatch },
      nunchi: { icon: '👀', name: '숫자 눈치게임', desc: '혼자만 고른 가장 큰 숫자가 눈치왕', sec: 30, play: nunchi, watch: nunchiWatch },
      tap: { icon: '👊', name: '두드려라!', desc: '12초 동안 화면을 최대한 많이', sec: 12, play: tap },
      stop: { icon: '⏱️', name: '7.77초에 멈춰라', desc: '감으로 딱 맞춰 멈추기', sec: 20, play: stop },
      order: { icon: '🔢', name: '1부터 16까지', desc: '16초 안에 다 못 누르면 탈락!', sec: 16, play: order },
      quiz: { icon: '⭕', name: '보험 OX 스피드', desc: '보험 상식 6문제', sec: 45, play: quiz },
    },
  };
})();
