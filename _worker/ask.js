/* 보상 지식 'AI에게 질문하기' (Cloudflare Workers AI, 무료 한도)
 * - 화면(bosang/ask.js)이 질문과 가까운 보상 카드 몇 장을 골라 함께 보냄
 * - AI는 그 카드 내용 안에서만 답함. 카드에 없는 숫자·종 분류·기간은 지어내지 않고 "자료에 없음"이라고 말함
 * - 로그인한 설계사만, 한 사람 하루 DAILY_LIMIT 번까지 (asks 표에 기록) */
// gpt-oss-120b: 2026-12-15 시험에서 예시 4문항 모두 맞게 답함(모르는 건 '자료에 없음').
// llama-3.3-70b 는 다른 카드 규칙을 끌어와 틀린 답을 해서 뺌(틀린 답보다 '못 답함'이 나음). gemma 는 이 계정에서 막힘.
const MODELS = ['@cf/openai/gpt-oss-120b'];
const DAILY_LIMIT = 40;
const MAX_Q = 300;
const MAX_CARD = 1400;
const MAX_CARDS = 8;

const SYSTEM = `당신은 메리츠화재 설계사를 돕는 '보상 지식' 도우미입니다.
규칙:
1. 반드시 아래 [자료] 안에 적힌 내용만 근거로 답합니다. 자료에 없는 숫자·수술 종 분류(1종~5종)·기간·금액·약관 조항은 절대 지어내지 않습니다.
2. 질문의 일부라도 자료에 없으면, 그 부분은 "스영툴 자료에는 없어요. 해당 상품 약관(수술분류표)이나 보상팀 확인이 필요해요."라고 분명히 말합니다.
3. 답 형식: 첫 줄에 결론을 한두 문장으로. 그다음 '근거' 줄에 사용한 자료 번호를 [1] [3]처럼 적고, 필요하면 '주의'를 한두 줄 덧붙입니다.
4. 쉬운 한국어 존댓말로, 전체 8줄 이내로 짧게 씁니다. 마크다운 표나 머리글(#)은 쓰지 않습니다.
5. 지급 여부는 보험사 심사로 최종 결정된다는 점을 잊지 않습니다.
7. '보험위키' 자료 중 약관 원문·분류표 내용이 있으면 그것을 가장 믿을 근거로 씁니다. 자료끼리 다르면 둘 다 적고 다르다고 알립니다. '상태 확인필요' 표시가 있으면 '확인이 필요한 자료'라고 덧붙입니다.
6. 어떤 자료 카드의 규칙은 그 카드가 다루는 상황(병명·수술명·사고)에만 씁니다. 다른 상황의 규칙(예: '상처 봉합'의 수술비 기준)을 질문 속 다른 병·수술에 옮겨 적용해 결론을 내리지 않습니다.`;

const KST = 9 * 3600000;
const todayStart = () => Math.floor((Date.now() + KST) / 86400000) * 86400000 - KST;
const clean = (s, max) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, max);

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}

async function runModel(env, messages) {
  let lastErr = null;
  for (const model of MODELS) {
    try {
      // 생각하는 몫까지 포함해 넉넉히 (gpt-oss 는 답 전에 생각 글자를 씀)
      const r = await env.AI.run(model, { messages, max_tokens: 2000, temperature: 0.1 });
      const c = r && r.choices && r.choices[0] && r.choices[0].message;
      const text = String((r && (r.response || (r.result && r.result.response))) || (c && c.content) || '').trim();
      if (text) return text;
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('empty');
}

export async function handleAsk(request, env, userId) {
  if (!env.AI) return json({ ok: false, error: 'AI 연결이 아직 준비되지 않았어요.' }, 503);
  let b;
  try { b = await request.json(); } catch (e) { b = null; }
  const q = clean(b && b.q, MAX_Q);
  if (q.length < 4) return json({ ok: false, error: '질문을 조금 더 자세히 적어 주세요.' }, 400);
  const cards = (Array.isArray(b && b.cards) ? b.cards : []).slice(0, MAX_CARDS)
    .map((c, i) => `[${i + 1}] ${clean(c && c.t, MAX_CARD)}`).filter((s) => s.length > 5);

  // 하루 사용 한도
  const used = await env.DB.prepare('SELECT COUNT(*) n FROM asks WHERE user_id = ? AND ts >= ?').bind(userId, todayStart()).first();
  if (used && used.n >= DAILY_LIMIT) return json({ ok: false, error: `오늘 질문 ${DAILY_LIMIT}번을 다 쓰셨어요. 내일 다시 물어봐 주세요.` }, 429);

  // 보험위키(약관 원문·분류표 등) 단락도 함께: 카드 다음 번호로
  const wiki = pickWiki(q, await wikiRows(env), WIKI_PICK);
  const wikiRefs = wiki.map((w, i) => ({ n: cards.length + i + 1, page: w.page, sec: w.sec }));
  const wikiText = wiki.map((w, i) => `[${cards.length + i + 1}] (보험위키: ${w.page} › ${w.sec}${w.state && w.state !== '정상' ? ' · 상태 ' + w.state : ''})\n${w.body}`);
  const all = cards.concat(wikiText);
  const ref = all.length ? all.join('\n\n') : '(관련 자료를 찾지 못했어요)';
  const messages = [
    { role: 'system', content: SYSTEM },
    { role: 'user', content: `[자료]\n${ref}\n\n[질문]\n${q}` },
  ];
  let answer = '', ok = 1;
  try {
    answer = await runModel(env, messages);
  } catch (e) {
    ok = 0;
  }
  await env.DB.prepare('INSERT INTO asks (ts, user_id, q, ok) VALUES (?, ?, ?, ?)').bind(Date.now(), userId, q, ok).run().catch(() => {});
  if (!ok) return json({ ok: false, error: 'AI가 지금 답하지 못했어요. 잠시 뒤 다시 눌러 주세요.' }, 502);
  return json({ ok: true, answer: answer.replace(/^#+\s*/gm, '').replace(/\*\*/g, ''), wiki: wikiRefs, left: DAILY_LIMIT - ((used && used.n) || 0) - 1 });
}

/* ---- 보험위키 단락 고르기 (D1 wiki_chunks, 보험위키_도구/wiki_to_ai.js 로 올림 — 공개 저장소엔 없음) ---- */
const WIKI_PICK = 4;
const WIKI_TTL = 10 * 60000;
let WIKI = null, WIKI_AT = 0;
const norm = (s) => String(s == null ? '' : s).toLowerCase().replace(/\s+/g, '');
// 묻는 말 끝·흔한 말은 빼고 찾음 (화면 bosang/ask.js 와 같은 목록)
const STOP = /^(나오|나와|되나|돼요|받나|받을|하나|인가|몇|하면|했는데|이내|어떻|어떤|있나|건가|그럼|혹시|고객|보험금|보험|경우|다|두번다)/;

// 조사·끝말 떼기: "수술을"→"수술", "수술비에서"→"수술비", "종인가요"→"종" (화면 bosang/ask.js 와 같음)
const TAIL = /(에서는|에서|으로는|으로|에게|까지|부터|인가요|인가|이나|하고|하면|했는데|을|를|이|가|은|는|에|로|의|도|만|요)$/;
const stem = (w) => { const s = w.replace(TAIL, ''); return s.length >= 2 ? s : w.length >= 2 && !TAIL.test(w) ? w : s; };

async function wikiRows(env) {
  if (WIKI && Date.now() - WIKI_AT < WIKI_TTL) return WIKI;
  try {
    const { results } = await env.DB.prepare('SELECT page, sec, body, state FROM wiki_chunks').all();
    WIKI = (results || []).map((r) => ({ ...r, head: norm(r.page + ' ' + r.sec), text: norm(r.body) }));
  } catch (e) {
    WIKI = [];   // 표가 아직 없으면 카드만으로 답함
  }
  WIKI_AT = Date.now();
  return WIKI;
}

export function pickWiki(q, rows, n) {
  if (!rows.length) return [];
  const has = (r, w) => r.head.indexOf(w) !== -1 || r.text.indexOf(w) !== -1;
  const words = [];
  q.replace(/[?!.,·~()\[\]"'“”‘’]/g, ' ').split(/\s+/).filter((w) => w.length >= 2 && !STOP.test(w)).forEach((t) => {
    const w0 = stem(norm(t));
    if (w0.length < 2) return;
    for (let len = w0.length; len >= 2; len--) {   // "수술하면" → "수술"
      const w = w0.slice(0, len);
      if (rows.some((r) => has(r, w))) { if (!words.includes(w)) words.push(w); break; }
    }
  });
  if (!words.length) return [];
  const idf = {};
  words.forEach((w) => { idf[w] = Math.log(1 + rows.length / (rows.filter((r) => has(r, w)).length || 1)); });
  // 질문의 낱말을 여러 개 함께 담은 단락을 크게 올림 ("1-5종"+"백내장" 이 같이 있는 분류표 단락)
  const scored = rows.map((r) => {
    const hit = words.filter((w) => has(r, w));
    const base = hit.reduce((a, w) => a + ((r.head.indexOf(w) !== -1 ? 4 : 0) + Math.min(3, r.text.split(w).length - 1)) * idf[w], 0);
    return { r, s: base * hit.length * hit.length };
  }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
  const top = scored.length ? scored[0].s : 0;
  // 맨 위와 너무 차이 나는 단락은 빼서 엉뚱한 자료가 섞이지 않게
  return scored.filter((x) => x.s >= top * 0.35).slice(0, n).map((x) => x.r);
}
