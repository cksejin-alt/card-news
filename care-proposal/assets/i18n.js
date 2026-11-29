/* 간병인보험 제안서 — 화면에서 자동으로 채우는 문구의 언어별 표현
 * 언어는 <html lang>으로 정한다 (ko, zh-CN, ru, vi). config.js·app.js가 window.CARE_I18N을 쓴다.
 * 본문 번역은 각 언어 폴더의 index.html에 있다.
 */
(() => {
  'use strict';

  const num = (n) => Math.round(n).toLocaleString('ko-KR');
  // 러시아어 복수형: 1 год, 2~4 года, 5~ лет (11~14는 лет)
  const ruPlural = (n, one, few, many) => {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  };

  const L = {
    ko: {
      name: (n) => (/님$/.test(n) ? n : `${n} 고객님`),
      noName: '고객님',
      years: (n) => `${n}년`,
      age: (n) => `${n}세`,
      nth: (n) => `${n}년째`,
      months: (n) => `${n}개월`,
      money: (n) => (n % 10000 === 0 ? `${n / 10000}만원` : `${num(n)}원`),
      moneyShort: (n) => `${n / 10000}만`,
      bTerm: (t, p, m) => (t === 'r' ? `${p}년 갱신형` : `${p}년납 ${m}세만기`),
      plan: { a: '1안', b: '2안', aOnly: '지원일당', bOnly: '사용일당' },
      title: '간병인보험 제안서',
      marquee: {
        a: (t) => ['상해 · 질병 모두', '일반병원 · 요양병원', '1~180일 · 181일 이상', '본인부담금 없음', '간병인 직접 지원', '오른 간병비도 회사가 부담', `${t.aR} 갱신형`],
        b: (t) => ['일반병원 하루 15만원', '요양병원 하루 5만원', '20년 뒤 일당 2배', t.bTerm, '원하는 간병인 직접 선택'],
        both: (t) => ['상해 · 질병 모두', '일반병원 · 요양병원', '1~180일 · 181일 이상', '본인부담금 없음', '20년 뒤 체증 2배', t.bTerm],
      },
      copyTo: (c) => `${c} 컨설턴트님, `,
      copy: {
        aBoth: '1안(간병인 지원일당) 조금 더 자세히 알고 싶어요.', aOnly: '간병인 지원일당 조금 더 자세히 알고 싶어요.',
        bBoth: '2안(간병인 사용일당 체증형) 조금 더 자세히 알고 싶어요.', bOnly: '간병인 사용일당 조금 더 자세히 알고 싶어요.',
        both: '간병인보험 1안, 2안 비교해서 설명 부탁드려요.',
      },
      toastOk: '복사됐어요. 카톡 대화창에 붙여넣어 보내주세요',
      toastFail: '복사가 안 됐어요. 카톡으로 편하게 말씀 주세요',
      hosp: { care: '요양병원', general: '일반병원' },
      warnNow: '실제 간병비가 일당보다 많으면 차액은 직접 부담하셔야 해요.',
      warnLater: '그사이 간병비가 오르면 여전히 부족하게 느끼실 수 있어요.',
      chart: {
        tick: (y) => `${y}년`, zoneLong: (n) => `${n}년째부터`, zoneShort: (n) => `${n}년째~`,
        approx: (m) => `약 ${m}`, renewEst: '갱신 예상', renewAgain: '갱신 시 다시 정해짐', zero: '0원', paidOff: '납입 완료',
        tipTitle: (y) => `${y}년차 월 보험료`, est: ' (예상)', zeroPaid: '0원 · 납입 완료',
      },
    },
    'zh-CN': {
      name: (n) => `${n}客户`,
      noName: '尊敬的客户',
      years: (n) => `${n}年`,
      age: (n) => `${n}岁`,
      nth: (n) => `第${n}年`,
      months: (n) => `${n}个月`,
      money: (n) => `${num(n)}韩元`,
      moneyShort: (n) => `${n / 10000}万`,
      bTerm: (t, p, m) => (t === 'r' ? `每${p}年续保` : `缴费${p}年 · 保障至${m}岁`),
      plan: { a: '方案一', b: '方案二', aOnly: '护工派遣', bOnly: '护工费日额' },
      title: '护工保险方案',
      marquee: {
        a: (t) => ['意外 · 疾病均保障', '普通医院 · 疗养医院', '1~180天 · 181天以上', '无自付费用', '直接派遣护工', '护工费上涨也由公司承担', `每${t.aR}续保`],
        b: (t) => ['普通医院每天150,000韩元', '疗养医院每天50,000韩元', '20年后日额翻倍', t.bTerm, '自己挑选护工'],
        both: (t) => ['意外 · 疾病均保障', '普通医院 · 疗养医院', '1~180天 · 181天以上', '无自付费用', '20年后日额翻倍', t.bTerm],
      },
      copyTo: (c) => `${c}顾问您好，`,
      copy: {
        aBoth: '我想进一步了解方案一（护工派遣型日额）。', aOnly: '我想进一步了解护工派遣型日额。',
        bBoth: '我想进一步了解方案二（护工费用日额·递增型）。', bOnly: '我想进一步了解护工费用日额。',
        both: '请帮我比较说明一下方案一和方案二。',
      },
      toastOk: '已复制。请粘贴到KakaoTalk对话框发送',
      toastFail: '复制失败。请直接在KakaoTalk联系我们',
      hosp: { care: '疗养医院', general: '普通医院' },
      warnNow: '如果实际护工费高于日额，差额需要自己承担。',
      warnLater: '这期间护工费如果上涨，可能仍然会感觉不够。',
      chart: {
        tick: (y) => `${y}年`, zoneLong: (n) => `第${n}年起`, zoneShort: (n) => `第${n}年~`,
        approx: (m) => `约${m}`, renewEst: '续保预估', renewAgain: '续保时重新确定', zero: '0韩元', paidOff: '缴费完成',
        tipTitle: (y) => `第${y}年 月保费`, est: '（预估）', zeroPaid: '0韩元 · 缴费完成',
      },
    },
    ru: {
      name: (n) => n,
      noName: 'Уважаемый клиент',
      years: (n) => `${n} ${ruPlural(n, 'год', 'года', 'лет')}`,
      age: (n) => `${n} ${ruPlural(n, 'год', 'года', 'лет')}`,
      nth: (n) => `${n}-й год`,
      months: (n) => `${n} ${ruPlural(n, 'месяц', 'месяца', 'месяцев')}`,
      money: (n) => `${num(n)} вон`,
      moneyShort: (n) => `${n / 1000} тыс.`,
      bTerm: (t, p, m) => (t === 'r' ? `продление каждые ${p} ${ruPlural(p, 'год', 'года', 'лет')}` : `взносы ${p} ${ruPlural(p, 'год', 'года', 'лет')}, защита до ${m} лет`),
      plan: { a: 'Вариант 1', b: 'Вариант 2', aOnly: 'Сиделка', bOnly: 'Выплата' },
      title: 'Страхование сиделки: предложение',
      marquee: {
        a: (t) => ['Травмы и болезни', 'Обычная больница и больница ухода', '1–180 дней и дольше', 'Без доплат', 'Сиделка от страховой', 'Рост цен на сиделку — за счёт компании', `продление каждые ${t.aR}`],
        b: (t) => ['Обычная больница: 150,000 вон в день', 'Больница ухода: 50,000 вон в день', 'Через 20 лет выплата ×2', t.bTerm, 'Сиделку выбираете сами'],
        both: (t) => ['Травмы и болезни', 'Обычная больница и больница ухода', '1–180 дней и дольше', 'Без доплат', 'Через 20 лет выплата ×2', t.bTerm],
      },
      copyTo: (c) => `${c}, здравствуйте! `,
      copy: {
        aBoth: 'Хочу узнать подробнее о варианте 1 (сиделка от страховой).', aOnly: 'Хочу узнать подробнее о страховке с предоставлением сиделки.',
        bBoth: 'Хочу узнать подробнее о варианте 2 (выплата на сиделку).', bOnly: 'Хочу узнать подробнее о выплате на сиделку.',
        both: 'Пожалуйста, сравните для меня варианты 1 и 2.',
      },
      toastOk: 'Скопировано. Вставьте в чат KakaoTalk и отправьте',
      toastFail: 'Не удалось скопировать. Просто напишите нам в KakaoTalk',
      hosp: { care: 'больница ухода', general: 'обычная больница' },
      warnNow: 'Если сиделка стоит дороже дневной выплаты, разницу придётся доплачивать самим.',
      warnLater: 'Если за это время цены на сиделку вырастут, выплаты может по-прежнему не хватать.',
      chart: {
        tick: (y) => `${y}`, zoneLong: (n) => `с ${n}-го года`, zoneShort: (n) => `${n}-й год~`,
        approx: (m) => `≈ ${m}`, renewEst: 'прогноз при продлении', renewAgain: 'пересчёт при продлении', zero: '0 вон', paidOff: 'взносы завершены',
        tipTitle: (y) => `${y}-й год, взнос в месяц`, est: ' (прогноз)', zeroPaid: '0 вон · взносы завершены',
      },
    },
    vi: {
      name: (n) => `Quý khách ${n}`,
      noName: 'Quý khách',
      years: (n) => `${n} năm`,
      age: (n) => `${n} tuổi`,
      nth: (n) => `năm thứ ${n}`,
      months: (n) => `${n} tháng`,
      money: (n) => `${num(n)} won`,
      moneyShort: (n) => `${n / 1000}k`,
      bTerm: (t, p, m) => (t === 'r' ? `tái tục mỗi ${p} năm` : `đóng phí ${p} năm, bảo hiểm đến ${m} tuổi`),
      plan: { a: 'Phương án 1', b: 'Phương án 2', aOnly: 'Cử người chăm', bOnly: 'Trợ cấp chăm' },
      title: 'Đề xuất bảo hiểm chăm bệnh',
      marquee: {
        a: (t) => ['Tai nạn và bệnh tật', 'Bệnh viện thường và điều dưỡng', '1–180 ngày và lâu hơn', 'Không phải tự trả', 'Cử người chăm bệnh tận nơi', 'Chi phí chăm bệnh tăng — công ty chịu', `tái tục mỗi ${t.aR}`],
        b: (t) => ['Bệnh viện thường: 150,000 won/ngày', 'Bệnh viện điều dưỡng: 50,000 won/ngày', 'Sau 20 năm tăng gấp đôi', t.bTerm, 'Tự chọn người chăm bệnh'],
        both: (t) => ['Tai nạn và bệnh tật', 'Bệnh viện thường và điều dưỡng', '1–180 ngày và lâu hơn', 'Không phải tự trả', 'Sau 20 năm tăng gấp đôi', t.bTerm],
      },
      copyTo: (c) => `Chào tư vấn viên ${c}, `,
      copy: {
        aBoth: 'tôi muốn tìm hiểu thêm về Phương án 1 (cử người chăm bệnh).', aOnly: 'tôi muốn tìm hiểu thêm về bảo hiểm cử người chăm bệnh.',
        bBoth: 'tôi muốn tìm hiểu thêm về Phương án 2 (trợ cấp thuê người chăm bệnh).', bOnly: 'tôi muốn tìm hiểu thêm về trợ cấp thuê người chăm bệnh.',
        both: 'nhờ anh/chị so sánh giúp tôi Phương án 1 và Phương án 2.',
      },
      toastOk: 'Đã sao chép. Hãy dán vào KakaoTalk và gửi nhé',
      toastFail: 'Chưa sao chép được. Hãy nhắn cho chúng tôi qua KakaoTalk',
      hosp: { care: 'bệnh viện điều dưỡng', general: 'bệnh viện thông thường' },
      warnNow: 'Nếu chi phí người chăm bệnh cao hơn trợ cấp, phần chênh lệch quý khách phải tự trả.',
      warnLater: 'Nếu trong thời gian đó chi phí chăm bệnh tăng, có thể vẫn cảm thấy không đủ.',
      chart: {
        tick: (y) => `${y}`, zoneLong: (n) => `từ năm ${n}`, zoneShort: (n) => `năm ${n}~`,
        approx: (m) => `khoảng ${m}`, renewEst: 'dự kiến khi tái tục', renewAgain: 'tính lại khi tái tục', zero: '0 won', paidOff: 'đã đóng xong',
        tipTitle: (y) => `Năm thứ ${y} · phí/tháng`, est: ' (dự kiến)', zeroPaid: '0 won · đã đóng xong',
      },
    },
  };

  const raw = (document.documentElement.getAttribute('lang') || 'ko').toLowerCase();
  const key = raw.startsWith('zh') ? 'zh-CN' : (raw.startsWith('ru') ? 'ru' : (raw.startsWith('vi') ? 'vi' : 'ko'));
  window.CARE_I18N = { lang: key, ...L[key] };
})();
