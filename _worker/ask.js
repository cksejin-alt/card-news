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
8. '약관 원문' 자료는 그 상품(예: 통합간편건강보험2511) 약관이므로, 약관을 근거로 답할 때는 "○○ 약관 기준"이라고 상품 이름과 쪽을 함께 밝힙니다. 다른 상품은 다를 수 있다고 덧붙입니다.
7. '약관 원문'·'보험위키'의 약관·분류표 내용이 있으면 그것을 가장 믿을 근거로 씁니다. 자료끼리 다르면 둘 다 적고 다르다고 알립니다. '상태 확인필요' 표시가 있으면 '확인이 필요한 자료'라고 덧붙입니다.
6. 어떤 자료 카드의 규칙은 그 카드가 다루는 상황(병명·수술명·사고)에만 씁니다. 다른 상황의 규칙(예: '상처 봉합'의 수술비 기준)을 질문 속 다른 병·수술에 옮겨 적용해 결론을 내리지 않습니다.
9. "어떤 담보에서 나오나요" 같은 질문에는 자료에 나온 담보를 빠짐없이 짚습니다. 원인 병에 따라 달라지는 담보(예: 뇌출혈·뇌경색 같은 뇌혈관질환이나 심장질환이면 특정순환계질환 통합치료비)는 "○○이 원인이면" 하고 조건을 붙여 적고, 자료에 가입금액별 예시 금액(예: 1억 원 가입 기준)이 있으면 그 금액도 "가입금액 1억 원 기준"처럼 기준을 꼭 붙여 함께 적습니다. 자료에 없는 한도·횟수는 쓰지 않습니다.`;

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
  // 약관 원문 조각: 위키 다음 번호로
  const yg = await pickYakgwan(env.DB, q, YG_PICK);
  const base = cards.length + wiki.length;
  const ygRefs = yg.map((y, i) => ({ n: base + i + 1, doc: y.doc, page: y.page }));
  const ygText = yg.map((y, i) => `[${base + i + 1}] (약관 원문: ${y.doc} 약관 PDF ${y.page}쪽)\n${y.body}`);
  const all = cards.concat(wikiText, ygText);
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
  return json({ ok: true, answer: answer.replace(/^#+\s*/gm, '').replace(/\*\*/g, ''), wiki: wikiRefs, yak: ygRefs, left: DAILY_LIMIT - ((used && used.n) || 0) - 1 });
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

// 질문에 담보 이름이 없어도 그 담보 위키를 함께 보게: 증상·치료 말 → 담보 이름 (사용자: 뇌·심장 중환자실 → 특정순환계 통합치료비)
const EXPAND = [
  [/뇌|심장|심근|협심|부정맥|혈관|혈전|스텐트|중환자실|에크모|ecmo|인공호흡|crrt|투석/, ['순환계', '통합치료비']],
];
const expandWords = (q) => { const t = norm(q), out = []; EXPAND.forEach(([re, ws]) => { if (re.test(t)) ws.forEach((w) => { if (!out.includes(w)) out.push(w); }); }); return out; };

/* ---- 약관 원문 찾기 (D1 yg + yg_fts, 보험위키_도구/yakgwan_to_ai.js 로 올림) ---- */
const YG_PICK = 4;
function qWords(q) {
  const out = [];
  q.replace(/[?!.,·~()\[\]"'“”‘’]/g, ' ').split(/\s+/).filter((w) => w.length >= 2 && !STOP.test(w)).forEach((t) => {
    const w = stem(norm(t));
    if (w.length >= 2 && !out.includes(w)) out.push(w);
  });
  return out;
}
// 낱말마다 앞부분 찾기("수술"* → 수술을·수술비…), "1-5종" 처럼 끊기는 말은 붙은 구절로
export function ftsQuery(q) {
  return qWords(q).map((w) => {
    const parts = w.split(/[^0-9a-z가-힣]+/).filter(Boolean);
    if (!parts.length) return '';
    return parts.length > 1 ? `"${parts.join(' ')}"` : `"${parts[0]}"*`;
  }).filter(Boolean).join(' OR ');
}
const ftsTerm = (w) => {
  const parts = w.split(/[^0-9a-z가-힣]+/).filter(Boolean);
  return !parts.length ? '' : parts.length > 1 ? `"${parts.join(' ')}"` : `"${parts[0]}"*`;
};
const SEL = 'SELECT yg.id, yg.doc, yg.page, yg.body FROM yg_fts JOIN yg ON yg.id = yg_fts.rowid WHERE yg_fts MATCH ?1 ORDER BY bm25(yg_fts) LIMIT ?2';
export async function pickYakgwan(db, q, n) {
  const terms = qWords(q).map(ftsTerm).filter(Boolean);
  if (!terms.length) return [];
  try {
    const all = (m, k) => db.prepare(SEL).bind(m, k).all().then((r) => r.results || []);
    // 1) 질문에서 가장 드문 말(예: 백내장·60일)이 든 쪽을 먼저 — 흔한 '수술'만 많은 쪽에 밀리지 않게
    const df = await Promise.all(terms.map((t) => db.prepare('SELECT COUNT(*) n FROM yg_fts WHERE yg_fts MATCH ?1').bind(t).all()
      .then((r) => ((r.results && r.results[0] && r.results[0].n) || 0)).catch(() => 0)));
    const order = terms.map((t, i) => ({ t, n: df[i] })).filter((x) => x.n > 0).sort((a, b) => a.n - b.n);
    const picked = [];
    // "몇 종"·"1-5종" 처럼 수술 종을 물으면, 그 수술 이름이 든 수술분류표 줄(… 관혈수술 1)을 먼저
    if (/몇\s*종|\d\s*[-~]\s*\d\s*종|\d\s*종/.test(q)) {
      const word = order.find((x) => /\*$/.test(x.t) && !/^"(수술|수술비|질병|상해)"\*$/.test(x.t));
      if (word) {
        const got = await all(`${word.t} AND ("관혈"* OR "절제술"* OR "분류표"* OR "수술개시일"*)`, 2);
        if (got[0]) picked.push(got[0]);
      }
    }
    // 드문 말 두 개(예: "1-5종", "백내장")마다 그 말이 든 가장 맞는 쪽 하나씩
    for (const { t: rare } of order.slice(0, 2)) {
      const rest = order.filter((x) => x.t !== rare).map((x) => x.t);
      let got = await all(rest.length ? `${rare} AND (${rest.join(' OR ')})` : rare, 3);
      if (!got.length && rest.length) got = await all(rare, 3);
      const r = got.find((g) => !picked.some((p) => p.id === g.id));
      if (r) picked.push(r);
    }
    // 2) 나머지는 질문 낱말 전체로
    for (const r of await all(terms.join(' OR '), n)) {
      if (picked.length >= n) break;
      if (!picked.some((p) => p.id === r.id)) picked.push(r);
    }
    return picked.slice(0, n);
  } catch (e) {
    return [];   // 표가 아직 없거나 찾는 말이 이상하면 약관 없이 답함
  }
}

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
  const ex = expandWords(q).filter((w) => !words.includes(w) && rows.some((r) => has(r, w)));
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
  // 한 페이지가 자리를 다 차지하지 않게 페이지당 2개까지
  const per = {}, out = [];
  scored.filter((x) => x.s >= top * 0.35).forEach((x) => { if (out.length < n && (per[x.r.page] = (per[x.r.page] || 0) + 1) <= 3) out.push(x.r); });
  // 증상 말로 불러온 담보(EXPAND)는 점수가 낮아도 한 자리는 꼭 줌
  if (ex.length) {
    // 증상 말로 불러온 담보(EXPAND) 단락은 질문 낱말을 많이 담은 순으로 2개 덧붙임 (보험위키 4개 + 2개)
    const exs = rows.filter((r) => has(r, ex[0]) && !out.includes(r) && !/관련 페이지/.test(r.sec))
      .map((r) => ({ r, s: words.filter((w) => has(r, w)).length * 10 + ex.filter((w) => has(r, w)).length + (/사례|보장 구조|금액/.test(r.sec) ? 15 : 0) }))
      .sort((a, b) => b.s - a.s).slice(0, 2).map((x) => x.r);
    return out.concat(exs);
  }
  return out;
}
