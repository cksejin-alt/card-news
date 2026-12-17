/* 스영툴 문지기 (Cloudflare Worker)
 * - 설계사용 화면(rules.js)은 로그인·승인된 사람만, 고객용 화면은 그대로 열어 줌
 * - 파일은 깃허브 저장소 그대로(ASSETS), 외부 도구(plan-tool 등)는 깃허브 주소에서 받아 옴
 * - 화면 안의 옛 주소(cksejin-alt.github.io/card-news/)를 새 주소로 바꿔서 보냄 */
import { isLocked, PROXIED, LOGIN_OG, toolName } from './rules.js';
import { handleApi, activeUser } from './api.js';
import { loginPage, signupPage, adminPage } from './pages.js';
import { usagePage } from './usage-page.js';
import { markClosed } from './closed.js';
import { isAdminId, sessionId } from './auth.js';
import { handleTeamGame, TeamRoom } from './teamgame.js';

export { TeamRoom }; // 아침 한판(팀게임) 방 — wrangler.jsonc 의 durable_objects 가 이 이름을 찾음

const OLD = 'https://cksejin-alt.github.io/';
const TEXT_TYPES = /text\/html|javascript|text\/css|json|manifest|xml|svg/;

function html(body, status = 200) {
  return new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

function wantsPage(request, path) {
  return request.method === 'GET' && (path.endsWith('/') || path.endsWith('.html') || !/\.[a-z0-9]+$/i.test(path));
}

/* 옛 깃허브 주소 → 새 주소 (카드뉴스 저장소는 맨 앞, 외부 도구는 /plan-tool/ 처럼) */
/* keep: 바꾸지 말고 그대로 둘 옛 주소. 보장 제안서(plan-tool)는 고객 링크·짧은 링크 중계(relay.html)를
 * 일부러 공개 깃허브 주소로 쓰므로, 그 화면에서는 OLD + 'plan-tool/' 을 건드리지 않는다
 * (바꾸면 짧은 링크 저장이 막혀 #c= 긴 링크가 나옴 — 2026-12-15)
 * 동료 초대장(recruit)의 제안서 체험 링크도 같은 이유로 그대로 둔다 (새 주소에서는 로그인·저장소 접근이 막혀 안 열림) */
async function rewrite(res, origin, keep) {
  const type = res.headers.get('Content-Type') || '';
  if (!TEXT_TYPES.test(type)) return res;
  let text = await res.text();
  if (text.indexOf('card-news') === -1 && text.indexOf(OLD) === -1) return new Response(text, res);
  const HOLD = '\u0000KEEP\u0000';
  if (keep) text = text.split(keep).join(HOLD);
  text = text.split(OLD + 'card-news/').join(origin + '/')
    .split(OLD + 'card-news').join(origin)
    .split(OLD).join(origin + '/')
    .split("'/card-news/").join("'/")
    .split('"/card-news/').join('"/');
  if (keep) text = text.split(HOLD).join(keep);
  const headers = new Headers(res.headers);
  headers.delete('Content-Length');
  headers.delete('ETag');
  return new Response(text, { status: res.status, statusText: res.statusText, headers });
}

async function proxied(request, path) {
  for (const prefix in PROXIED) {
    if (path === prefix.slice(0, -1)) return Response.redirect(new URL(prefix, request.url), 301);
    if (path.startsWith(prefix)) {
      const url = new URL(request.url);
      const target = PROXIED[prefix] + path.slice(prefix.length) + url.search;
      const r = await fetch(target, { headers: { 'User-Agent': request.headers.get('User-Agent') || '' }, redirect: 'manual' });
      const headers = new Headers(r.headers);
      const loc = headers.get('Location');
      if (loc && loc.startsWith(OLD)) headers.set('Location', url.origin + '/' + loc.slice(OLD.length));
      return new Response(r.body, { status: r.status, headers });
    }
  }
  return null;
}

/* 이달의 전략 고객 링크: 카톡 미리보기(og)를 담보·언어에 맞는 그림·제목으로 바꿈
 * 짧은 링크 /s/?{담보2글자}.{…}.{언어} 또는 /strategy/?s=id,…&l=언어 — 첫 번째 담보 기준
 * 그림·제목 표는 strategy/assets/og/og.json (strategy/tools/og_build.js 가 만듦) */
const STRAT_LANGS = ['zh', 'ru', 'vi'];
async function strategyOg(request, env, url, path, res) {
  const isShort = path === '/s/' || path === '/s/index.html';
  const isPage = path === '/strategy/' || path === '/strategy/index.html';
  if ((!isShort && !isPage) || res.status !== 200) return res;
  let id = '';
  let lang = '';
  try {
    const metaRes = await env.ASSETS.fetch(new Request(url.origin + '/strategy/assets/og/og.json'));
    if (!metaRes.ok) return res;
    const meta = await metaRes.json();
    if (isShort) {
      const tok = decodeURIComponent(url.search.replace(/^\?/, ''));
      id = meta.codes[parseInt(tok.slice(0, 2), 36)] || '';
      lang = tok.split('.')[4] || '';
    } else {
      id = (url.searchParams.get('s') || '').split(',')[0];
      lang = url.searchParams.get('l') || '';
    }
    const item = meta.items[id];
    if (!item) return res;
    const m = item[STRAT_LANGS.includes(lang) ? lang : 'ko'] || item.ko;
    if (!m) return res;
    const img = url.origin + '/strategy/assets/og/' + m.img + '?v=' + meta.v;
    const set = (v) => ({ element(el) { el.setAttribute('content', v); } });
    return new HTMLRewriter()
      .on('meta[property="og:title"]', set(m.t))
      .on('meta[property="og:description"]', set(m.d))
      .on('meta[property="og:image"]', set(img))
      .on('meta[property="og:url"]', set(url.href))
      .on('meta[name="description"]', set(m.d))
      .transform(res);
  } catch (e) {
    return res; /* 미리보기를 못 바꿔도 화면은 그대로 */
  }
}

/* 로그인 화면: 가려던 도구가 LOGIN_OG 에 있으면 카톡 미리보기를 그 도구의 그림·제목으로 */
const PREVIEW_BOTS = /kakaotalk-scrap|facebookexternalhit|twitterbot|slackbot|discordbot|telegrambot|linkedinbot|whatsapp|yeti|daumoa|skypeuripreview/i;
function loginResponse(url, next) {
  const res = html(loginPage(next));
  const target = (next || '').split('?')[0].toLowerCase();
  const key = Object.keys(LOGIN_OG).find((d) => target === d.slice(0, -1) || target.startsWith(d));
  if (!key) return res;
  const m = LOGIN_OG[key];
  const set = (v) => ({ element(el) { el.setAttribute('content', v); } });
  return new HTMLRewriter()
    .on('meta[property="og:title"]', set(m.t))
    .on('meta[property="og:description"]', set(m.d))
    .on('meta[property="og:image"]', set(url.origin + m.img))
    .on('meta[name="description"]', set(m.d))
    .on('head', { element(el) { el.append('<meta property="og:url" content="' + url.origin + key + '">', { html: true }); } })
    .transform(res);
}

/* 로그인한 설계사가 도구 화면을 열면 사용 기록 한 줄 (응답은 기다리지 않음) */
function logVisit(request, env, ctx, path, knownUser) {
  const tool = toolName(path);
  if (!tool) return;
  ctx.waitUntil((async () => {
    const id = knownUser || (await sessionId(request, env));
    if (!id) return;
    await env.DB.prepare('INSERT INTO visits (ts, user_id, tool, path) VALUES (?, ?, ?, ?)')
      .bind(Date.now(), id, tool, path.slice(0, 200)).run();
  })().catch(() => {}));
}

/* 동료 초대장 짧은 주소: /j/<유형글자><번호>[.<이름 b64url>][~<설명회 b64url>]
   유형글자 m=주부 n=제2의커리어 a=모두 z/r/v=외국인(중·러·베). 저장 없이 원래 주소로 풀어서 이동. */
const INVITE_TYPES = { m: ['mom'], n: ['njob'], a: ['all'], z: ['foreign', 'zh'], r: ['foreign', 'ru'], v: ['foreign', 'vi'] };
function b64uText(s) {
  try {
    const b = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
    return new TextDecoder().decode(Uint8Array.from(b, (c) => c.charCodeAt(0))).slice(0, 40);
  } catch (e) { return ''; }
}
function inviteUrl(code) {
  const m = /^([mnazrv])(\d{0,11})(?:\.([A-Za-z0-9_-]{1,80}))?(?:~([A-Za-z0-9_-]{1,120}))?$/.exec(code || '');
  const q = new URLSearchParams();
  if (!m) { q.set('t', 'all'); return '/recruit/?' + q; }
  const [t, l] = INVITE_TYPES[m[1]];
  q.set('t', t); if (l) q.set('l', l);
  const n = m[3] ? b64uText(m[3]) : '', e = m[4] ? b64uText(m[4]) : '';
  if (n) q.set('n', n); if (m[2]) q.set('p', m[2]); if (e) q.set('e', e);
  return '/recruit/?' + q;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    let path;
    try { path = decodeURIComponent(url.pathname); } catch (e) { path = url.pathname; }

    if (path.startsWith('/j/')) return Response.redirect(url.origin + inviteUrl(url.pathname.slice(3)), 302);

    // 옛 주소 모양(/card-news/...)으로 들어오면 앞부분만 떼고 이동
    if (path === '/card-news' || path.startsWith('/card-news/')) {
      return Response.redirect(url.origin + url.pathname.replace(/^\/card-news/, '') + url.search + url.hash, 301);
    }
    if (path.startsWith('/api/tg/')) return handleTeamGame(request, env, path);
    if (path.startsWith('/api/')) return handleApi(request, env, path);
    if (path === '/login') return loginResponse(url, url.searchParams.get('next'));
    if (path === '/signup') return html(signupPage());
    if (path === '/admin' || path === '/admin/usage') {
      const id = await sessionId(request, env);
      if (!id) return Response.redirect(url.origin + '/login?next=' + path, 302);
      if (!isAdminId(env, id)) return html('<p style="font:16px sans-serif;padding:24px">관리자만 들어올 수 있어요. <a href="/">스영툴로</a></p>', 403);
      return html(path === '/admin' ? adminPage() : usagePage());
    }

    const locked = isLocked(path);
    let user = null;
    if (locked) {
      const page = wantsPage(request, path);
      user = await activeUser(request, env, page);
      if (!user) {
        const next = url.pathname + url.search;
        // 카톡 등 미리보기 봇에게는 이동 대신 로그인 화면을 바로 줌 (도구 그림·제목이 미리보기에 보이게)
        if (page && PREVIEW_BOTS.test(request.headers.get('User-Agent') || '')) return loginResponse(url, next);
        if (page) return Response.redirect(url.origin + '/login?next=' + encodeURIComponent(next), 302);
        return new Response('로그인이 필요해요', { status: 401 });
      }
    }

    const ext = await proxied(request, path);
    const res = ext || (await env.ASSETS.fetch(request));
    let out = await rewrite(res, url.origin, /^\/(plan-tool|recruit)\//.test(path) ? OLD + 'plan-tool/' : '');
    // 돈되는 정보 자료: 마감일이 지나면 카톡 미리보기를 '마감'으로 (closed.js)
    if (path.startsWith('/money-weekly/') && wantsPage(request, path)) out = await markClosed(out, env, url.origin);
    if (!locked) out = await strategyOg(request, env, url, path, out);
    if (wantsPage(request, path) && out.status === 200) logVisit(request, env, ctx, path, user);
    if (!locked) return out;
    const h = new Headers(out.headers);
    h.set('Cache-Control', 'private, no-store');
    h.set('X-Robots-Tag', 'noindex');
    out = new Response(out.body, { status: out.status, headers: h });
    // 스영툴 첫 화면 맨 아래에 로그아웃(관리자는 회원 관리) 링크
    if (path === '/' || path === '/index.html') {
      const admin = isAdminId(env, user) ? '<a href="/admin" style="color:#e11d38;font-weight:700">회원 관리</a> · <a href="/admin/usage" style="color:#e11d38;font-weight:700">사용 현황</a> · ' : '';
      out = new HTMLRewriter().on('body', {
        element(el) {
          el.append('<div style="text-align:center;font:13px Pretendard,sans-serif;color:#a1a1aa;padding:4px 0 24px">' +
            admin + '<a href="/api/logout" style="color:#a1a1aa">로그아웃</a></div>', { html: true });
        },
      }).transform(out);
    }
    return out;
  },
};
