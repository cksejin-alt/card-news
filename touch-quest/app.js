/* 시작·화면 이동·로그인 */
(function () {
  var $ = UI.$;
  var me = null;
  var VIEWS = ['auth', 'quest', 'deals', 'admin', 'me'];
  var ADMIN_ROLES = ['admin', 'head', 'super'];
  var LOADERS = { quest: function () { return Quest.load(); }, deals: function () { return Deals.load(); },
    admin: function () { return Admin.load(); },
    me: function () { renderMe(); return API.call('state').then(function (s) { setMe(s.me); renderMe(); }); } };

  function show(name) {
    VIEWS.forEach(function (v) { $('#v-' + v).hidden = v !== name; });
    $('#tabs').hidden = name === 'auth';
    UI.$all('#tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-go') === name); });
    window.scrollTo(0, 0);
    var loader = LOADERS[name];
    if (loader) Promise.resolve(loader()).catch(function (e) { UI.toast(e.message); });
  }

  function setMe(m) {
    me = m;
    $('#topName').textContent = m.name;
    $('#topHq').textContent = ' · ' + m.hq;
    $('#adminTab').hidden = ADMIN_ROLES.indexOf(m.role) < 0;
  }

  function renderMe() {
    if (!me) return;
    var roleName = { member: '설계사', admin: '관리자', head: '본부장', super: '최고관리자' }[me.role];
    $('#meCard').innerHTML = '<div id="meBadge"></div><div><b>' + UI.esc(me.name) + '</b>' +
      '<div class="muted small">' + UI.esc(me.hq) + ' · ' + roleName + '</div><div class="muted small">코드번호 ' + UI.esc(me.code) + '</div></div>';
    $('#meBadge').replaceChildren(Badge.make(me.level, { size: 'mini', px: 56 }));
  }

  function enter(m) {
    setMe(m);
    Quest.resetLevel();
    show('quest');
  }

  function toAuth() {
    me = null;
    show('auth');
  }

  function initAuth() {
    var sel = $('#f-signup [name=hq]');
    TQ.HQ_LIST.forEach(function (h) { var o = document.createElement('option'); o.textContent = h; o.value = h; sel.append(o); });
    UI.$all('[data-auth]').forEach(function (b) {
      b.addEventListener('click', function () {
        var mode = b.getAttribute('data-auth');
        UI.$all('[data-auth]').forEach(function (x) { x.classList.toggle('on', x === b); });
        $('#f-login').hidden = mode !== 'login';
        $('#f-signup').hidden = mode !== 'signup';
      });
    });
    UI.bindForm($('#f-login'), function (f) {
      if (!f.code) throw new Error('코드번호를 적어주세요.');
      var bad = TQ.validatePin(f.pin);
      if (bad) throw new Error(bad);
      return API.call('login', { code: f.code, pin: f.pin }).then(function (r) { enter(r.me); });
    });
    UI.bindForm($('#f-signup'), function (f) {
      var bad = TQ.validateSignup(f);
      if (bad) throw new Error(bad);
      if (f.pin !== f.pin2) throw new Error('비밀번호 확인이 달라요.');
      return API.call('signup', { hq: f.hq, name: f.name, code: f.code, pin: f.pin }).then(function (r) {
        UI.toast(r.me.name + '님 환영해요! 첫 퀘스트를 시작해 볼까요?');
        enter(r.me);
      });
    });
    $('#authBadge').replaceChildren(Badge.make(50, { size: 'lite', px: 110 }));
  }

  function initMe() {
    UI.bindForm($('#f-pin'), function (f) {
      var bad = TQ.validatePin(f.newPin);
      if (bad) throw new Error(bad);
      return API.call('changePin', f).then(function () { $('#f-pin').reset(); UI.toast('비밀번호를 바꿨어요'); });
    });
    $('#logoutBtn').addEventListener('click', function () {
      API.call('logout').catch(function () { /* 이미 끊긴 세션이어도 화면은 로그아웃 */ });
      API.setToken('');
      toAuth();
    });
    $('#practiceReset').addEventListener('click', function () {
      if (!window.confirm('연습 기록을 모두 지울까요? 되돌릴 수 없어요.')) return;
      MockServer.reset(); MockServer.seedDemo(); API.setToken(''); toAuth();
    });
  }

  function start() {
    if (API.isPractice()) {
      MockServer.seedDemo();
      $('#practice').hidden = false;
      $('#practiceReset').hidden = false;
    }
    API.onLoggedOut(toAuth);
    initAuth(); initMe(); Quest.init(); Deals.init(); Admin.init();
    UI.$all('#tabs button').forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-go')); }); });
    if (!API.getToken()) { toAuth(); return; }
    API.call('state').then(function (s) { enter(s.me); }).catch(function () { toAuth(); });
  }

  // 퀘스트 화면에서 레벨이 바뀌면 상단/내 정보도 맞춘다
  var origLoad = Quest.load;
  Quest.load = function () { return origLoad().then(function (s) { if (s && s.me) setMe(s.me); return s; }); };

  start();
})();
