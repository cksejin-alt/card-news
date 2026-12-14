/* 돈되는 정보: 마감일(data-deadline)이 지난 자료는 카톡 미리보기를 '마감'으로 바꿔 보냄
 * - 제목 앞에 [마감] (언어별), 그림은 같은 이름의 -closed.png (마감 띠 두른 그림)
 * - 마감일 당일까지는 그대로, 다음 날(한국 시간 0시)부터 바뀜 */
const MARK = { ko: '[마감] ', zh: '[已截止] ', ru: '[Завершено] ', vi: '[Đã kết thúc] ' };

function kstToday() {
  return new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
}

export async function markClosed(res, env, origin) {
  const type = res.headers.get('Content-Type') || '';
  if (res.status !== 200 || !/text\/html/.test(type)) return res;
  const text = await res.text();
  const keep = () => new Response(text, res);
  const m = text.match(/data-deadline="(\d{4}-\d{2}-\d{2})"/);
  if (!m || m[1] >= kstToday()) return keep();
  const langM = text.match(/<html[^>]*\blang="(zh|ru|vi)/i);
  const mark = MARK[langM ? langM[1].toLowerCase() : 'ko'];
  let out = text.replace(/(<meta property="og:title" content=")(?!\[)/, '$1' + mark)
    .replace(/(<meta name="twitter:title" content=")(?!\[)/, '$1' + mark);
  const img = text.match(/<meta property="og:image" content="([^"?]+)\.png(\?[^"]*)?"/);
  if (img) {
    const closed = img[1] + '-closed.png';
    let ok = false;
    try {
      const u = new URL(closed, origin);
      if (u.origin === origin) ok = (await env.ASSETS.fetch(new Request(u.toString(), { method: 'HEAD' }))).status === 200;
    } catch (e) { ok = false; }
    if (ok) out = out.split(img[0]).join(`<meta property="og:image" content="${closed}"`)
      .replace(/(<meta name="twitter:image" content=")[^"]+\.png(\?[^"]*)?"/, `$1${closed}"`);
  }
  const headers = new Headers(res.headers);
  headers.delete('Content-Length');
  headers.delete('ETag');
  return new Response(out, { status: res.status, statusText: res.statusText, headers });
}
