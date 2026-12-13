/* 이달의 전략 — 짧은 고객 링크 만들기·풀기
 *
 * 짧은 링크: https://cksejin-alt.github.io/card-news/s/?{담보}.{컨설턴트}.{고객}.{전화}.{언어}
 *   담보   : 담보마다 2글자 번호(아래 CODES 순서, 36진수) 이어 붙임 — 예) 00 = brainheart, 0004 = 두 개
 *   이름   : 한글 1글자 = 36진수 3글자 (가=000 … 힣=8n7). 한글 외 글자가 섞이면 '~' + base64url
 *   전화   : 숫자 그대로 · 언어: zh|ru|vi (한국어면 생략)
 *   뒤쪽 빈 칸은 생략한다.
 *
 * CODES 는 뒤에만 추가한다. 순서를 바꾸거나 지우면 이미 보낸 링크의 담보가 바뀐다.
 */
(function () {
  'use strict';
  var CODES = [
    'brainheart', 'circ2', 'surgery', 'cancer', 'carehelp', 'care', 'cancerdx', 'hosp', 'thyroid', 'driver', 'winter', 'circ', 'term'
    /* 2027-01 부터는 여기 뒤에 이어서 추가 */
  ];
  var HANGUL_START = 0xAC00;
  var HANGUL_COUNT = 11172;
  var LANGS = ['zh', 'ru', 'vi'];

  function b64urlEncode(str) {
    var b = btoa(unescape(encodeURIComponent(str)));
    return b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(s) {
    try {
      var b = s.replace(/-/g, '+').replace(/_/g, '/');
      while (b.length % 4) b += '=';
      return decodeURIComponent(escape(atob(b)));
    } catch (e) { return ''; }
  }

  function encName(name) {
    name = String(name || '').trim();
    if (!name) return '';
    if (/^[가-힣]+$/.test(name)) {
      return name.split('').map(function (ch) { return ('00' + (ch.charCodeAt(0) - HANGUL_START).toString(36)).slice(-3); }).join('');
    }
    return '~' + b64urlEncode(name);
  }
  function decName(s) {
    s = String(s || '');
    if (!s) return '';
    if (s.charAt(0) === '~') return b64urlDecode(s.slice(1)).slice(0, 24);
    if (!/^[0-9a-z]+$/.test(s) || s.length % 3) return '';
    var out = '';
    for (var i = 0; i < s.length; i += 3) {
      var n = parseInt(s.substr(i, 3), 36);
      if (!(n >= 0 && n < HANGUL_COUNT)) return '';
      out += String.fromCharCode(HANGUL_START + n);
    }
    return out.slice(0, 24);
  }

  /* v = { ids:[담보id], c, to, p, l } → 짧은 토큰 */
  function encode(v) {
    var ids = (v.ids || []).map(function (id) {
      var n = CODES.indexOf(id);
      return n < 0 ? '' : ('0' + n.toString(36)).slice(-2);
    }).join('');
    var p = String(v.p || '').replace(/\D/g, '');
    var parts = [ids, encName(v.c), encName(v.to), p.length >= 9 ? p : '', LANGS.indexOf(v.l) > -1 ? v.l : ''];
    while (parts.length > 1 && !parts[parts.length - 1]) parts.pop();
    return parts.join('.');
  }

  /* 토큰 → { ids, c, to, p, l } */
  function decode(tok) {
    var f = String(tok || '').split('.');
    var ids = [];
    var code = f[0] || '';
    for (var i = 0; i + 1 < code.length; i += 2) {
      var id = CODES[parseInt(code.substr(i, 2), 36)];
      if (id && ids.indexOf(id) < 0) ids.push(id);
    }
    var l = f[4] || '';
    return { ids: ids, c: decName(f[1]), to: decName(f[2]), p: String(f[3] || '').replace(/\D/g, '').slice(0, 11), l: LANGS.indexOf(l) > -1 ? l : '' };
  }

  window.SY_SHORT = { CODES: CODES, encode: encode, decode: decode };
})();
