/*
 * 오늘의 터치 퀘스트 — 규칙 계산 (화면·연습 저장소·구글 시트 서버가 같이 씀)
 * 구글 Apps Script(V8)에도 그대로 붙여 넣을 수 있게 순수 함수만 둔다.
 * 날짜는 모두 한국시간 'YYYY-MM-DD' 문자열, 한 주는 월요일~일요일.
 */
var TQ = (function () {
  var MAX_LEVEL = 50;
  var DAYS_TO_LEVEL_UP = 5;
  var GIFT_LEVELS = [10, 20, 30, 40, 50];
  var HQ_LIST = ['천안본부', '천안다솔본부', '천안탑본부', '천안가람본부'];
  // 스영툴 가입 때 적은 본부명(예: '천안 가람본부', '천안다솔2지점', '천안본부4지점')을 4개 본부로 맞춤
  // (사용자 "천안본부, 천안다솔본부, 천안탑본부, 천안가람본부 4개 입니다. 4개로 모이게") — 천안이 없는 이름은 그대로
  function normalizeHq(name) {
    var s = String(name || '').replace(/\s+/g, '');
    if (HQ_LIST.indexOf(s) >= 0) return s;
    if (s.indexOf('다솔') >= 0) return '천안다솔본부';
    if (s.indexOf('탑') >= 0) return '천안탑본부';
    if (s.indexOf('가람') >= 0) return '천안가람본부';
    if (s.indexOf('천안') >= 0) return '천안본부';
    return String(name || '').trim();
  }
  // 고객 터치 = 이 세 도구에서 고객에게 실제로 보낸 것 (2026-12-10 사용자 결정, 전화·카톡·방문 버튼은 없앰)
  var TOUCH_TYPES = ['우체통', '돈되는정보', '운세'];
  // 보장 제안서: 결과 링크를 고객에게 보내면 '오늘 할 일' 1건 (터치 개수와는 따로)
  var PLAN_TYPE = '제안서', PLAN_GOAL = 1;
  var KST_OFFSET_MS = 9 * 60 * 60 * 1000;
  var DAY_MS = 24 * 60 * 60 * 1000;

  // 하루 터치 목표: Lv1=3, 레벨마다 +1 (Lv9=11), Lv10부터 12 고정
  function goalFor(level) { return level < 10 ? level + 2 : 12; }

  // 레벨업에 필요한 승인된 체결 건수 (한 주 기준)
  function dealsNeededFor(level) {
    if (level < 10) return 0;
    if (level < 20) return 1;
    if (level < 30) return 2;
    return 3;
  }

  function todayKST(now) {
    var d = new Date((now ? now.getTime() : Date.now()) + KST_OFFSET_MS);
    return d.toISOString().slice(0, 10);
  }

  function addDays(dateStr, n) {
    var t = Date.parse(dateStr + 'T00:00:00Z') + n * DAY_MS;
    return new Date(t).toISOString().slice(0, 10);
  }

  // 그 날짜가 속한 주의 월요일
  function weekStartOf(dateStr) {
    var dow = new Date(dateStr + 'T00:00:00Z').getUTCDay(); // 0=일
    return addDays(dateStr, dow === 0 ? -6 : 1 - dow);
  }

  function weekDates(weekStart) {
    var out = [];
    for (var i = 0; i < 7; i++) out.push(addDays(weekStart, i));
    return out;
  }

  /*
   * 이번 주 안에 바로 레벨업할 수 있는지.
   * s = { level, daysMet, approvedDeals, lastLevelUpWeek, week }
   */
  function canLevelUp(s) {
    if (s.level >= MAX_LEVEL) return false;
    if (s.lastLevelUpWeek === s.week) return false; // 한 주에 1단계까지
    if (s.daysMet < DAYS_TO_LEVEL_UP) return false;
    return s.approvedDeals >= dealsNeededFor(s.level);
  }

  /*
   * 주간 정산 (월요일 아침에 지난주를 봄): 한 주 터치가 0번이면 1단계 내림.
   * 레벨업은 주중에 바로 일어나므로 여기서는 내림만 본다.
   */
  function levelAfterIdleCheck(level, weekTouches) {
    if (weekTouches > 0) return level;
    return Math.max(1, level - 1);
  }

  function isGiftLevel(level) { return GIFT_LEVELS.indexOf(level) >= 0; }

  function tierOf(level) {
    if (level >= 50) return { key: 'legend', name: '전설' };
    if (level >= 40) return { key: 'crown', name: '왕관' };
    if (level >= 30) return { key: 'diamond', name: '다이아' };
    if (level >= 20) return { key: 'star', name: '별' };
    if (level >= 10) return { key: 'flower', name: '꽃' };
    return { key: 'sprout', name: '새싹' };
  }

  // 입력값 검사 (화면과 서버가 같은 기준을 씀). 문제가 있으면 한국어 메시지, 없으면 ''
  function validateSignup(f) {
    if (HQ_LIST.indexOf(f.hq) < 0) return '본부를 골라주세요.';
    var name = String(f.name || '').trim();
    if (name.length < 2 || name.length > 20) return '이름을 2~20자로 적어주세요.';
    if (!/^[A-Za-z0-9]{3,20}$/.test(String(f.code || ''))) return '코드번호는 영문·숫자 3~20자로 적어주세요.';
    return validatePin(f.pin);
  }
  function validatePin(pin) {
    return /^\d{4}$/.test(String(pin || '')) ? '' : '비밀번호는 숫자 4자리예요.';
  }
  function validateDeal(f) {
    var product = String(f.product || '').trim();
    if (product.length < 1 || product.length > 40) return '상품명을 적어주세요.';
    var p = Number(f.premium);
    if (!isFinite(p) || p <= 0 || p > 100000000) return '월납 보험료를 숫자로 적어주세요.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(f.date || ''))) return '체결일을 골라주세요.';
    if (f.memo && String(f.memo).length > 100) return '메모는 100자까지예요.';
    return '';
  }

  return {
    MAX_LEVEL: MAX_LEVEL, DAYS_TO_LEVEL_UP: DAYS_TO_LEVEL_UP, GIFT_LEVELS: GIFT_LEVELS,
    HQ_LIST: HQ_LIST, normalizeHq: normalizeHq, TOUCH_TYPES: TOUCH_TYPES, PLAN_TYPE: PLAN_TYPE, PLAN_GOAL: PLAN_GOAL,
    goalFor: goalFor, dealsNeededFor: dealsNeededFor, todayKST: todayKST, addDays: addDays,
    weekStartOf: weekStartOf, weekDates: weekDates, canLevelUp: canLevelUp,
    levelAfterIdleCheck: levelAfterIdleCheck, isGiftLevel: isGiftLevel, tierOf: tierOf,
    validateSignup: validateSignup, validatePin: validatePin, validateDeal: validateDeal
  };
})();
if (typeof module !== 'undefined') module.exports = TQ;
