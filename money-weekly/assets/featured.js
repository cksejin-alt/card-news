/* 홈 '이번 주 특집'을 자료마다 돌려 보여 준다 (보스 요청 2026-12-06: "접속하면 ISA만 나오는데 수시로 다른거로 바뀌게").
   - 접속할 때마다 지난번과 다른 자료로 시작하고, 보는 동안 7초마다 다음 자료로 넘어가요(손가락을 대거나 마우스를 올리면 멈춤).
   - end(YYYY-MM-DD, 한국 날짜)가 지난 자료는 자동으로 빠져요.
   - 새 자료를 게시하면 이 목록 맨 앞에 한 줄 추가하세요. 숫자는 그 자료 페이지에 있는 숫자만 씁니다. */
window.MW_FEATURED = [
  { id: '2026-12-14-onnuri', tag: '생활비 절약', end: '2026-12-31',
    h2: ['디지털 온누리상품권', '12월 31일까지 10% 할인', ''],
    title: '디지털 온누리상품권<br>12월 31일까지 10% 할인',
    desc: '디지털 온누리상품권 10% 특별 할인은 12월 10일부터 31일까지, 1인 누적 100만 원(12월 일반 할인 한도와 별도). 디지털온누리 앱에서 충전하면 자동 적용, 예산이 소진되면 일찍 끝날 수 있어요.',
    img: 'assets/issues/2026-12-14-onnuri/onnuri-hero.jpg',
    chip: ['예산 소진 시 조기 종료', '2026.12.31'],
    stats: [['특별 할인 10% · 100만 원어치', '아낌 10만 원', '90만 원 결제 · 1인 누적 100만 원 한도'], ['일반 할인 7% · 100만 원어치', '아낌 7만 원', '93만 원 결제 · 12월 일반 한도 100만 원'], ['둘 다 · 200만 원어치', '아낌 17만 원', '183만 원 결제 · 10만 원 + 7만 원']] },
  { id: '2026-12-10-hybrid', tag: '세금·절세', end: '2026-12-31',
    h2: ['하이브리드차 세금 감면', '12월 31일 반출분까지', ''],
    title: '하이브리드차 세금 감면<br>12월 31일 반출분까지',
    desc: '하이브리드차 개별소비세 감면은 한 대당 최대 70만 원, 교육세·부가세까지 최대 약 100만 원. 현행 법은 2026년 12월 31일까지 공장·보세구역에서 반출되는 차까지, 계약일이 아니라 반출일이 기준이에요.',
    img: 'assets/issues/2026-12-10-hybrid/hybrid-hero.jpg',
    chip: ['현행 법 기준 반출일', '2026.12.31'],
    stats: [['개별소비세', '감면 70만 원', '한 대당 한도 · 개소세가 더 적으면 그만큼만'], ['교육세 (개소세의 30%)', '함께 줄어 21만 원', '개별소비세가 줄면 따라서 줄어요'], ['부가세까지 합치면', '최대 약 100만 원', '70만 + 21만 + 부가세 약 9만 원']] },
  { id: '2026-12-09-marriage', tag: '세금·절세', end: '2026-12-31',
    h2: ['혼인신고 하셨다면', '세금 50만 원 공제', ''],
    title: '혼인신고 하셨다면<br>세금 50만 원 공제',
    desc: '2024~2026년에 혼인신고한 분은 신고한 해의 소득세에서 1인 50만 원(생애 한 번). 부부 각각 받으면 최대 100만 원, 연말정산 때 혼인관계증명서 1장.',
    img: 'assets/issues/2026-12-09-marriage/marriage-hero.jpg',
    chip: ['현행 조문 기준', '2026.12.31'],
    stats: [['한 사람만 소득세 있음', '공제 50만 원', '소득이 없는 배우자는 줄일 세금이 없어요'], ['한 사람 소득세가 30만 원', '공제 30만 원', '낼 세금보다 더 많이 줄지는 않아요'], ['맞벌이 · 각자 50만 원 이상', '공제 100만 원', '50만 원 + 50만 원 · 부부 각각']] },
  { id: '2026-12-08-yearend', tag: '세금·절세', end: '2026-12-18',
    h2: ['13월의 월급', '미리 계산해 보세요', ''],
    title: '연말정산 미리보기 12월 18일까지<br>남은 공제 미리 확인',
    desc: '1~9월 카드 사용액으로 내년 1월 예상 환급액을 미리 계산. 카드 공제는 총급여 25% 넘는 부분부터. 남은 공제 30초 확인.',
    img: 'assets/issues/2026-12-08-yearend/yearend-hero.jpg',
    chip: ['미리보기 마감', '2026.12.18'],
    stats: [['1년 카드 사용 900만 원', '공제 0원', '25%(1,000만 원)를 못 넘으면 카드 공제 없음'], ['1,200만 원 모두 신용카드', '공제 30만 원', '넘은 200만 원 × 15%'], ['넘은 200만 원은 체크카드', '공제 60만 원', '신용카드 1,000만 원 + 체크카드 200만 원 · 200만 원 × 30%']] },
  { id: '2026-12-08-nuri', tag: '지원금·환급', end: '2026-12-31',
    h2: ['문화누리카드 잔액,', '올해 안에 써야 해요', ''],
    title: '문화누리카드 지원금 잔액, 12월 31일 지나면 사라져요',
    desc: '1인 연 15만 원 지원금은 다음 해로 넘어가지 않아요. 남은 금액 확인 방법과 쓸 수 있는 곳, 연말 취소 주의점까지 30초 확인.',
    img: 'assets/issues/2026-12-08-nuri/nuri-hero.jpg',
    chip: ['사용 마감', '12월 31일'],
    stats: [['남은 지원금 5만 원을 그대로 두면','반납 5만 원','12월 31일 24시 이후 남은 지원금은 국가로 자동 반납(본인충전금은 별도)'],['12월 24일 결제 → 29일 취소','복구 3~5일 뒤','복구가 해를 넘기면 그 금액도 반납돼요(공식 안내 예시)'],['12월 31일 23시 59분 전에 사용','반납 0원','기한 안에 등록 가맹점에서 결제한 만큼은 내 문화생활비로 쓰여요']] },
  { id: '2026-12-08-withhold', tag: '사장님 전용', end: '2026-12-31',
    h2: ['매달 하던 원천세 신고,', '1년에 2번으로', ''],
    title: '직원 있는 사장님, 원천세 1년 2번 신고 12월 31일까지 신청',
    desc: '상시고용인원 20명 이하라면 매달 하던 원천세 신고·납부를 7월·1월 두 번으로. 2027년 상반기분 신청은 12월 31일까지. 30초 확인.',
    img: 'assets/issues/2026-12-08-withhold/withhold-hero.jpg',
    chip: ['신청 마감', '12월 31일'],
    stats: [['지금처럼 매달 신고·납부','1년 12번','월급 준 달의 다음 달 10일마다 신고서 + 납부'],['반기별 납부 승인을 받으면','1년 2번','1~6월분 7월 10일 · 7~12월분 다음 해 1월 10일'],['12월 31일까지 신청하면','첫 신고 2027.7월','2027년 1~6월분을 7월에 한 번에 신고·납부']] },
  { id: '2026-12-08-kamco', tag: '금리·대출·부동산', end: '2026-12-31',
    h2: ['밀린 빚 독촉,', '숨 돌리고 다시 시작하는 길', ''],
    title: '캠코 개인연체채권 매입펀드, 12월 말 신청 마감',
    desc: '밀린 빚 추심 부담을 덜고, 형편에 맞게 조정하는 길. 신복위 채무조정이 안 됐던 분은 본인 신청 길도 있어요. 30초 확인.',
    img: 'assets/issues/2026-12-08-kamco/kamco-hero.jpg',
    chip: ['신청 마감', '12월 말'],
    stats: [['매입되면 먼저','추심 유보','연체가산이자 면제 · 상환 요구 같은 적극적 추심을 유보해요'],['형편에 맞게 나눠서','최장 10년','장기 분할상환 · 형편에 따라 상환유예도'],['형편이 많이 어렵다면','최대 60%','채무 감면 · 상환능력·소득 회복 정도에 따라 달라요']] },
  { id: '2026-12-08-saechul', tag: '사장님 전용', end: '2026-12-31',
    h2: ['사장님 대출 부담,', '새출발기금으로 덜기', ''],
    title: '사장님 빚 부담 덜어주는 새출발기금, 신청은 12월까지',
    desc: '2020년 4월~2025년 6월 중 사업한 소상공인·자영업자 대상. 상환기간 연장·금리 조정, 3개월 이상 연체면 심사 후 원금 조정도. 대상인지 30초 확인.',
    img: 'assets/issues/2026-12-08-saechul/saechul-hero.jpg',
    chip: ['신청', '2026년 12월까지'],
    stats: [['연체 10~89일, 또는 폐업·6개월 이상 휴업 등','원금 그대로','대신 금리 조정·상환기간 연장 (부실우려차주)'],['3개월 이상 연체','원금 조정 최대 80%','재산·상환능력 심사 후 무담보 대출에서 0~80% (부실차주) · 감면이 없을 수도 있어요'],['저소득·사회취약계층 + 3개월 이상 연체','원금 조정 최대 90%','요건에 따라 거치 최대 3년 · 상환 최대 20년']] },
  { id: '2026-12-08-hire', tag: '사장님 전용', end: '2026-12-31',
    h2: ['직원 뽑으셨다면,', '신청 날짜부터 확인', ''],
    title: '직원 뽑은 사장님, 고용장려금 신청 날짜 연말 점검',
    desc: '청년 1명당 1년 최대 720만 원. 채용일부터 3개월 안에 참여신청, 지원금은 회차마다 신청 기간. 우리 가게 해당 여부 30초 확인.',
    img: 'assets/issues/2026-12-08-hire/hire-hero.jpg',
    chip: ['올해 채용분', '12월 31일까지'],
    stats: [['1회차 · 6개월분 최대 360만 원','마감 10월 31일','6개월 되는 날(8월 22일)의 다음 달부터 2개월'],['2회차 · 3개월분 최대 180만 원','마감 다음 해 1월 31일','9개월 되는 날(11월 22일)의 다음 달부터 2개월'],['3회차 · 3개월분 최대 180만 원','마감 다음 해 4월 30일','12개월 되는 날(다음 해 2월 22일)의 다음 달부터 2개월']] },
  { id: '2026-12-08-youthtax', tag: '세금·절세',
    h2: ['중소기업 다니는 청년,', '소득세 90% 감면', ''],
    title: '중소기업 다니는 청년, 소득세 90% 감면 신청하셨어요?',
    desc: '청년은 5년간 소득세 90%, 1년 200만 원 한도. 회사에 신청서 1장, 늦게 내도 취업일부터 적용. 나도 해당되는지 30초 확인.',
    img: 'assets/issues/2026-12-08-youthtax/youthtax-hero.jpg',
    chip: ['1년 한도', '200만 원'],
    stats: [['청년 · 1년 소득세 40만 원','감면 36만 원','40만 원 × 90% · 내는 세금은 4만 원'],['60세 이상 · 1년 소득세 100만 원','감면 70만 원','100만 원 × 70% · 3년 동안'],['청년 · 1년 소득세 300만 원','감면 200만 원','90%면 270만 원이지만 1년 한도 200만 원']] },
  { id: '2026-12-07-jongbu', tag: '세금·절세', end: '2026-12-15',
    h2: ['종부세 고지서 받으셨나요', '300만 원 넘으면 나눠 내기', ''],
    title: '종부세 12월 15일까지<br>300만 원 넘으면 나눠 내기',
    desc: '납부세액 300만 원 초과면 이자 부담 없이 일부를 내년 6월 15일까지 분납. 분납 신청도 12월 15일까지. 30초 확인.',
    img: 'assets/issues/2026-12-07-jongbu/jongbu-hero.jpg',
    chip: ['분납분 납부기한', '2027.6.15'],
    stats: [['납부세액 300만 원', '분납 불가', "300만 원 '초과'일 때만 가능 · 12/15까지 전액"], ['납부세액 400만 원', '최대 100만 원', '12/15까지 300만 원 · 6/15까지 100만 원'], ['납부세액 1,000만 원', '최대 500만 원', '12/15까지 500만 원 · 6/15까지 500만 원']] },
  { id: '2026-12-06-yellow', tag: '사장님 전용', end: '2026-12-31',
    h2: ['사장님 노란우산, 올해 소득공제는', '12월 31일 납입분까지', ''],
    title: '사장님 노란우산<br>올해 공제는 12월 31일까지',
    desc: '사업소득금액에 따라 연 200만~600만 원까지 소득공제. 올해 낸 부금이 한도보다 적다면 연말 전에 확인해 보세요.',
    img: 'assets/issues/2026-12-06-yellow/yellow-hero.jpg',
    chip: ['연 소득공제 한도', '최대 600만 원'],
    stats: [['사업소득금액 3,000만 원 · 600만 원 납입', '약 99만 원', '한도 600만 원 × 세율 16.5% 가정'], ['사업소득금액 7,000만 원 · 400만 원 납입', '약 106만 원', '한도 400만 원 × 세율 26.4% 가정'], ['사업소득금액 1억 2,000만 원 · 200만 원 납입', '약 77만 원', '한도 200만 원 × 세율 38.5% 가정']] },
  { id: '2026-12-03-prepay', tag: '금리·대출·부동산', end: '2026-12-31',
    h2: ['디딤돌 대출 미리 갚아도', '수수료 0원', '은 12월 31일까지'],
    title: '디딤돌·신생아 특례 대출<br>중도상환수수료 면제 12/31까지',
    desc: '집 살 때 받은 디딤돌 계열 대출은 2026년 12월 31일 상환분까지 미리 갚아도 수수료가 없어요. 내 대출이 해당되는지 30초면 확인돼요.',
    img: 'assets/issues/2026-12-03-prepay/prepay-hero.jpg',
    chip: ['수수료', '0원'],
    stats: [['대출 6개월 · 5,000만 원 갚기', '25만 원', '원래 수수료, 12/31까지 0원'], ['대출 1년 · 3,000만 원 갚기', '12만 원', '원래 수수료, 12/31까지 0원'], ['대출 3년이 지났다면', '0원', '원래도 수수료가 없어요']] },
  { id: '2026-11-29-pension', tag: '연금·노후', end: '2026-12-31',
    h2: ['연금저축·IRP, 12월 31일까지 넣으면', '세금 최대 148만 5천 원', ''],
    title: '연금저축·IRP<br>12월 31일까지 넣으면 세액공제',
    desc: '합산 900만 원까지 세액공제 13.2~16.5%. 낼 세금이 있으면 연말정산에서 돌려받아요. 넣기 전 알아 둘 점까지 정리했어요.',
    img: 'assets/issues/2026-11-29-pension/pension-hero.jpg',
    chip: ['세금 최대', '148만 5천 원'],
    stats: [['연금저축만 300만 원', '49만 5천 원', '총급여 5,500만 원 이하 16.5%'], ['연금저축만 600만 원', '99만 원', '연금저축 한도 꽉 채움'], ['연금저축 600 + IRP 300만 원', '148만 5천 원', '합산 한도 900만 원']] },
  { id: '2026-11-29-cheongyak', tag: '세금·절세', end: '2026-12-31',
    h2: ['청약통장, 12월 31일까지 넣은 돈', '최대 120만 원', ' 소득공제'],
    title: '청약통장 있으세요?<br>12월 31일까지 넣으면 세금이 줄어요',
    desc: '무주택 세대주·총급여 7천만 원 이하라면 연 300만 원 납입까지 40% 소득공제. 무주택확인서 제출도 체크하세요.',
    img: 'assets/issues/2026-11-29-cheongyak/cheongyak-hero.jpg',
    chip: ['소득공제 최대', '120만 원'],
    stats: [['월 10만 원 (1년 120만 원)', '공제 48만 원', '예상 절세 약 3만~8만 원'], ['월 20만 원 (1년 240만 원)', '공제 96만 원', '예상 절세 약 6만~16만 원'], ['월 25만 원 (1년 300만 원)', '공제 120만 원', '예상 절세 약 8만~20만 원']] },
  { id: '2026-11-29-rent', tag: '세금·절세', end: '2026-12-31',
    h2: ['월세 사시나요? 낸 월세의', '최대 17%', ' 돌려받기'],
    title: '월세 세액공제<br>낸 월세의 최대 17% 돌려받기',
    desc: '무주택 세대주·총급여 8천만 원 이하. 연 1,000만 원 한도, 최대 170만 원. 연말 전 전입신고와 이체 내역을 확인하세요.',
    img: 'assets/issues/2026-11-29-rent/rent-hero.jpg',
    chip: ['세액공제 최대', '170만 원'],
    stats: [['월 50만 원 (1년 600만 원)', '공제 102만 원', '15%면 90만 원'], ['월 70만 원 (1년 840만 원)', '공제 142만 8천 원', '15%면 126만 원'], ['월 90만 원 (1년 1,080만 원)', '공제 170만 원', '1,000만 원까지만 인정']] },
  { id: '2026-11-29-energy', tag: '지원금·환급', end: '2026-12-31',
    h2: ['에너지바우처, 12월 31일까지 신청하면', '최대 70만 원', ''],
    title: '에너지바우처<br>냉·난방비 1년 최대 70만 1,300원',
    desc: '기초생활 급여 + 노인·영유아·장애인·다자녀 등이 있는 가구. 난방비·전기요금에 써요. 신청은 12월 31일까지예요.',
    img: 'assets/issues/2026-11-29-energy/energy-hero.jpg',
    chip: ['1년 최대', '70만 원'],
    stats: [['1인 세대', '29만 5,200원', '1년 지원액'], ['2인 · 3인 세대', '40만~53만 원', '1년 지원액'], ['4인 이상 세대', '70만 1,300원', '1년 지원액']] },
  { id: '2026-11-26-gohyang', tag: '세금·절세', end: '2026-12-31',
    h2: ['고향사랑기부 10만 원이면', '세액공제 10만 원', ''],
    title: '고향사랑기부 10만 원<br>세액공제 최대 10만 원',
    desc: '10만 원까지는 100% 세액공제에 답례품 최대 3만 원 상당. 12월 31일 기부분까지 올해 연말정산에 들어가요.',
    img: 'assets/issues/2026-11-26-gohyang/gohyang-hero.jpg',
    chip: ['공제+답례품', '최대 13만 원'],
    stats: [['10만 원 기부', '공제 10만 원', '답례품 최대 3만 원 상당'], ['20만 원 기부', '공제 14만 4천 원', '답례품 최대 6만 원 상당'], ['100만 원 기부 (일반 지역)', '공제 27만 6천 원', '답례품 최대 30만 원 상당']] },
  { id: '2026-11-29-voucher', tag: '사장님 전용', end: '2026-12-31',
    h2: ['사장님 바우처 25만 원,', '12월 31일', ' 지나면 사라져요'],
    title: '사장님 경영안정 바우처 25만 원<br>12월 31일 지나면 회수',
    desc: '공과금·4대 보험료·연료비에 쓰는 소상공인 경영안정 바우처. 안 쓰면 회수돼요. 아직 안 받았다면 12월 18일(잠정)까지 신청.',
    img: 'assets/issues/2026-11-29-voucher/voucher-hero.jpg',
    chip: ['사업체당', '25만 원'],
    stats: [['지원액', '25만 원', '사업체당'], ['사용 기한', '12월 31일', '안 쓰면 국고 회수'], ['아직 안 받았다면', '12월 18일', '신청 마감(잠정)']] },
  { id: '2026-11-29-cartax', tag: '생활비 절약', end: '2027-01-31',
    h2: ['자동차세, 1월에 한 번에 내면', '약 4.6%', ' 덜 내요'],
    title: '차 있으세요?<br>자동차세 1월 연납으로 덜 내기',
    desc: '1월 연납이면 약 4.6% 공제(2026년 기준). 위택스·이택스에서 신청하면 돼요.',
    img: 'assets/issues/2026-11-29-cartax/cartax-hero.jpg',
    chip: ['1월 연납', '약 4.6% 공제'],
    stats: [['1년 자동차세 30만 원', '약 1만 4천 원', '2026년 공제율 기준'], ['1년 자동차세 50만 원', '약 2만 3천 원', '2026년 공제율 기준'], ['1년 자동차세 80만 원', '약 3만 7천 원', '2026년 공제율 기준']] },
  { id: '2026-11-29-telecom', tag: '생활비 절약',
    h2: ['기초연금 받는 어르신, 휴대폰 요금', '최대 50%', ' 감면'],
    title: '부모님 기초연금 받으세요?<br>휴대폰 요금 50% 감면',
    desc: '기초연금 수급 어르신 휴대폰 요금 50%, 월 최대 1만 2,100원 감면. 신청해야 적용돼요. 전화 1523·복지로·주민센터.',
    img: 'assets/issues/2026-11-29-telecom/telecom-hero.jpg',
    chip: ['1년 최대', '14만 5,200원'],
    stats: [['월 요금 2만 원', '감면 1만 원', '1년이면 12만 원'], ['월 요금 3만 원', '감면 1만 2,100원', '최대치 적용'], ['월 요금 5만 원 이상', '감면 1만 2,100원', '1년이면 약 14만 5천 원']] },
  { id: '2026-11-29-jeonse', tag: '금리·대출·부동산',
    h2: ['1주택자 전세대출,', '2027년 1월부터', ' 달라져요'],
    title: '1주택자 전세대출<br>2027년 1월부터 달라지는 점',
    desc: '보증비율 축소, 살지 않고 세 준 1주택자 보증 제한, DSR 소득 계산 변경. 내 경우를 30초 만에 확인해 보세요.',
    img: 'assets/issues/2026-11-29-jeonse/jeonse-hero.jpg',
    chip: ['보증비율', '수도권 70%'],
    stats: [['1주택자 보증비율', '수도권 70%', '그 외 지역 80%'], ['살지 않고 세 준 1주택자', '원칙 제한', '수도권·규제지역 아파트'], ['DSR 소득 계산', '평균 소득', '20% 초과 상승 2년, 30% 초과 3년']] },
  { id: '2026-11-29-hidden', tag: '지원금·환급',
    h2: ['잠자는 내 돈,', '휴대폰으로 무료', ' 조회'],
    title: '숨은 내 돈 찾기<br>공식 조회처 4곳 무료',
    desc: '잠자는 통장, 안 찾은 세금 환급금, 카드포인트, 통신비 환급금. 공식 무료 조회처 네 곳을 정리했어요.',
    img: 'assets/issues/2026-11-29-hidden/hidden-hero.jpg',
    chip: ['조회 비용', '무료'],
    stats: [['공식 조회처', '4곳', '통장·세금·카드포인트·통신비'], ['조회 비용', '무료', '본인 인증 후 조회'], ['필요한 것', '휴대폰', '언제든 조회']] },
  { id: '2026-11-3-isa', tag: '세금·절세',
    h2: ['수익에 붙는 세금 15.4%,', '0원', '으로 만드는 통장'],
    title: '아직도 ISA 모르세요?<br>만능 절세 통장 5분 정리',
    desc: '이자·배당 수익 200만 원까지 세금 0원. 서민형이라면 400만 원까지. 누가 가입할 수 있는지, 꼭 지켜야 할 규칙 4가지까지 정리했어요.',
    img: 'assets/issues/2026-11-3-isa/isa-cover.jpg',
    chip: ['세금 최대', '46만 원'],
    stats: [['일반 계좌 이자·배당 세금', '15.4%', '수익이 나면 바로 떼어 가요'], ['ISA 비과세 한도 (일반형)', '200만 원', '서민형은 400만 원까지'], ['3년 수익 300만 원일 때 절약', '최대 46만 원', '일반 계좌 대비, 서민형 기준']] }
];

(function () {
  // 번역 홈은 assets/featured-<lang>.js 가 먼저 MW_FEATURED_LANG 을 정해 둔다
  var list = window.MW_FEATURED_LANG || window.MW_FEATURED || [];
  var dotLabel = window.MW_FEATURED_DOT || '{n}번째 자료 보기';
  var today = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  list = list.filter(function (x) { return !x.end || today <= x.end; });
  var sec = document.querySelector('[data-featured]');
  if (!list.length || !sec) return;

  var KEY = 'mw-featured-last';
  var last = null;
  try { last = localStorage.getItem(KEY); } catch (e) {}
  var pool = list.length > 1 ? list.filter(function (x) { return x.id !== last; }) : list;
  var cur = list.indexOf(pool[Math.floor(Math.random() * pool.length)]);

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var href = function (x) { return 'issues/' + x.id + '.html'; };
  // 보내기 화면이 붙인 보낸 사람·고객·전화(from·to·p)를 자료 링크에도 이어 붙인다
  var keepFrom = function (u) {
    var q = new URLSearchParams(location.search), out = new URLSearchParams();
    ['from', 'to', 'p'].forEach(function (k) { if (q.get(k)) out.set(k, q.get(k)); });
    var s = out.toString(); return s ? u + '?' + s : u;
  };

  // 점 버튼(어떤 자료가 몇 번째인지)
  var dots = $('[data-feat-dots]', sec);
  if (dots && list.length > 1) {
    dots.innerHTML = list.map(function (x, i) { return '<button type="button" aria-label="' + esc(dotLabel.replace('{n}', i + 1)) + '" data-i="' + i + '"></button>'; }).join('');
  }

  function render(i, first) {
    var x = list[i];
    var box = $('.feature', sec);
    var paint = function () {
      $('[data-feat-h2]', sec).innerHTML = x.h2html || (esc(x.h2[0]) + '<br><span class="accent">' + esc(x.h2[1]) + '</span>' + esc(x.h2[2] || ''));
      var a = $('.feature-main', sec); a.setAttribute('href', keepFrom(href(x)));
      $('.pic img', a).setAttribute('src', x.img);
      $('.tag', a).innerHTML = '<iconify-icon icon="solar:document-text-linear"></iconify-icon>' + esc(x.tag);
      if (x.h2html) $('h3', a).textContent = x.title; else $('h3', a).innerHTML = x.title;
      $('.txt p', a).textContent = x.desc;
      var st = sec.querySelectorAll('.stat .core');
      x.stats.forEach(function (s, k) {
        if (!st[k]) return;
        st[k].innerHTML = '<div class="k">' + esc(s[0]) + '</div><div class="v num">' + esc(s[1]) + '</div><div class="s">' + esc(s[2]) + '</div>';
      });
      if (dots) Array.prototype.forEach.call(dots.children, function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      // 맨 위 영역도 같은 자료로
      var go = document.querySelector('[data-feat-go]'); if (go) go.setAttribute('href', keepFrom(href(x)));
      var chip = document.querySelector('[data-feat-chip]'); if (chip) chip.innerHTML = esc(x.chip[0]) + '<b class="num">' + esc(x.chip[1]) + '</b>';
      var cards = document.querySelectorAll('[data-feat-card]');
      for (var k = 0; k < cards.length; k++) cards[k].setAttribute('src', list[(i + k) % list.length].img);
      if (box) box.classList.remove('feat-out');
    };
    if (first || !box) return paint();
    box.classList.add('feat-out');
    setTimeout(paint, 280);
  }

  render(cur, true);
  try { localStorage.setItem(KEY, list[cur].id); } catch (e) {}

  if (list.length < 2) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var paused = false, timer = null;
  function next() { cur = (cur + 1) % list.length; render(cur); }
  function start() { if (reduce) return; clearInterval(timer); timer = setInterval(function () { if (!paused && !document.hidden) next(); }, 7000); }
  sec.addEventListener('mouseenter', function () { paused = true; });
  sec.addEventListener('mouseleave', function () { paused = false; });
  sec.addEventListener('touchstart', function () { paused = true; setTimeout(function () { paused = false; }, 8000); }, { passive: true });
  if (dots) dots.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    cur = +b.getAttribute('data-i'); render(cur); start();
  });
  start();
})();
