/* 으쌰으쌰(스영툴 팀게임) — 폰·큰 화면 공통 화면. 방 서버(_worker/teamgame.js)와 웹소켓으로 이야기한다.
 * 화면은 서버가 보내 주는 방 모습(state) 하나로 다시 그린다: 대기실 → 게임 → 결과 → 최종 시상 */
(function () {
  'use strict';

  var TEAMS = window.TG.TEAMS;
  var GAMES = window.TG.GAMES;
  var NEW_HOME = 'https://sytool.bojang-plan.workers.dev';
  var QR_LIB = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
  var PING_MS = 25000;
  var MAX_RETRY = 8;
  var MEDALS = ['🥇', '🥈', '🥉'];

  var app = document.getElementById('app');
  var toastEl = document.getElementById('toast');
  var params = new URLSearchParams(location.search);
  var SCREEN = params.get('screen') === '1';
  var st = {
    me: { login: false, name: '' }, code: '', ws: null, hello: null, s: null, live: null, offset: 0,
    tries: 0, opened: false, leaving: false, ping: 0,
    mounted: 0, cleanup: null, tick: 0, pick: '', teamPick: false, moving: 0, showQr: SCREEN, qrSvg: '',
  };

  /* ---------- 작은 도구 ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function keep(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key) || '';
      localStorage.setItem(key, value);
    } catch (e) { /* 저장이 막힌 브라우저 */ }
    return value || '';
  }
  function now() { return Date.now() + st.offset; }
  var toastTimer = 0;
  function toast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }
  function randomHex() {
    var a = new Uint8Array(8);
    crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  /* 이 창의 번호: 같은 아이디로 PC·폰에 같이 들어와도 서로 쫓아내지 않게 구분 */
  var devId = '';
  function deviceId() {
    try { devId = devId || sessionStorage.getItem('tg.dev') || ''; } catch (e) { /* 저장이 막힌 브라우저 */ }
    if (!/^[a-f0-9]{16}$/.test(devId)) {
      devId = randomHex();
      try { sessionStorage.setItem('tg.dev', devId); } catch (e) { /* 이 창에서만 기억 */ }
    }
    return devId;
  }
  function guestPid() {
    var forced = params.get('pid');
    if (/^[a-f0-9]{16}$/.test(forced || '')) return forced; // 시험용: 한 PC에서 여러 명 흉내
    var pid = keep('tg.pid');
    if (!/^[a-f0-9]{16}$/.test(pid)) {
      pid = randomHex();
      keep('tg.pid', pid);
    }
    return pid;
  }
  var audio = null;
  function beep(freq, ms) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var o = audio.createOscillator();
      var g = audio.createGain();
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.12, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + ms / 1000);
      o.connect(g); g.connect(audio.destination);
      o.start(); o.stop(audio.currentTime + ms / 1000);
    } catch (e) { /* 소리 못 내는 기기는 조용히 */ }
  }
  var DEFAULT_NAMES = TEAMS.map(function (t) { return t.name; });
  /* 방에서 정한 팀 이름을 모든 화면(게임 안 포함)에 쓰게 한다 */
  function applyNames(names) {
    TEAMS.forEach(function (t, i) { t.name = esc((names && names[i]) || DEFAULT_NAMES[i]); });
  }
  function team(i) { return TEAMS[i] || TEAMS[0]; }
  function send(msg) {
    if (st.ws && st.ws.readyState === 1) st.ws.send(JSON.stringify(msg));
  }
  function isHost() { return !!(st.hello && st.hello.host); }
  function myself() {
    var no = st.hello ? st.hello.no : 0;
    return (st.s ? st.s.players : []).filter(function (p) { return p.no === no; })[0] || null;
  }
  function inviteUrl() { return location.origin + '/teamgame/?r=' + st.code; }

  /* ---------- 첫 화면 ---------- */
  function home(prefill) {
    unmountGame();
    document.body.className = 'ph-home';
    var login = st.me.login;
    app.innerHTML =
      '<section class="home">' +
      '<div class="logo">💪</div><h1>으쌰으쌰</h1><p class="sub">다 같이 폰으로 하는 스영툴 팀게임</p>' +
      '<form id="joinForm" class="card" autocomplete="off">' +
      (login ? '<p class="hi"><b>' + esc(st.me.name) + '</b>님, 방 번호만 넣으면 돼요</p>'
        : '<label class="f">이름<input id="nm" maxlength="12" placeholder="홍길동" value="' + esc(keep('tg.name')) + '"></label>') +
      '<label class="f">방 번호<input id="code" class="codein" inputmode="numeric" maxlength="4" placeholder="0000" value="' + esc(prefill || '') + '"></label>' +
      '<button class="btn primary" type="submit">들어가기</button></form>' +
      '<button class="btn ghost" type="button" data-act="make">＋ 내가 방 만들기 (진행자)</button>' +
      (login ? '' : '<p class="note">스영툴에 로그인하면 이름을 적지 않아도 돼요. <a href="/login?next=' + encodeURIComponent('/teamgame/' + location.search) + '">로그인</a></p>') +
      '<a class="back" href="../">‹ 스영툴로</a></section>';
    var form = document.getElementById('joinForm');
    var codeIn = document.getElementById('code');
    codeIn.addEventListener('input', function () { codeIn.value = codeIn.value.replace(/\D/g, '').slice(0, 4); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = login ? '' : document.getElementById('nm').value.trim();
      if (!login && !name) return toast('이름을 넣어 주세요');
      if (!/^\d{4}$/.test(codeIn.value)) return toast('방 번호 4자리를 넣어 주세요');
      if (!login) keep('tg.name', name);
      st.opened = false; st.tries = 0;
      connect(codeIn.value);
    });
  }

  function makeRoom() {
    if (!st.me.login) { location.href = '/login?next=' + encodeURIComponent('/teamgame/'); return; }
    fetch('/api/tg/new', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d.ok) return toast(d.error || '방을 만들지 못했어요');
        st.opened = false; st.tries = 0;
        connect(d.code);
      })
      .catch(function () { toast('방을 만들지 못했어요. 인터넷을 확인해 주세요'); });
  }

  /* ---------- 방에 붙기 ---------- */
  function connect(code) {
    st.code = code;
    st.leaving = false;
    var q = 'room=' + code + '&dev=' + deviceId() + (SCREEN ? '&role=screen' : '');
    if (!st.me.login) q += '&pid=' + guestPid() + '&name=' + encodeURIComponent(keep('tg.name'));
    var ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/api/tg/ws?' + q);
    st.ws = ws;
    ws.onopen = function () {
      st.opened = true; st.tries = 0;
      history.replaceState(null, '', '?r=' + code + (SCREEN ? '&screen=1' : ''));
      clearInterval(st.ping);
      st.ping = setInterval(function () { if (ws.readyState === 1) ws.send('ping'); }, PING_MS);
      keepAwake();
    };
    ws.onmessage = function (e) {
      if (e.data === 'pong') return;
      var m;
      try { m = JSON.parse(e.data); } catch (err) { return; }
      onMessage(m);
    };
    ws.onclose = function () {
      if (st.ws !== ws) return;
      clearInterval(st.ping);
      if (st.leaving) return;
      if (!st.opened) return whyNot(code);
      st.tries += 1;
      if (st.tries > MAX_RETRY) { st.s = null; home(code); return toast('연결이 끊겼어요. 다시 들어와 주세요'); }
      toast('다시 연결하는 중…');
      setTimeout(function () { if (!st.leaving) connect(code); }, Math.min(1000 * st.tries, 5000));
    };
  }

  function whyNot(code) {
    fetch('/api/tg/info?room=' + code).then(function (r) { return r.json(); }).then(function (i) {
      home(code);
      toast(i.exists ? '들어가지 못했어요. 한 번 더 눌러 주세요' : '없는 방 번호예요. 번호를 확인해 주세요');
    }).catch(function () { home(code); toast('인터넷 연결을 확인해 주세요'); });
  }

  function leave() {
    st.leaving = true;
    if (st.ws) st.ws.close();
    st.s = null; st.hello = null;
    history.replaceState(null, '', location.pathname);
    home();
  }

  function keepAwake() {
    try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () {}); } catch (e) { /* 지원 안 하는 기기 */ }
  }

  function onMessage(m) {
    if (m.t === 'hello') { st.hello = m; return; }
    if (m.t === 'state') {
      st.offset = m.now - Date.now();
      st.s = m;
      applyNames(m.names);
      if (m.phase !== 'play') st.live = null;
      return render();
    }
    if (m.t === 'live') { st.live = m; return drawRace(); }
    if (m.t === 'error') return toast(m.error);
    if (m.t === 'bye') { st.leaving = true; st.s = null; home(); toast(m.why); }
  }

  /* ---------- 그리기 ---------- */
  function render() {
    var s = st.s;
    if (!s || !st.hello) return;
    document.body.className = (SCREEN ? 'screen ' : '') + 'ph-' + s.phase;
    if (s.phase === 'play') return renderPlay();
    unmountGame();
    if (s.phase === 'lobby') return renderLobby();
    if (s.phase === 'result') return renderResult();
    renderFinal();
  }

  function topBar() {
    return '<header class="top"><b class="brand">💪 으쌰으쌰</b>' +
      '<button type="button" class="codebtn" data-act="invite">방 <b>' + esc(st.code) + '</b> · 초대</button>' +
      '<button type="button" class="qrbtn" data-act="qr" aria-label="QR 코드">QR</button>' +
      '<button type="button" class="out" data-act="leave">나가기</button></header>';
  }

  function qrBlock() {
    if (!st.showQr) return '';
    return '<section class="qr card"><div class="qrimg">' + (st.qrSvg || '<p class="wait">QR 만드는 중…</p>') + '</div>' +
      '<div class="qrtxt"><small>카메라로 찍거나, 스영툴 ▸ 으쌰으쌰에서</small><b class="bigcode">' + esc(st.code) + '</b><small>방 번호를 넣어 주세요</small></div></section>';
  }

  function loadQr() {
    if (st.qrSvg) return;
    function draw() {
      try {
        var qr = window.qrcode(0, 'M');
        qr.addData(inviteUrl());
        qr.make();
        st.qrSvg = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
        if (st.s && st.s.phase === 'lobby') render();
      } catch (e) { st.showQr = false; toast('QR을 만들지 못했어요. 방 번호로 들어와 주세요'); }
    }
    if (window.qrcode) return draw();
    var sc = document.createElement('script');
    sc.src = QR_LIB;
    sc.onload = draw;
    sc.onerror = function () { st.showQr = false; toast('QR을 만들지 못했어요. 방 번호로 들어와 주세요'); render(); };
    document.head.appendChild(sc);
  }

  function teamsBlock(s) {
    var mine = myself();
    var host = isHost();
    var moving = host && s.players.filter(function (p) { return p.no === st.moving; })[0];
    var html = moving
      ? '<p class="movebar"><span><b>' + esc(moving.name) + '</b>님을 옮길 팀을 누르세요</span><button type="button" data-act="unmove">취소</button></p>'
      : '<p class="tip">' + (host ? '이름을 누른 뒤 팀을 누르면 그 사람이 옮겨져요' + (mine ? ' · 팀만 누르면 내가 이동' : '') : '가고 싶은 팀을 누르면 옮겨져요') + '</p>';
    html += '<section class="teams">';
    for (var i = 0; i < s.teamCount; i++) {
      var t = team(i);
      var members = s.players.filter(function (p) { return p.team === i; });
      var isMine = !!mine && mine.team === i;
      html += '<div class="team' + (isMine ? ' my' : '') + (moving ? ' drop' : '') + '" data-act="teamcard" data-team="' + i + '" style="--c:' + t.color + '">' +
        '<h3><span>' + t.emoji + '</span> <b class="tn">' + t.name + '팀</b>' +
        (host || isMine ? '<button type="button" class="edit" data-act="rename" data-team="' + i + '" aria-label="' + t.name + '팀 이름 바꾸기">✏️</button>' : '') +
        '<i>' + members.length + '명</i></h3><div class="chips">' +
        (members.map(function (p) {
          return '<span class="chip' + (p.on ? '' : ' off') + (mine && p.no === mine.no ? ' me' : '') + (moving && p.no === moving.no ? ' sel' : '') + '"' +
            (host ? ' data-act="who" data-no="' + p.no + '"' : '') + '>' +
            (p.no === s.hostNo ? '👑 ' : '') + esc(p.name) + '</span>';
        }).join('') || '<span class="empty">아직 없어요</span>') + '</div></div>';
    }
    return html + '</section>';
  }

  function totalsBlock(s, title) {
    var max = Math.max.apply(null, s.totals.concat([1]));
    var order = s.totals.map(function (v, i) { return { i: i, v: v }; }).sort(function (a, b) { return b.v - a.v; });
    return '<section class="totals card"><h3>' + title + '</h3>' + order.map(function (x) {
      var t = team(x.i);
      return '<div class="bar" style="--c:' + t.color + '"><span class="be">' + t.emoji + '</span><div class="track"><i style="width:' +
        Math.max(4, Math.round((x.v / max) * 100)) + '%"></i></div><b>' + x.v + '</b></div>';
    }).join('') + '</section>';
  }

  function renderLobby() {
    var s = st.s;
    var mine = myself();
    var html = topBar() + qrBlock();
    if (mine) {
      var t = team(mine.team);
      html += '<section class="mine" style="--c:' + t.color + '"><span class="me-e">' + t.emoji + '</span>' +
        '<div class="me-t"><small>' + esc(mine.name) + '님은</small><b>' + t.name + '팀</b></div>' +
        '<button type="button" class="btn small" data-act="teampick">팀 바꾸기</button></section>';
      if (st.teamPick) {
        html += '<div class="pickrow">';
        for (var i = 0; i < s.teamCount; i++) {
          html += '<button type="button" data-act="team" data-team="' + i + '" style="--c:' + team(i).color + '"' +
            (i === mine.team ? ' class="on"' : '') + '>' + team(i).emoji + '<small>' + team(i).name + '</small></button>';
        }
        html += '</div>';
      }
    }
    html += '<p class="count">지금 <b>' + s.players.filter(function (p) { return p.on; }).length + '명</b> 들어와 있어요</p>' + teamsBlock(s);
    if (isHost()) {
      html += '<section class="host card"><h3>👑 진행자 메뉴</h3>' +
        '<div class="row"><span>팀 수</span><div class="step"><button type="button" data-act="teams" data-n="-1" aria-label="팀 줄이기">−</button><b>' +
        s.teamCount + '</b><button type="button" data-act="teams" data-n="1" aria-label="팀 늘리기">＋</button></div>' +
        '<button type="button" class="btn small" data-act="shuffle">🔀 팀 섞기</button></div><div class="games">' +
        Object.keys(GAMES).map(function (id) {
          var g = GAMES[id];
          return '<button type="button" class="game' + (st.pick === id ? ' sel' : '') + '" data-act="pick" data-game="' + id + '">' +
            '<span>' + g.icon + '</span><b>' + g.name + '</b><small>' + g.desc + ' · ' + g.sec + '초</small></button>';
        }).join('') + '</div>' +
        '<button type="button" class="btn primary" data-act="start"' + (st.pick ? '' : ' disabled') + '>' +
        (st.pick ? '▶ ' + GAMES[st.pick].name + ' 시작' : '게임을 골라 주세요') + '</button>' +
        (s.round > 0 ? '<button type="button" class="btn gold" data-act="final">🏆 최종 시상하기</button>' : '') +
        (SCREEN
          ? '<a class="btn ghost" href="?r=' + esc(st.code) + '">🙋 이 화면에서 나도 게임하기</a><p class="tip">큰 화면은 보기 전용이에요. 폰으로 같이 들어와도 돼요.</p>'
          : '<p class="tip">진행자도 선수로 같이 뛰어요</p><a class="link" href="?r=' + esc(st.code) + '&screen=1" target="_blank" rel="noopener">📺 TV·PC에 큰 화면 띄우기 (보기 전용)</a>') +
        '</section>';
    } else {
      html += '<p class="wait big">진행자 ' + esc(s.hostName) + '님이 게임을 고르고 있어요<span class="dots"></span></p>';
    }
    if (s.round > 0) html += totalsBlock(s, '지금까지 점수 (' + s.round + '판)');
    app.innerHTML = html;
    if (st.showQr) loadQr();
  }

  function renderResult() {
    var s = st.s;
    var last = s.last || { ranks: [], best: [], id: '' };
    var g = GAMES[last.id] || { icon: '', name: '' };
    var mine = myself();
    var html = topBar() + '<h2 class="title">' + s.round + '번째 판 · ' + g.icon + ' ' + g.name + '</h2><ol class="ranks">' +
      last.ranks.map(function (r, i) {
        var t = team(r.team);
        return '<li class="' + (mine && mine.team === r.team ? 'my' : '') + '" style="--c:' + t.color + ';animation-delay:' + (i * 0.12) + 's">' +
          '<span class="medal">' + (MEDALS[r.rank - 1] || r.rank + '위') + '</span><span class="re">' + t.emoji + '</span>' +
          '<div class="rn"><b>' + t.name + '팀</b><small>팀 평균 ' + r.avg + '점</small></div><em>+' + r.pts + '</em></li>';
      }).join('') + '</ol>';
    if (last.best.length) {
      html += '<section class="best card"><h3>🌟 이번 판 에이스</h3>' + last.best.map(function (b, i) {
        return '<p><span>' + (MEDALS[i] || '') + '</span> ' + team(b.team).emoji + ' <b>' + esc(b.name) + '</b><i>' + b.score + '점</i></p>';
      }).join('') + '</section>';
    }
    html += totalsBlock(s, '지금까지 점수');
    html += isHost()
      ? '<section class="host card"><button type="button" class="btn primary" data-act="lobby">다음 게임 고르기</button>' +
        '<button type="button" class="btn gold" data-act="final">🏆 최종 시상하기</button></section>'
      : '<p class="wait big">다음 게임을 기다리는 중<span class="dots"></span></p>';
    app.innerHTML = html;
  }

  function renderFinal() {
    var s = st.s;
    var order = s.totals.map(function (v, i) { return { i: i, v: v }; }).sort(function (a, b) { return b.v - a.v; });
    var win = order[0];
    var wt = team(win.i);
    var winners = s.players.filter(function (p) { return p.team === win.i; }).map(function (p) { return esc(p.name); }).join(' · ');
    var confetti = '';
    for (var k = 0; k < 24; k++) {
      confetti += '<i style="left:' + ((k * 41) % 100) + '%;animation-delay:' + ((k % 8) * 0.35) + 's;animation-duration:' + (3 + (k % 5) * 0.5) + 's">' +
        ['🎉', '✨', '🎊', wt.emoji][k % 4] + '</i>';
    }
    app.innerHTML = '<div class="confetti" aria-hidden="true">' + confetti + '</div>' + topBar() +
      '<section class="winner" style="--c:' + wt.color + '"><small>오늘의 우승</small><div class="we">' + wt.emoji + '</div>' +
      '<h2>' + wt.name + '팀</h2><b>' + win.v + '점</b><p>' + winners + '</p></section>' +
      '<ol class="ranks fin">' + order.slice(1).map(function (x, i) {
        var t = team(x.i);
        return '<li style="--c:' + t.color + '"><span class="medal">' + (MEDALS[i + 1] || (i + 2) + '위') + '</span><span class="re">' + t.emoji +
          '</span><div class="rn"><b>' + t.name + '팀</b></div><em>' + x.v + '</em></li>';
      }).join('') + '</ol>' +
      (isHost()
        ? '<section class="host card"><button type="button" class="btn primary" data-act="reset">점수 지우고 새로 시작</button>' +
          '<button type="button" class="btn ghost" data-act="lobby">점수 그대로 한 판 더</button></section>'
        : '<p class="wait big">수고하셨어요! 오늘도 좋은 하루 되세요 ☀️</p>');
  }

  /* ---------- 게임 중 ---------- */
  function unmountGame() {
    clearInterval(st.tick);
    if (st.cleanup) { try { st.cleanup(); } catch (e) { /* 이미 끝난 게임 */ } }
    st.cleanup = null;
    st.mounted = 0;
  }

  function drawRace() {
    var el = document.getElementById('race');
    var s = st.s;
    if (!el || !s) return;
    var vals = (st.live && st.live.teams) || [];
    var max = Math.max.apply(null, vals.concat([1]));
    var mine = myself();
    var html = '';
    for (var i = 0; i < s.teamCount; i++) {
      var t = team(i);
      var v = vals[i] || 0;
      html += '<div class="bar' + (mine && mine.team === i ? ' my' : '') + '" style="--c:' + t.color + '"><span class="be">' + t.emoji +
        '</span><div class="track"><i style="width:' + Math.max(3, Math.round((v / max) * 100)) + '%"></i></div><b>' + Math.round(v) + '</b></div>';
    }
    el.innerHTML = html;
  }

  function renderPlay() {
    var s = st.s;
    var game = s.game;
    if (!game || st.mounted === s.round) return;
    unmountGame();
    st.mounted = s.round;
    var meta = GAMES[game.id];
    var playing = !SCREEN && !!myself();
    app.innerHTML = '<header class="ptop"><b>' + meta.icon + ' ' + meta.name + '</b><span class="left" id="left"></span></header>' +
      '<div id="race" class="race' + (playing ? ' mini' : '') + '"></div><div id="stage" class="stage"></div>';
    var stage = document.getElementById('stage');
    var leftEl = document.getElementById('left');
    var started = false;
    var ended = false;
    var lastCount = 0;
    drawRace();
    function showDone(text) {
      ended = true;
      stage.innerHTML = '<div class="done"><div class="dbig">✅</div><p class="dtxt">' + esc(text) + '</p><p class="wait">결과를 모으는 중<span class="dots"></span></p></div>';
    }
    var ctx = {
      seed: game.seed,
      teamCount: s.teamCount,
      startAt: game.startAt,
      deck: game.deck || game.seed,
      turn: game.turn || 0,
      now: now, // 서버 시계에 맞춘 지금 (모든 폰이 같은 순간에 같은 문제를 보게)
      max: game.max || 0, // 눈치게임에서 고를 수 있는 가장 큰 숫자
      leg: game.leg || 0, // 이어달리기에서 한 사람이 두드릴 횟수
      goal: game.goal || 0, // 이어달리기 결승선까지 거리
      bouts: game.bouts || [], // 줄다리기 대진 (경기마다 붙는 팀 번호들)
      myNo: st.hello ? st.hello.no : 0,
      people: s.players.length,
      run: function (n) { send({ t: 'run', n: n }); },
      pick: function (q, a) { send({ t: 'pick', q: q, a: a }); },
      peek: function () { send({ t: 'peek' }); }, // 서버가 계산한 결과를 지금 알려 달라고

      myTeam: playing ? myself().team : -1,
      live: function () { return st.live || { teams: [], top: [] }; }, // 팀 평균·많이 한 사람 (서버가 0.4초마다 알려 줌)
      leftMs: function () { return game.endAt - now(); },
      report: function (v) { send({ t: 'score', v: v }); },
      finish: function (text) { if (!ended) showDone(text); },
    };
    function step() {
      var t = now();
      var before = game.startAt - t;
      if (before > 0) {
        var n = Math.min(3, Math.ceil(before / 1000));
        if (n !== lastCount) {
          lastCount = n;
          stage.innerHTML = '<div class="count3"><small>' + esc(meta.desc) + '</small><b>' + n + '</b></div>';
          beep(520, 120);
        }
        leftEl.textContent = '준비';
        return;
      }
      if (!started) {
        started = true;
        beep(880, 260);
        // 게임이 팀 현황을 직접 그리면(watch 있음) 위쪽 막대는 숨긴다
        if (meta.watch) document.getElementById('race').style.display = 'none';
        if (playing) { stage.innerHTML = ''; st.cleanup = meta.play(stage, ctx); }
        else if (meta.watch) { stage.innerHTML = ''; st.cleanup = meta.watch(stage, ctx); }
        else stage.innerHTML = '<p class="wait big">모두 게임 중이에요! 응원해 주세요 📣</p>';
      }
      var left = Math.max(0, Math.ceil((game.endAt - t) / 1000));
      leftEl.textContent = left + '초';
      leftEl.classList.toggle('hurry', left <= 3);
      if (t > game.endAt + 300 && !ended) showDone('끝!');
    }
    st.tick = setInterval(step, 100);
    step();
  }

  /* ---------- 버튼 ---------- */
  function invite() {
    var url = inviteUrl();
    var text = '💪 으쌰으쌰! 방 번호 ' + st.code + '\n아래 링크를 누르면 바로 들어와요';
    if (navigator.share) {
      navigator.share({ title: '으쌰으쌰 · 스영툴 팀게임', text: text, url: url }).catch(function () { /* 공유 창을 그냥 닫음 */ });
      return;
    }
    var full = text + '\n' + url;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(full).then(function () { toast('초대 글을 복사했어요. 단톡방에 붙여 넣으세요'); })
        .catch(function () { toast('방 번호 ' + st.code + ' 를 알려 주세요'); });
    } else toast('방 번호 ' + st.code + ' 를 알려 주세요');
  }

  /* 팀 이름 바꾸기 창: 대기실이 새로 그려져도 안 지워지게 #app 밖에 띄운다 */
  function renameTeam(i) {
    var box = document.createElement('dialog');
    var custom = (st.s.names && st.s.names[i]) || '';
    box.className = 'namebox';
    box.innerHTML = '<form method="dialog"><h3>' + team(i).emoji + ' 팀 이름 바꾸기</h3>' +
      '<input maxlength="9" placeholder="' + DEFAULT_NAMES[i] + '" value="' + esc(custom) + '" aria-label="팀 이름">' +
      '<p class="tip">8글자까지 · 뒤에 "팀"은 자동으로 붙어요 · 비우면 원래 이름</p>' +
      '<div class="two"><button type="button" class="btn ghost" data-x>취소</button><button type="submit" class="btn primary">바꾸기</button></div></form>';
    document.body.appendChild(box);
    box.querySelector('[data-x]').addEventListener('click', function () { box.close(); });
    box.querySelector('form').addEventListener('submit', function () { send({ t: 'name', team: i, name: box.querySelector('input').value }); });
    box.addEventListener('close', function () { box.remove(); });
    box.showModal();
    box.querySelector('input').select();
  }

  /* 팀 칸 누르기: 고른 사람이 있으면 그 사람을, 없으면 나를 옮긴다 */
  function tapTeam(i) {
    if (st.moving) { send({ t: 'move', no: st.moving, team: i }); st.moving = 0; return render(); }
    var mine = myself();
    if (!mine || mine.team === i) return;
    send({ t: 'team', team: i });
    toast(team(i).emoji + ' ' + (st.s.names[i] || DEFAULT_NAMES[i]) + '팀으로 옮겼어요');
  }

  app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.dataset.act;
    if (act === 'make') return makeRoom();
    if (act === 'leave') return leave();
    if (act === 'invite') return invite();
    if (act === 'qr') { st.showQr = !st.showQr; return render(); }
    if (act === 'teampick') { st.teamPick = !st.teamPick; return render(); }
    if (act === 'team') { st.teamPick = false; return send({ t: 'team', team: Number(b.dataset.team) }); }
    if (act === 'teams') return send({ t: 'teams', n: st.s.teamCount + Number(b.dataset.n) });
    if (act === 'teamcard') return tapTeam(Number(b.dataset.team));
    if (act === 'rename') return renameTeam(Number(b.dataset.team));
    if (act === 'who') { st.moving = st.moving === Number(b.dataset.no) ? 0 : Number(b.dataset.no); return render(); }
    if (act === 'unmove') { st.moving = 0; return render(); }
    if (act === 'shuffle') return send({ t: 'shuffle' });
    if (act === 'pick') { st.pick = b.dataset.game; return render(); }
    if (act === 'start') { st.moving = 0; if (st.pick) send({ t: 'start', game: st.pick }); st.pick = ''; return; }
    if (act === 'lobby' || act === 'final' || act === 'reset') return send({ t: act });
  });

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible' || !st.code || st.leaving) return;
    keepAwake();
    if (st.ws && st.ws.readyState > 1 && st.opened) { st.tries = 0; connect(st.code); } // 폰을 껐다 켜면 바로 다시 붙기
  });

  /* ---------- 시작 ---------- */
  if (/github\.io$/.test(location.hostname)) { location.replace(NEW_HOME + '/teamgame/' + location.search); return; }
  fetch('/api/tg/me').then(function (r) { return r.json(); }).then(function (me) {
    st.me = me && me.ok ? me : { login: false, name: '' };
  }).catch(function () {
    toast('서버에 연결하지 못했어요. 인터넷을 확인해 주세요');
  }).then(function () {
    var r = params.get('r') || '';
    if (/^\d{4}$/.test(r) && (st.me.login || keep('tg.name'))) connect(r);
    else home(r);
  });
})();
