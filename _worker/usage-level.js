/* 사용량 순서와 표식: 많이 씀 / 보통 / 거의 안 씀 / 안 씀
 * 첫 화면만 연 것은 사용이 아님 (2026-12-16 사용자 "첫화면 접속만 있는거는 사용한게 아닙니다") */
const TOP_SHARE = 0.2;                         // 쓴 사람 가운데 위에서 20% = 많이 씀
const LOW_MAX = { 1: 1, 7: 2, 30: 3 };         // 기간별로 이 횟수 이하 = 거의 안 씀
const MEDALS = 3;

/* members: 승인 회원, people: [{user_id, n(첫 화면 뺀 횟수), home(첫 화면 횟수), days, last}] */
export function rankMembers(members, people, days, isAdmin) {
  const lowMax = LOW_MAX[days] || 2;
  const by = new Map(people.map((p) => [p.user_id, p]));
  const all = members.map((m) => {
    const p = by.get(m.id) || {};
    return { ...m, n: p.n || 0, home: p.home || 0, days: p.days || 0, last: p.last || null, admin: isAdmin(m.id) };
  }).sort((a, b) => b.n - a.n || b.days - a.days || b.home - a.home || a.name.localeCompare(b.name, 'ko'));

  // 관리자(만든 사람)는 시험하느라 많이 열어서 기준·메달에서 뺌
  const used = all.filter((m) => m.n > 0 && !m.admin);
  const cut = used.length ? Math.max(used[Math.ceil(used.length * TOP_SHARE) - 1].n, lowMax + 1) : lowMax + 1;
  const level = (m) => (m.n === 0 ? 'none' : m.n <= lowMax ? 'low' : m.n >= cut ? 'high' : 'mid');
  const medal = (m) => {
    if (m.admin || m.n < cut) return 0;
    const rank = used.filter((x) => x.n > m.n).length + 1;   // 횟수가 같으면 같은 등수
    return rank <= MEDALS ? rank : 0;
  };
  return { cut, lowMax, roster: all.map((m) => ({ ...m, level: level(m), medal: medal(m) })) };
}
