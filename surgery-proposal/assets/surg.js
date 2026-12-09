/* 수술비 보장 안내서
 * 링크 형식: ?c=컨설턴트&to=고객&age=나이&s=수술비월보험료&p=컨설턴트전화
 *           &m=가입금액(만원, 아래 KEYS 순서로 '.' 연결)&n=담보수&pn=상품명&pt=납기·만기&pd=설계일&pf=1(PDF 함께 보냄)
 * 값이 없으면 첫 설계안((무) 메리츠 The건강한 5.10.5 보장보험2610, 2026-11-29 설계)을 보여준다. */
/* 화면에서 자동으로 채우는 문구의 언어별 표현. 언어는 <html lang>으로 정한다 (ko, zh-CN, ru, vi).
 * 본문 번역은 각 언어 폴더(zh/ ru/ vi/)의 index.html에 있다. 금액은 모두 "만원" 단위 숫자로 받는다. */
(() => {
  'use strict';
  const num = (n, loc) => Number(n).toLocaleString(loc);
  // 러시아어·베트남어: 만원 → 백만(млн / triệu) 또는 천(тыс. / nghìn)
  const big = (m, loc, mil, thou) => (m >= 100 ? `${num(m / 100, loc)} ${mil}` : `${num(m * 10, loc)} ${thou}`);
  const eok = (m, loc, e, man, unit, short) => {
    const a = Math.floor(m / 10000); const r = m % 10000;
    const s = a && r ? `${a}${e} ${num(r, loc)}${man}` : (a ? `${a}${e}` : `${num(r, loc)}${man}`);
    return short ? s : s + unit;
  };
  // 가입제안서의 "20년납 100세만기" → 언어별
  const termOf = (t, f) => {
    const x = /(\d+)\s*(년|세)납\s*(\d+)\s*(년|세)만기/.exec(t || '');
    return x ? f(x[1], x[2] === '세', x[3], x[4] === '세') : t;
  };
  const dateOf = (t, f) => {
    const x = /(\d{4})\D+(\d{1,2})\D+(\d{1,2})/.exec(t || '');
    return x ? f(x[1], x[2], x[3]) : t;
  };
  const ruAge = (n) => { const a = n % 10; const b = n % 100; return (a === 1 && b !== 11) ? 'год' : (a >= 2 && a <= 4 && (b < 12 || b > 14)) ? 'года' : 'лет'; };
  const L = {
    ko: {
      loc: 'ko-KR', title: '수술비 보장 안내서',
      name: (n) => `${n} 님`, noName: '고객님', age: (n) => `${n}세`, consultantTo: (c) => `${c} 컨설턴트님, `,
      man: (m) => eok(m, 'ko-KR', '억', '만', '원'), manShort: (m) => eok(m, 'ko-KR', '억', '만', '원', true), sep: '~',
      totalNum: (m) => num(m, 'ko-KR'), each: (s) => `각 ${s}`, zero: '가입 안 함', zeroShort: '없음',
      term: (t) => t, pdate: (t) => t,
      lb: { d: '질병', s: '상해' }, base: (l) => `기본 수술비 (${l})`, baseOnly: '기본 수술비', jong: (n, l) => `${n}종 수술비 (${l})`,
      t131: '131대 · ', t131none: '131대 질병수술비', upper: (l) => `상급종합병원 ${l}수술비`, upperAny: '상급종합병원 수술비',
      excl: '계산 제외', sNone: '상해는 해당 없음', none: '해당 없음', halfNote: '가입 1년 안에 수술하면 131대는 가입금액의 50%예요.',
      small: ['유방의장애', '편도염', '백내장', '관절염·생식기질환', '후각특정질환', '특정다빈도29대', '치핵'],
      msg: {
        calc: (pick) => `수술비 안내서 보고 연락드려요. ${pick ? `${pick} 같은 경우` : '제가 궁금한 수술'}에 얼마 나오는지 제 상황으로 한번 계산해 주실 수 있을까요?`,
        check: '지금 제가 가입한 보험에 수술비가 얼마나 들어 있는지 확인 부탁드려요. 안내서랑 비교해 보고 싶어요.',
      },
      toastOk: '문장을 복사했어요. 카톡 대화창에 붙여넣어 보내주세요', toastFail: '복사가 안 됐어요. 카톡으로 편하게 물어봐 주세요',
    },
    'zh-CN': {
      loc: 'zh-CN', title: '手术费保障说明',
      name: (n) => `${n}客户`, noName: '尊敬的客户', age: (n) => `${n}岁`, consultantTo: (c) => `${c}顾问您好，`,
      man: (m) => eok(m, 'zh-CN', '亿', '万', '韩元'), manShort: (m) => eok(m, 'zh-CN', '亿', '万', '韩元', true), sep: '~',
      totalNum: (m) => num(m, 'zh-CN'), each: (s) => `各${s}`, zero: '未投保', zeroShort: '无',
      term: (t) => termOf(t, (a, aAge, b, bAge) => `${aAge ? `缴费至${a}岁` : `缴费${a}年`} · ${bAge ? `保至${b}岁` : `保障${b}年`}`),
      pdate: (t) => dateOf(t, (y, m, d) => `${y}年${Number(m)}月${Number(d)}日`),
      lb: { d: '疾病', s: '伤害' }, base: (l) => `基本手术费（${l}）`, baseOnly: '基本手术费', jong: (n, l) => `${n}类手术费（${l}）`,
      t131: '131大疾病 · ', t131none: '131大疾病手术费', upper: (l) => `上级综合医院${l}手术费`, upperAny: '上级综合医院手术费',
      excl: '不计入', sNone: '伤害不适用', none: '不适用', halfNote: '投保后1年内手术的，131大疾病按保额的50%赔付。',
      small: ['乳房疾病', '扁桃体炎', '白内障', '关节炎·生殖器疾病', '嗅觉特定疾病', '特定高发29大疾病', '痔疮'],
      msg: {
        calc: (pick) => `看了手术费说明后联系您。${pick ? `像${pick}这样的情况` : '我关心的手术'}能领多少，可以按我的情况帮我算一下吗？`,
        check: '请帮我确认一下，我现在的保险里有多少手术费保障。想和这份说明比较一下。',
      },
      toastOk: '已复制。请粘贴到KakaoTalk对话框发送', toastFail: '复制失败。请直接在KakaoTalk问我们',
    },
    ru: {
      loc: 'ru-RU', title: 'Выплаты за операции: памятка',
      name: (n) => n, noName: 'Уважаемый клиент', age: (n) => `${n} ${ruAge(n)}`, consultantTo: (c) => `${c}, здравствуйте! `,
      man: (m) => `${big(m, 'ru-RU', 'млн', 'тыс.')} вон`, manShort: (m) => big(m, 'ru-RU', 'млн', 'тыс.'), sep: ' – ',
      totalNum: (m) => big(m, 'ru-RU', 'млн', 'тыс.'), each: (s) => `по ${s}`, zero: 'не включено', zeroShort: 'нет',
      term: (t) => termOf(t, (a, aAge, b, bAge) => `${aAge ? `взносы до ${a} лет` : `взносы ${a} ${ruAge(Number(a))}`} · ${bAge ? `покрытие до ${b} лет` : `покрытие ${b} ${ruAge(Number(b))}`}`),
      pdate: (t) => dateOf(t, (y, m, d) => `${d.padStart(2, '0')}.${m.padStart(2, '0')}.${y}`),
      lb: { d: 'болезнь', s: 'травма' }, base: (l) => `Базовая выплата (${l})`, baseOnly: 'Базовая выплата', jong: (n, l) => `${n}-й класс (${l})`,
      t131: '131 болезнь · ', t131none: 'Выплата по 131 болезни', upper: (l) => `Клиника высшего уровня (${l})`, upperAny: 'Клиника высшего уровня',
      excl: 'не учтено', sNone: 'не для травм', none: 'не относится', halfNote: 'Если операция в первый год договора, по 131 болезни выплачивается 50% суммы.',
      small: ['Болезни молочной железы', 'Тонзиллит', 'Катаракта', 'Артрит · половые органы', 'Особые болезни обоняния', 'Особые 29 частых болезней', 'Геморрой'],
      msg: {
        calc: (pick) => `Посмотрел(а) памятку о выплатах за операции. Можете рассчитать по моей ситуации, сколько выплатят ${pick ? `в случае «${pick}»` : 'за интересующую меня операцию'}?`,
        check: 'Пожалуйста, проверьте, какие выплаты за операции есть в моей нынешней страховке. Хочу сравнить с памяткой.',
      },
      toastOk: 'Скопировано. Вставьте в чат KakaoTalk и отправьте', toastFail: 'Не удалось скопировать. Просто напишите нам в KakaoTalk',
    },
    vi: {
      loc: 'vi-VN', title: 'Hướng dẫn quyền lợi tiền phẫu thuật',
      name: (n) => `Quý khách ${n}`, noName: 'Quý khách', age: (n) => `${n} tuổi`, consultantTo: (c) => `Chào tư vấn viên ${c}, `,
      man: (m) => `${big(m, 'vi-VN', 'triệu', 'nghìn')} won`, manShort: (m) => big(m, 'vi-VN', 'triệu', 'nghìn'), sep: ' – ',
      totalNum: (m) => big(m, 'vi-VN', 'triệu', 'nghìn'), each: (s) => `mỗi loại ${s}`, zero: 'không tham gia', zeroShort: 'không',
      term: (t) => termOf(t, (a, aAge, b, bAge) => `${aAge ? `đóng phí đến ${a} tuổi` : `đóng phí ${a} năm`} · ${bAge ? `bảo hiểm đến ${b} tuổi` : `bảo hiểm ${b} năm`}`),
      pdate: (t) => dateOf(t, (y, m, d) => `${Number(d)}/${Number(m)}/${y}`),
      lb: { d: 'bệnh', s: 'tai nạn' }, base: (l) => `Tiền phẫu thuật cơ bản (${l})`, baseOnly: 'Tiền phẫu thuật cơ bản', jong: (n, l) => `Phẫu thuật loại ${n} (${l})`,
      t131: '131 bệnh · ', t131none: 'Tiền phẫu thuật 131 bệnh', upper: (l) => `Bệnh viện tuyến cao nhất (${l})`, upperAny: 'Bệnh viện tuyến cao nhất',
      excl: 'chưa tính', sNone: 'không áp dụng cho tai nạn', none: 'không áp dụng', halfNote: 'Nếu phẫu thuật trong năm đầu tham gia, khoản 131 bệnh được trả 50% số tiền bảo hiểm.',
      small: ['Bệnh tuyến vú', 'Viêm amidan', 'Đục thủy tinh thể', 'Viêm khớp · sinh dục', 'Bệnh khứu giác đặc định', '29 bệnh thường gặp đặc định', 'Trĩ'],
      msg: {
        calc: (pick) => `tôi đã xem bản hướng dẫn tiền phẫu thuật. Anh/chị tính giúp theo trường hợp của tôi xem ${pick ? `với ${pick}` : 'ca phẫu thuật tôi quan tâm'} thì nhận được bao nhiêu nhé?`,
        check: 'nhờ anh/chị kiểm tra giúp bảo hiểm hiện tại của tôi có bao nhiêu tiền phẫu thuật. Tôi muốn so sánh với bản hướng dẫn.',
      },
      toastOk: 'Đã sao chép. Hãy dán vào KakaoTalk và gửi nhé', toastFail: 'Chưa sao chép được. Hãy nhắn cho chúng tôi qua KakaoTalk',
    },
  };
  const raw = (document.documentElement.getAttribute('lang') || 'ko').toLowerCase();
  const key = raw.startsWith('zh') ? 'zh-CN' : (raw.startsWith('ru') ? 'ru' : (raw.startsWith('vi') ? 'vi' : 'ko'));
  window.SURG_I18N = { lang: key, ...L[key] };
})();

window.SURG_KEYS = ['dB', 'sB', 'dU', 'sU', 'dJ1', 'dJ2', 'dJ3', 'dJ4', 'dJ5', 'sJ1', 'sJ2', 'sJ3', 'sJ4', 'sJ5',
  'cHeart', 'cBrain', 'c31', 'c62', 'c29', 'cCat', 'cArth', 'cNose', 'cPiles', 'cBreast', 'cTonsil'];
window.SURG_DEFAULT = [20, 50, 100, 50, 20, 30, 100, 500, 1000, 20, 30, 100, 1000, 2000,
  100, 100, 500, 200, 20, 30, 30, 30, 20, 50, 50];
// 만원 단위 금액 글자: 20 → "20만원", 10000 → "1억원", short면 "20만"
window.SURG_MAN = (n, short) => (short ? window.SURG_I18N.manShort(n) : window.SURG_I18N.man(n));
(() => {
  'use strict';
  const SAMPLE_S = 45808;
  const I = window.SURG_I18N;
  const won = (n) => Math.round(n).toLocaleString(I.loc);
  const MAN = window.SURG_MAN;
  const range = (lo, hi) => `${MAN(lo, true)}${I.sep}${MAN(hi)}`;
  const clean = (s, max) => (s || '').replace(/[<>"'&]/g, '').trim().slice(0, max);
  const money = (s) => { const n = Number(String(s || '').replace(/[^\d]/g, '')); return Number.isFinite(n) && n > 0 && n < 10000000 ? n : 0; };
  const q = new URLSearchParams(location.search);
  const name = clean(q.get('to'), 24);
  const ageNum = Number(q.get('age'));
  const phone = String(q.get('p') || '').replace(/[^\d]/g, '').slice(0, 12);
  const cfg = {
    consultant: clean(q.get('c'), 12),
    name: name ? I.name(name) : I.noName,
    hasName: Boolean(name),
    age: Number.isInteger(ageNum) && ageNum > 0 && ageNum < 120 ? ageNum : 0,
    s: money(q.get('s')) || SAMPLE_S,
    phone: phone.length >= 9 ? phone : '',
  };
  // 가입금액: 링크의 m 값이 올바르면 그 금액, 아니면 첫 설계안
  const raw = String(q.get('m') || '').split('.');
  const okM = raw.length === window.SURG_KEYS.length && raw.every((x) => /^\d{1,6}$/.test(x));
  const vals = okM ? raw.map(Number) : window.SURG_DEFAULT;
  const A = {};
  window.SURG_KEYS.forEach((k, i) => { A[k] = vals[i]; });
  window.SURG_AMT = A;
  const custom = okM;
  const cnt = Number(q.get('n'));
  cfg.product = custom ? clean(q.get('pn'), 140) : '';
  const product = cfg.product || '(무) 메리츠 The건강한 5.10.5 보장보험2610 (해약환급금미지급형(납입후50%))(납입면제 2형)(건강고지형(10년))';
  const root = document.documentElement;
  root.classList.toggle('no-consultant', !cfg.consultant);
  root.classList.toggle('no-age', !cfg.age);
  root.classList.toggle('has-phone', Boolean(cfg.phone));
  root.classList.toggle('has-pf', q.get('pf') === '1');
  root.classList.toggle('is-nrf', product.includes('해약환급금미지급형'));
  const text = {
    consultant: cfg.consultant, age: cfg.age ? I.age(cfg.age) : '', day: won(cfg.s / 30),
    cnt: String(custom && cnt > 0 && cnt < 100 ? cnt : (custom ? vals.filter(Boolean).length : 25)),
    product,
    term: I.term((custom && clean(q.get('pt'), 30)) || '20년납 100세만기'),
    pdate: I.pdate((custom && clean(q.get('pd'), 20)) || '2026년 11월 29일'),
  };
  document.querySelectorAll('[data-v]').forEach((el) => { el.textContent = text[el.dataset.v] ?? ''; });

  // 금액 글자 바꾸기. 0(가입 안 함)이면 그 칩·배지를 숨긴다
  document.querySelectorAll('[data-amt]').forEach((el) => {
    const n = A[el.dataset.amt] || 0;
    el.textContent = n ? MAN(n, el.hasAttribute('data-short')) : (el.hasAttribute('data-short') ? I.zeroShort : I.zero);
    if (!n) { const box = el.closest('.chips > span, .fbadge, .d131__card'); if (box) box.classList.add('is-zero'); }
  });
  document.querySelectorAll('[data-range]').forEach((el) => {
    const p = el.dataset.range;
    const xs = [1, 2, 3, 4, 5].map((j) => A[`${p}${j}`]).filter(Boolean);
    el.textContent = xs.length ? (Math.min(...xs) === Math.max(...xs) ? MAN(xs[0]) : range(Math.min(...xs), Math.max(...xs))) : I.zero;
  });
  const heart = document.getElementById('heartAmt');
  if (heart) heart.textContent = A.cHeart === A.cBrain ? I.each(MAN(A.cHeart)) : `${MAN(A.cHeart, true)} · ${MAN(A.cBrain)}`;
  const SMALL = ['cBreast', 'cTonsil', 'cCat', 'cArth', 'cNose', 'c29', 'cPiles'].map((k, i) => [I.small[i], k])
    .filter(([, k]) => A[k]);
  const sl = document.getElementById('smallList');
  if (sl) sl.textContent = SMALL.map(([nm, k]) => `${nm} ${MAN(A[k], true)}`).join(' · ');
  const sa = document.getElementById('smallAmt');
  if (sa && SMALL.length) {
    const xs = SMALL.map(([, k]) => A[k]);
    sa.textContent = Math.min(...xs) === Math.max(...xs) ? MAN(xs[0]) : range(Math.min(...xs), Math.max(...xs));
  }
  document.querySelectorAll('[data-hide0]').forEach((el) => {
    if (el.dataset.hide0.split(',').every((k) => !A[k])) el.classList.add('is-zero');
  });
  document.querySelectorAll('[data-count-key="s"]').forEach((el) => { el.dataset.count = String(cfg.s); el.textContent = won(cfg.s); });
  document.querySelectorAll('.js-name').forEach((el) => { el.textContent = cfg.name; });
  const call = document.getElementById('callBtn');
  if (call && cfg.phone) call.href = `tel:${cfg.phone}`;
  document.title = `${cfg.hasName ? `${cfg.name} · ` : ''}${I.title}`;
  window.SURG_CFG = cfg;
})();

/* 수술별 계산 — 금액 단위: 만원 */
(() => {
  'use strict';
  const A = window.SURG_AMT;
  const PAY = {
    d: { label: window.SURG_I18N.lb.d, base: A.dB, upper: A.dU, jong: [A.dJ1, A.dJ2, A.dJ3, A.dJ4, A.dJ5] },
    s: { label: window.SURG_I18N.lb.s, base: A.sB, upper: A.sU, jong: [A.sJ1, A.sJ2, A.sJ3, A.sJ4, A.sJ5] },
  };
  const D62 = (what) => [`다빈도62대 · ${what}`, 'c62'];
  const CASES = [
    { id: 'back', icon: '🦴', name: '허리 디스크', methods: [
      { label: '절개 수술', sub: '척추·추간판을 열고 하는 수술', jong: 3, d131: D62('추간판장애') },
      { label: '내시경·경피적 수술', sub: '작게 뚫고 내시경·카테터로', jong: 2, d131: D62('추간판장애') },
      { label: '신경성형술 (PEN)', sub: '카테터로 약물을 넣는 시술', jong: 2, base: false, d131: null,
        note: '척추 경피적 수술(2종)로 인정될 때 기준이에요. 기본 수술비와 131대는 약관상 수술 인정 여부에 따라 달라서 계산에서 뺐어요. 실손은 입원으로 인정되지 않으면 통원 한도로만 나올 수 있어요.' },
    ] },
    { id: 'knee', icon: '🦵', name: '무릎', cause: true, methods: [
      { label: '관절경 수술', sub: '연골·인대를 관절경으로', jong: 2, d131: null, note: '진단 질병코드가 131대에 해당하면 더 나올 수 있어요.' },
      { label: '인공관절 수술', sub: '퇴행성 관절염으로 관절을 바꾸는 수술', jong: 2, d131: ['관절염·생식기질환', 'cArth'] },
    ] },
    { id: 'shoulder', icon: '💪', name: '어깨', cause: true, methods: [
      { label: '관절경 수술', sub: '회전근개 등을 관절경으로', jong: 2, d131: null, note: '같은 어깨 수술도 관절경(2종)이 절개해서 힘줄을 꿰매는 수술(1종)보다 종이 높아요.' },
      { label: '절개해서 힘줄 봉합', sub: '근육·힘줄 절개 수술', jong: 1, d131: null },
    ] },
    { id: 'colon', icon: '🔍', name: '대장용종', methods: [
      { label: '내시경으로 용종 떼기', sub: '대장내시경 중 절제', jong: 1, d131: D62('소화기 양성종양'),
        note: '조직검사 결과 양성종양으로 진단될 때 131대가 붙어요. 질병코드가 다르면 131대는 빠질 수 있어요.' },
    ] },
    { id: 'uterus', icon: '🌸', name: '자궁근종', methods: [
      { label: '복강경·개복 수술', sub: '배에 구멍을 내거나 열고', jong: 2, d131: D62('여성생식기 양성종양') },
      { label: '자궁경 수술', sub: '질을 통해 하는 수술', jong: 1, d131: D62('여성생식기 양성종양') },
    ], note: '하이푸(HIFU) 같은 시술은 약관상 수술로 인정되는지 따로 확인이 필요해요.' },
    { id: 'cataract', icon: '👁️', name: '백내장', methods: [
      { label: '백내장 수술 (한쪽 눈)', sub: '수정체 수술', jong: 1, d131: ['백내장', 'cCat'],
        note: '다른 날 다른 쪽 눈을 수술하면 1~5종 수술비는 수술마다 나와요.' },
    ] },
    { id: 'vein', icon: '🦶', name: '하지정맥류', methods: [
      { label: '하지정맥류 근본수술', sub: '정맥을 막거나 떼어내는 수술', jong: 1, d131: null,
        note: '카테터 시술은 실손에서 입원 인정이 어려워졌어요. 수술비 담보는 입원과 상관없이 정해진 금액이에요(근본수술 인정 여부는 수술기록으로 확인).' },
    ] },
    { id: 'thyroid', icon: '🦋', name: '갑상선암', methods: [
      { label: '절개해서 떼어내기', sub: '관혈적 암 근치수술', jong: 5, d131: null },
      { label: '내시경·고주파 수술', sub: '작은 구멍·고주파로', jong: 3, d131: null },
    ], note: '암 진단비·암 치료비는 빼고 수술비 담보만 계산했어요.' },
    { id: 'heart', icon: '❤️', name: '심장 스텐트', methods: [
      { label: '협심증 스텐트 시술', sub: '심장 혈관 카테터 시술', jong: 3, d131: ['심장질환 · 협심증', 'cHeart'] },
    ] },
    { id: 'piles', icon: '💊', name: '치질', methods: [
      { label: '치핵 근본수술', sub: '치핵을 절제하는 수술', jong: 1, base: false, d131: ['치핵', 'cPiles'],
        note: '질병수술비는 항문질환(치핵)을 보상하지 않는 약관이 있어 계산에서 뺐어요. 대신 1~5종과 131대(치핵)로 나와요.' },
    ] },
    { id: 'fracture', icon: '🩹', name: '골절 (다쳐서)', fixedCause: 's', methods: [
      { label: '팔다리 뼈 수술', sub: '핀·판으로 고정하는 절개 수술', jong: 2, d131: null },
      { label: '손가락·발가락 뼈 수술', sub: '절개해서 고정', jong: 1, d131: null },
    ], note: '골절진단비 등 다른 담보는 빼고 수술비만 계산했어요.' },
  ];

  // 번역: 수술 이름 / [방법, 설명, 안내] / 수술 전체 안내. 131대 이름은 T131
  const TR = {
    'zh-CN': {
      back: ['腰椎间盘', [['切开手术', '切开脊椎·椎间盘的手术'], ['内窥镜·经皮手术', '小切口，用内窥镜·导管'], ['神经成形术 (PEN)', '用导管注入药物的治疗', '按脊椎经皮手术（2类）认定时的标准。基本手术费和131大疾病是否赔付取决于条款是否认定为手术，所以没有计入。实损保险如果不被认定为住院，可能只按门诊限额赔付。']]],
      knee: ['膝盖', [['关节镜手术', '用关节镜处理软骨·韧带', '诊断疾病代码属于131大疾病时，可能领得更多。'], ['人工关节手术', '因退行性关节炎置换关节']]],
      shoulder: ['肩膀', [['关节镜手术', '用关节镜处理肩袖等', '同样是肩部手术，关节镜（2类）比切开缝合肌腱（1类）的等级更高。'], ['切开缝合肌腱', '肌肉·肌腱切开手术']]],
      colon: ['大肠息肉', [['内窥镜切除息肉', '肠镜检查时切除', '病理检查确诊为良性肿瘤时，加上131大疾病手术费。疾病代码不同时，可能没有131大疾病这一项。']]],
      uterus: ['子宫肌瘤', [['腹腔镜·开腹手术', '在腹部打孔或切开'], ['宫腔镜手术', '经阴道进行的手术']], '海扶（HIFU）等治疗是否被条款认定为手术，需要另外确认。'],
      cataract: ['白内障', [['白内障手术（单眼）', '晶状体手术', '在不同日期做另一只眼时，1~5类手术费每次都赔付。']]],
      vein: ['下肢静脉曲张', [['下肢静脉曲张根治手术', '闭合或切除静脉的手术', '导管治疗在实损保险中越来越难被认定为住院。手术费保障与是否住院无关，按约定金额赔付（是否属于根治手术以手术记录为准）。']]],
      thyroid: ['甲状腺癌', [['切开切除', '开放式癌症根治手术'], ['内窥镜·射频手术', '小切口·射频']], '不含癌症诊断金和癌症治疗费，只计算手术费保障。'],
      heart: ['心脏支架', [['心绞痛支架治疗', '心脏血管导管治疗']]],
      piles: ['痔疮', [['痔疮根治手术', '切除痔核的手术', '有的条款的疾病手术费不赔付肛门疾病（痔疮），所以没有计入。改为按1~5类和131大疾病（痔疮）赔付。']]],
      fracture: ['骨折（受伤）', [['四肢骨折手术', '用钉·板固定的切开手术'], ['手指·脚趾骨折手术', '切开固定']], '不含骨折诊断金等其他保障，只计算手术费。'],
    },
    ru: {
      back: ['Грыжа диска', [['Открытая операция', 'С разрезом на позвоночнике и диске'], ['Эндоскопическая / чрескожная', 'Через прокол, эндоскопом или катетером'], ['Нейропластика (PEN)', 'Введение лекарства через катетер', 'Расчёт для случая, когда это признают чрескожной операцией на позвоночнике (2-й класс). Базовую выплату и выплату по 131 болезни не учли: это зависит от того, признают ли процедуру операцией по договору. Медстраховка реальных расходов (실손) без признания стационара может оплатить только в лимите амбулаторного лечения.']]],
      knee: ['Колено', [['Артроскопия', 'Хрящ и связки через артроскоп', 'Если код диагноза входит в список 131 болезни, выплата может быть больше.'], ['Эндопротезирование', 'Замена сустава при артрозе']]],
      shoulder: ['Плечо', [['Артроскопия', 'Вращательная манжета и др. через артроскоп', 'Даже на плече артроскопия (2-й класс) выше по классу, чем открытое сшивание сухожилия (1-й класс).'], ['Открытое сшивание сухожилия', 'Операция с разрезом мышцы и сухожилия']]],
      colon: ['Полип кишки', [['Удаление полипа эндоскопом', 'Во время колоноскопии', 'Выплата по 131 болезни добавляется, если гистология подтвердит доброкачественную опухоль. При другом коде диагноза её может не быть.']]],
      uterus: ['Миома матки', [['Лапароскопия / открытая', 'Через проколы или разрез живота'], ['Гистероскопия', 'Операция через влагалище']], 'Признают ли процедуры вроде HIFU операцией по договору, нужно уточнять отдельно.'],
      cataract: ['Катаракта', [['Операция на катаракте (один глаз)', 'Операция на хрусталике', 'Если второй глаз оперируют в другой день, выплата за 1–5 класс положена за каждую операцию.']]],
      vein: ['Варикоз ног', [['Радикальная операция при варикозе', 'Закрытие или удаление вены', 'Для катетерных процедур медстраховка реальных расходов теперь редко признаёт стационар. Выплата за операцию не зависит от госпитализации — это фиксированная сумма (радикальность определяется по протоколу операции).']]],
      thyroid: ['Рак щитовидной железы', [['Открытое удаление', 'Открытая радикальная операция при раке'], ['Эндоскопия / радиочастотная', 'Маленькие разрезы или радиочастота']], 'Считаем только выплаты за операцию, без выплат за диагноз и лечение рака.'],
      heart: ['Стент в сердце', [['Стентирование при стенокардии', 'Катетерная процедура на сосудах сердца']]],
      piles: ['Геморрой', [['Радикальная операция при геморрое', 'Иссечение геморроидального узла', 'В некоторых договорах базовая выплата за операцию по болезни не покрывает болезни заднего прохода (геморрой), поэтому мы её не учли. Выплачиваются 1–5 класс и 131 болезнь (геморрой).']]],
      fracture: ['Перелом (травма)', [['Операция на костях рук и ног', 'Открытая фиксация штифтами и пластинами'], ['Операция на пальцах', 'Открытая фиксация']], 'Считаем только выплаты за операцию, без выплат за диагноз перелома и т. п.'],
    },
    vi: {
      back: ['Thoát vị đĩa đệm', [['Phẫu thuật mở', 'Mổ mở cột sống, đĩa đệm'], ['Nội soi / qua da', 'Lỗ nhỏ, dùng nội soi hoặc ống thông'], ['Tạo hình thần kinh (PEN)', 'Bơm thuốc qua ống thông', 'Tính theo trường hợp được công nhận là phẫu thuật cột sống qua da (loại 2). Tiền phẫu thuật cơ bản và khoản 131 bệnh chưa tính vì còn tùy điều khoản có công nhận là phẫu thuật hay không. Bảo hiểm thực chi (실손) nếu không công nhận nằm viện thì có thể chỉ trả trong hạn mức ngoại trú.']]],
      knee: ['Đầu gối', [['Nội soi khớp', 'Sụn, dây chằng qua nội soi', 'Nếu mã bệnh chẩn đoán thuộc 131 bệnh thì có thể nhận thêm.'], ['Thay khớp nhân tạo', 'Thay khớp do thoái hóa khớp']]],
      shoulder: ['Vai', [['Nội soi khớp', 'Chóp xoay v.v. qua nội soi', 'Cùng là mổ vai nhưng nội soi (loại 2) được xếp loại cao hơn mổ mở khâu gân (loại 1).'], ['Mổ mở khâu gân', 'Phẫu thuật mở cơ, gân']]],
      colon: ['Polyp đại tràng', [['Cắt polyp qua nội soi', 'Cắt trong lúc nội soi đại tràng', 'Khi sinh thiết xác định là u lành tính thì được cộng thêm khoản 131 bệnh. Nếu mã bệnh khác, có thể không có khoản này.']]],
      uterus: ['U xơ tử cung', [['Nội soi ổ bụng / mổ hở', 'Đục lỗ hoặc mở bụng'], ['Nội soi buồng tử cung', 'Phẫu thuật qua đường âm đạo']], 'Các thủ thuật như HIFU có được điều khoản công nhận là phẫu thuật hay không cần kiểm tra riêng.'],
      cataract: ['Đục thủy tinh thể', [['Mổ đục thủy tinh thể (một mắt)', 'Phẫu thuật thủy tinh thể', 'Nếu mổ mắt còn lại vào ngày khác, tiền phẫu thuật loại 1–5 được trả cho mỗi lần mổ.']]],
      vein: ['Giãn tĩnh mạch chân', [['Phẫu thuật triệt để giãn tĩnh mạch', 'Đóng hoặc cắt bỏ tĩnh mạch', 'Thủ thuật bằng ống thông nay khó được bảo hiểm thực chi công nhận nằm viện. Tiền phẫu thuật không phụ thuộc việc nằm viện, là số tiền cố định (có phải phẫu thuật triệt để hay không xác định theo biên bản phẫu thuật).']]],
      thyroid: ['Ung thư tuyến giáp', [['Mổ mở cắt bỏ', 'Phẫu thuật triệt căn ung thư mổ mở'], ['Nội soi / sóng cao tần', 'Lỗ nhỏ hoặc sóng cao tần']], 'Chỉ tính tiền phẫu thuật, chưa gồm tiền chẩn đoán và điều trị ung thư.'],
      heart: ['Đặt stent tim', [['Đặt stent do đau thắt ngực', 'Thủ thuật ống thông mạch vành']]],
      piles: ['Bệnh trĩ', [['Phẫu thuật triệt để trĩ', 'Cắt bỏ búi trĩ', 'Một số điều khoản không trả tiền phẫu thuật bệnh cho bệnh hậu môn (trĩ) nên chúng tôi chưa tính. Thay vào đó được trả theo loại 1–5 và 131 bệnh (trĩ).']]],
      fracture: ['Gãy xương (tai nạn)', [['Mổ xương tay chân', 'Mổ mở cố định bằng đinh, nẹp'], ['Mổ xương ngón tay, ngón chân', 'Mổ mở cố định']], 'Chỉ tính tiền phẫu thuật, chưa gồm tiền chẩn đoán gãy xương v.v.'],
    },
  };
  const T131 = {
    'zh-CN': { '다빈도62대 · 추간판장애': '高发62大 · 椎间盘疾病', '관절염·생식기질환': '关节炎·生殖器疾病', '다빈도62대 · 소화기 양성종양': '高发62大 · 消化系统良性肿瘤', '다빈도62대 · 여성생식기 양성종양': '高发62大 · 女性生殖器良性肿瘤', '백내장': '白内障', '심장질환 · 협심증': '心脏疾病 · 心绞痛', '치핵': '痔疮' },
    ru: { '다빈도62대 · 추간판장애': '62 частых · болезни диска', '관절염·생식기질환': 'артрит · половые органы', '다빈도62대 · 소화기 양성종양': '62 частых · доброкачественная опухоль ЖКТ', '다빈도62대 · 여성생식기 양성종양': '62 частых · доброкачественная опухоль матки', '백내장': 'катаракта', '심장질환 · 협심증': 'болезни сердца · стенокардия', '치핵': 'геморрой' },
    vi: { '다빈도62대 · 추간판장애': '62 bệnh thường gặp · bệnh đĩa đệm', '관절염·생식기질환': 'viêm khớp · sinh dục', '다빈도62대 · 소화기 양성종양': '62 bệnh thường gặp · u lành tiêu hóa', '다빈도62대 · 여성생식기 양성종양': '62 bệnh thường gặp · u lành sinh dục nữ', '백내장': 'đục thủy tinh thể', '심장질환 · 협심증': 'bệnh tim · đau thắt ngực', '치핵': 'trĩ' },
  };
  const I = window.SURG_I18N;
  const tr = TR[I.lang];
  if (tr) {
    CASES.forEach((c) => {
      const t = tr[c.id];
      if (!t) return;
      c.name = t[0];
      c.note = c.note ? t[2] : c.note;
      c.methods.forEach((m, i) => {
        const x = t[1][i] || [];
        m.label = x[0] || m.label; m.sub = x[1] || m.sub; m.note = m.note ? x[2] : m.note;
        if (m.d131) m.d131 = [T131[I.lang][m.d131[0]] || m.d131[0], m.d131[1]];
      });
    });
  }

  const $ = (id) => document.getElementById(id);
  const won = (n) => I.totalNum(n);
  const st = { c: 0, m: 0, cause: 'd', hosp: 0, year: 1 };
  window.SURG_PICK = () => { const c = CASES[st.c]; return `${c.name}(${c.methods[st.m].label})`; };

  function setOn(selector, test) { document.querySelectorAll(selector).forEach((b) => b.classList.toggle('is-on', test(b))); }

  function buildCases() {
    const box = $('cases');
    CASES.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'case'; b.setAttribute('role', 'tab');
      b.innerHTML = `<span aria-hidden="true">${c.icon}</span>`;
      b.append(c.name);
      b.addEventListener('click', () => { st.c = i; st.m = 0; st.cause = c.fixedCause || 'd'; buildMethods(); render(); });
      box.appendChild(b);
    });
  }

  function buildMethods() {
    const c = CASES[st.c];
    const box = $('methods');
    box.textContent = '';
    c.methods.forEach((m, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.append(m.label);
      const small = document.createElement('small'); small.textContent = m.sub; b.appendChild(small);
      b.addEventListener('click', () => { st.m = i; render(); });
      box.appendChild(b);
    });
    $('causeWrap').hidden = !c.cause;
  }

  function row(tag, tagCls, label, amt, off) {
    const li = document.createElement('li');
    if (off) li.className = 'is-off';
    const left = document.createElement('span');
    const t = document.createElement('i'); t.className = `tag ${tagCls}`; t.style.fontStyle = 'normal'; t.textContent = tag;
    left.append(t, label);
    const right = document.createElement('b'); right.className = 'num';
    right.textContent = typeof amt === 'number' ? I.man(amt) : amt;
    li.append(left, right);
    return li;
  }

  let shown = -1;
  function render() {
    const c = CASES[st.c];
    const m = c.methods[st.m];
    const P = PAY[st.cause];
    const useBase = m.base !== false;
    const d131 = st.cause === 'd' ? m.d131 : null;
    const half = st.year === 0;
    const parts = [];
    const rows = $('outRows');
    rows.textContent = '';

    if (!useBase) rows.appendChild(row('1', '', I.baseOnly, I.excl, true));
    else if (P.base) { parts.push(P.base); rows.appendChild(row('1', '', I.base(P.label), P.base)); }
    else rows.appendChild(row('1', '', I.base(P.label), I.zero, true));

    const j = P.jong[m.jong - 1];
    if (j) { parts.push(j); rows.appendChild(row('2', 'tag--2', I.jong(m.jong, P.label), j)); }
    else rows.appendChild(row('2', 'tag--2', I.jong(m.jong, P.label), I.zero, true));

    const full131 = d131 ? (A[d131[1]] || 0) : 0;
    if (d131 && full131) {
      const amt = half ? full131 / 2 : full131;
      parts.push(amt);
      rows.appendChild(row('3', 'tag--3', `${I.t131}${d131[0]}${half ? ' (50%)' : ''}`, amt));
    } else if (d131) {
      rows.appendChild(row('3', 'tag--3', `${I.t131}${d131[0]}`, I.zero, true));
    } else {
      rows.appendChild(row('3', 'tag--3', I.t131none, st.cause === 's' ? I.sNone : I.none, true));
    }

    if (st.hosp) {
      const up = useBase ? P.upper : 0;
      if (up) { parts.push(up); rows.appendChild(row('+', 'tag--h', I.upper(P.label), up)); }
      else rows.appendChild(row('+', 'tag--h', I.upperAny, useBase ? I.zero : I.excl, true));
    }

    const total = parts.reduce((a, b) => a + b, 0);
    $('outLabel').textContent = `${c.name} · ${m.label}${c.cause ? ` · ${P.label}` : ''}`;
    const numEl = $('outNum');
    numEl.textContent = won(total);
    if (shown !== total) { const p = numEl.parentElement; p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); shown = total; }
    // 상해(다쳐서) 수술이면 131대 질병 안내는 빼고 보여준다
    const notes = [m.note, c.note, half && full131 ? I.halfNote : '']
      .filter((n) => n && !(st.cause === 's' && n.includes('131')));
    $('outNote').textContent = notes.join(' ');

    $('yearWrap').hidden = !full131;
    setOn('#cases .case', (b) => [...b.parentElement.children].indexOf(b) === st.c);
    setOn('#methods button', (b) => [...b.parentElement.children].indexOf(b) === st.m);
    setOn('[data-cause]', (b) => b.dataset.cause === st.cause);
    setOn('[data-hosp]', (b) => Number(b.dataset.hosp) === st.hosp);
    setOn('[data-year]', (b) => Number(b.dataset.year) === st.year);
  }

  document.querySelectorAll('[data-cause]').forEach((b) => b.addEventListener('click', () => { st.cause = b.dataset.cause; render(); }));
  document.querySelectorAll('[data-hosp]').forEach((b) => b.addEventListener('click', () => { st.hosp = Number(b.dataset.hosp); render(); }));
  document.querySelectorAll('[data-year]').forEach((b) => b.addEventListener('click', () => { st.year = Number(b.dataset.year); render(); }));
  buildCases(); buildMethods(); render();
})();

/* 화면 효과 · 문의 */
(() => {
  'use strict';
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);
  const I = window.SURG_I18N;
  const won = (n) => Math.round(n).toLocaleString(I.loc);
  const cfg = window.SURG_CFG || {};

  // 카톡 안에서 바깥 브라우저로 못 넘어갔을 때 직접 누르는 버튼
  const kb = $('kbarBtn');
  if (kb) kb.href = (function(u){var m=/Android/i.test(navigator.userAgent)&&u.match(/^(https?):\/\/([^#]*)$/);return m?'intent://'+m[2]+'#Intent;scheme='+m[1]+';package=com.android.chrome;end':'kakaotalk://web/openExternal?url='+encodeURIComponent(u)})(location.href);

  function countUp(el) {
    const target = Number(el.dataset.count);
    if (!target || REDUCED) { el.textContent = won(target); return; }
    const dur = 1400; const start = performance.now();
    const tick = (now) => { const t = Math.min(1, (now - start) / dur); el.textContent = won(target * (1 - Math.pow(1 - t, 4))); if (t < 1) requestAnimationFrame(tick); };
    el.textContent = '0'; requestAnimationFrame(tick);
    setTimeout(() => { el.textContent = won(target); }, dur + 150);
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        if (e.target.classList.contains('is-in')) return;
        e.target.classList.add('is-in');
        e.target.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
  }

  const bar = $('progressBar'); const dock = $('dock'); const hero = $('hero');
  // 오래된 휴대폰·카톡 창에서 등장 효과가 안 걸려도 화면에 들어온 내용은 반드시 보이게
  const revealVisible = () => {
    const h = innerHeight || document.documentElement.clientHeight || 700;
    document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => {
      if (el.getBoundingClientRect().top < h * 0.95) {
        el.classList.add('is-in');
        el.querySelectorAll('[data-count]').forEach(countUp);
      }
    });
  };
  const onScroll = () => {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    dock.classList.toggle('is-on', y > hero.offsetHeight * 0.6);
    revealVisible();
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  addEventListener('pageshow', onScroll);
  onScroll();
  [400, 1500, 3500].forEach((t) => setTimeout(onScroll, t));

  const links = new Map([...document.querySelectorAll('[data-dock]')].map((a) => [a.dataset.dock, a]));
  if ('IntersectionObserver' in window) {
    const secIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.remove('is-active'));
        const hit = links.get(e.target.id);
        if (hit && !hit.classList.contains('dock__ask')) hit.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((_, id) => { const s = $(id); if (s) secIO.observe(s); });
  }

  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('is-on'), 2800);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (err) {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove(); return ok;
    }
  }
  const to = cfg.consultant ? I.consultantTo(cfg.consultant) : '';
  const say = (s) => { const t = to + s; return t.charAt(0).toUpperCase() + t.slice(1); };
  const MSG = {
    calc: () => say(I.msg.calc(window.SURG_PICK ? window.SURG_PICK() : '')),
    check: () => say(I.msg.check),
  };
  document.querySelectorAll('[data-copy-key]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ok = await copy(MSG[btn.dataset.copyKey]());
      toast(ok ? I.toastOk : I.toastFail);
    });
  });
})();
