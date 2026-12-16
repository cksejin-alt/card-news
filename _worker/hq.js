/* 본부 배정: 본부명은 가입할 때 직접 적은 글이라 ('천안 본부', '다솔', '천안TOP본부' …) 정해진 4개 본부 이름으로 맞춤.
 * 어느 본부인지 분명하지 않으면 null → 사용 현황에 '본부 확인 필요'로 따로 보여 줌 */
export const HQS = ['천안본부', '천안다솔본부', '천안탑본부', '천안가람본부'];

const BY_KEY = {
  '': HQS[0],
  '다솔': HQS[1],
  '탑': HQS[2], 'TOP': HQS[2],
  '가람': HQS[3],
};

export function hqOf(typed) {
  const t = String(typed || '').replace(/[^0-9A-Za-z가-힣]/g, '').toUpperCase();
  if (!t || t === '본부') return null;
  const key = t.replace(/^천안/, '').replace(/본부$/, '');
  return Object.hasOwn(BY_KEY, key) ? BY_KEY[key] : null;
}
