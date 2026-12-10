/* 서버 부르기. API.call('touch', {type:'우체통'}) → data (실패하면 Error(한국어 메시지)) */
var API = (function () {
  var TOKEN_KEY = 'tq_token';
  var RELOGIN_MSG = '다시 로그인해 주세요.';
  var onLoggedOut = function () {};

  function getToken() { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }
  function setToken(t) { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch (e) { /* 저장 못 해도 이번 접속은 계속 */ } }
  function isPractice() { return !CONFIG.API_URL; }

  function send(body) {
    if (isPractice()) return MockServer.call(body);
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, CONFIG.REQUEST_TIMEOUT_MS);
    return fetch(CONFIG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body),
      signal: ctrl.signal
    }).then(function (r) {
      if (!r.ok) throw new Error('서버에 연결하지 못했어요. 잠시 후 다시 해주세요.');
      return r.json();
    }).catch(function (e) {
      if (e.name === 'AbortError') throw new Error('응답이 늦어요. 인터넷 연결을 확인해 주세요.');
      if (e.message && /[가-힣]/.test(e.message)) throw e;
      throw new Error('인터넷 연결을 확인해 주세요.');
    }).finally(function () { clearTimeout(timer); });
  }

  function call(action, payload) {
    var body = Object.assign({}, payload || {}, { action: action, token: getToken() });
    return send(body).then(function (res) {
      if (!res || typeof res.ok !== 'boolean') throw new Error('잠시 후 다시 해주세요.');
      if (!res.ok) {
        if (res.error === RELOGIN_MSG) { setToken(''); onLoggedOut(); }
        throw new Error(res.error || '잠시 후 다시 해주세요.');
      }
      if (res.data && res.data.token) setToken(res.data.token);
      return res.data;
    });
  }

  return {
    call: call, getToken: getToken, setToken: setToken, isPractice: isPractice,
    onLoggedOut: function (fn) { onLoggedOut = fn; }
  };
})();
