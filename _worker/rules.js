/* 어떤 주소가 로그인 필요(설계사용)이고 어떤 주소가 열려 있는지(고객용) 정하는 곳.
 * 새 설계사 도구를 올리면 LOCKED_DIRS 또는 LOCKED_FILES 에 한 줄 추가한다.
 * 여기 없는 주소는 모두 고객용(로그인 없이 열림). */

// 폴더 통째로 잠금 (안의 그림·자료 파일까지)
export const LOCKED_DIRS = [
  '/income-calc/',      // 4 수수료 계산기
  '/library/',          // 12 비밀서재
  '/bosang/',           // 13 보험금 나와요?
  '/lounge/',           // 이관고객 라운지
  '/touch-quest/',      // 터치 퀘스트
  '/product-finder/',   // 상품 찾기
  '/promo2701-2125b8/', // 승격 예상
  '/plan-tool/',        // 1 보장 제안서 (외부 저장소를 이 주소로 연결)
  '/meetpoint-cheonan/',// 5 미팅 장소
  '/chachacha/',        // 8 모임 코스
];

// 파일 하나만 잠금 (같은 폴더의 고객용 화면은 열어 둠)
export const LOCKED_FILES = [
  '/', '/index.html',               // 스영툴 첫 화면
  '/stats.html',                    // 사용 통계
  '/care-proposal/make.html',       // 3 간병인 제안서 만들기
  '/driver-proposal/make.html',     // 6 운전자 제안서 만들기
  '/surgery-proposal/make.html',    // 7 수술비 제안서 만들기
  '/strategy/make.html',            // 9 이달의 전략 만들기
  '/money-weekly/send.html',        // 2 돈되는 정보 보내기
  '/recruit/make.html',             // 16 동료 초대장 만들기 (recruit/ 고객용은 열림)
  '/message-studio/', '/message-studio/index.html', // 11 우체통 만들기 (view.html 은 고객용)
];

// 잠긴 폴더 안이라도 열어 두는 파일 (카톡 미리보기 그림 — 내부 자료 아님)
export const PUBLIC_FILES = ['/library/og.jpg', '/library/og.png', '/promo2701-2125b8/og.png', '/bosang/og.png'];

// 로그인 전 카톡 미리보기: 이 폴더로 가려던 링크는 로그인 화면 대신 그 도구의 그림·제목으로
export const LOGIN_OG = {
  '/library/': {
    t: '1등만 보는 비밀서재 🗝️',
    d: '열쇠를 받은 분만 문을 열 수 있어요. 1등 설계사들이 아침마다 몰래 꺼내 보는 담보별 비법서·요약본 책장',
    img: '/library/og.jpg',
  },
  '/promo2701-2125b8/': {
    t: '지점장, 이번엔 내 차례 · 천안프랜차이즈 승격 예상',
    d: '지점장 도전과정 8명, 지점장까지 남은 유실적·수정P를 한눈에 확인하세요',
    img: '/promo2701-2125b8/og.png',
  },
  '/bosang/': {
    t: '이거 보험금 나와요? · 스영툴',
    d: '상황만 검색하면 답·표·고객 문구까지 바로 (컨설턴트 전용)',
    img: '/bosang/og.png?v=1',
  },
};

// 외부 저장소: 새 주소의 이 경로 → 원래 깃허브 주소에서 받아 옴
export const PROXIED = {
  '/plan-tool/': 'https://cksejin-alt.github.io/plan-tool/',
  '/meetpoint-cheonan/': 'https://cksejin-alt.github.io/meetpoint-cheonan/',
  '/chachacha/': 'https://cksejin-alt.github.io/chachacha/',
};

function lockedExact(path) {
  if (LOCKED_FILES.includes(path)) return true;
  return LOCKED_DIRS.some((d) => path === d.slice(0, -1) || path.startsWith(d));
}

/* 같은 화면을 가리키는 다른 모양(/make, /make/, /index, 대문자, //) 도 모두 잠금 */
export function isLocked(rawPath) {
  const path = rawPath.replace(/\/{2,}/g, '/').toLowerCase();
  if (PUBLIC_FILES.includes(path)) return false;
  const base = path.replace(/\/index(\.html)?$/, '/');
  const variants = [path, base];
  if (!/\.[a-z0-9]+$/.test(path) && !path.endsWith('/')) variants.push(path + '.html', path + '/');
  if (path.endsWith('/') && path.length > 1) variants.push(path.slice(0, -1) + '.html');
  return variants.some(lockedExact);
}

/* 사용 현황에 보일 도구 이름 (앞에서부터 먼저 맞는 것) */
const TOOL_NAMES = [
  ['/plan-tool/', '보장 제안서'], ['/money-weekly/send', '돈되는 정보 보내기'], ['/money-weekly/', '돈되는 정보'],
  ['/care-proposal/make', '간병인 제안서'], ['/income-calc/', '수수료 계산기'], ['/meetpoint-cheonan/', '미팅 장소'],
  ['/driver-proposal/make', '운전자 제안서'], ['/surgery-proposal/make', '수술비 제안서'], ['/chachacha/', '모임 코스'],
  ['/strategy/make', '이달의 전략'], ['/unse/', '오늘의 운세'], ['/message-studio/', '마음 배달 우체통'],
  ['/library/', '비밀서재'], ['/bosang/', '보험금 나와요?'], ['/guinness/', '기네스 실적'], ['/stats', '사용 통계'],
  ['/lounge/', '이관고객 라운지'], ['/touch-quest/', '터치 퀘스트'], ['/product-finder/', '상품 찾기'],
  ['/promo2701-2125b8/', '승격 예상'], ['/teamgame/', '으쌰으쌰'], ['/recruit/make', '동료 초대장'],
];

export const HOME_TOOL = '스영툴 첫 화면';   // 사용량에서는 빼는 이름
export function toolName(rawPath) {
  const p = rawPath.toLowerCase();
  if (p === '/' || p === '/index.html' || p === '/index') return HOME_TOOL;
  for (const [pre, name] of TOOL_NAMES) if (p.startsWith(pre)) return name;
  return null; // 고객용 화면 등은 기록하지 않음
}
