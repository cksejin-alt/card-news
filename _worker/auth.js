/* 비밀번호(4자리) 저장·확인, 로그인 쿠키 만들기·확인 */

const enc = new TextEncoder();
const PBKDF2_ROUNDS = 10000; // 무료 Workers 계산 시간(10ms) 안에서 도는 횟수. 대신 5번 틀리면 잠금으로 막음
export const COOKIE = 'sy_s';
export const SESSION_DAYS = 30;

function b64url(buf) {
  let s = '';
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function randomHex(n) {
  const a = crypto.getRandomValues(new Uint8Array(n));
  return [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function hashPin(pin, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: PBKDF2_ROUNDS }, key, 256);
  return b64url(bits);
}

export async function newPinRecord(pin) {
  const salt = randomHex(16);
  return { salt, hash: await hashPin(pin, salt) };
}

/* 같은 길이 비교 — 글자마다 걸리는 시간이 달라 답을 짐작하지 못하게 */
export function sameText(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function sign(secret, text) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
}

export async function makeSessionCookie(env, id) {
  const exp = Date.now() + SESSION_DAYS * 86400000;
  const body = id + '.' + exp;
  const value = body + '.' + (await sign(env.SESSION_SECRET, body));
  return COOKIE + '=' + value + '; Path=/; Max-Age=' + SESSION_DAYS * 86400 + '; HttpOnly; Secure; SameSite=Lax';
}

export function clearSessionCookie() {
  return COOKIE + '=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax';
}

function readCookie(request, name) {
  const raw = request.headers.get('Cookie') || '';
  for (const part of raw.split(/;\s*/)) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i) === name) return part.slice(i + 1);
  }
  return null;
}

/* 쿠키가 진짜이고 기한이 남았으면 사번을 돌려줌 (아니면 null) */
export async function sessionId(request, env) {
  const v = readCookie(request, COOKIE);
  if (!v || !env.SESSION_SECRET) return null;
  const parts = v.split('.');
  if (parts.length !== 3) return null;
  const [id, exp, sig] = parts;
  if (!/^\d{9}$/.test(id) || !(Number(exp) > Date.now())) return null;
  const good = await sign(env.SESSION_SECRET, id + '.' + exp);
  return sameText(sig, good) ? id : null;
}

export function isAdminId(env, id) {
  return String(env.ADMIN_IDS || '').split(',').map((s) => s.trim()).filter(Boolean).includes(id);
}
