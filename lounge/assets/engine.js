/* 이관고객 분석 엔진 — 고객 정보 → 유형·첫 터치·2차 터치 추천·로드맵 */
(function () {
  'use strict';
  const C = () => window.TC_CONTENT || {};

  const PRODUCTS = ['실손', '암·건강', '운전자', '종신·정기', '어린이', '화재·재물', '연금·저축'];
  const JOBS = ['직장인', '자영업', '주부', '은퇴', '공무원·교사', '전문직', '사회초년생', '기타'];
  const REGIONS = ['천안 동남구', '천안 서북구', '아산', '세종', '평택', '청주', '대전', '서울·경기', '기타 지역'];
  const NEAR = { '천안 동남구': 0, '천안 서북구': 0, '아산': 1, '세종': 2, '평택': 2, '청주': 2, '대전': 3, '서울·경기': 3, '기타 지역': 3 };
  const BRANCHES = ['천안본부', '천안다솔본부', '천안탑본부', '천안가람본부'];

  const METHODS = {
    sms: { label: '문자', icon: 'solar:chat-round-dots-linear' },
    call: { label: '전화', icon: 'solar:phone-calling-linear' },
    gift: { label: '택배 선물', icon: 'solar:gift-linear' },
    letter: { label: '손편지', icon: 'solar:letter-linear' },
    policy: { label: '증권 전달', icon: 'solar:document-text-linear' },
    visit: { label: '직접 방문', icon: 'solar:map-point-wave-linear' },
    check: { label: '보장 점검', icon: 'solar:shield-check-linear' },
    season: { label: '계절 안부', icon: 'solar:leaf-linear' }
  };
  const RESULTS = {
    good: { label: '반갑게 응대', icon: 'solar:smile-circle-linear', tone: 'sage' },
    ok: { label: '연락 닿음', icon: 'solar:check-circle-linear', tone: 'gold' },
    miss: { label: '부재·미응답', icon: 'solar:clock-circle-linear', tone: '' },
    no: { label: '거절·연락 사양', icon: 'solar:bell-off-linear', tone: 'rose' }
  };

  function ageBand(age) { return age < 40 ? '2030' : age < 60 ? '4050' : '60+'; }
  function honor(c) { return `${c.name} 고객님`; }
  function mainProduct(c) { return (c.products && c.products[0]) || '보험'; }

  // 메시지·카드에 들어갈 내 이름: '내 정보'에서 정한 이름 + 직급 (예: 최세진 팀장)
  function signer(me) { return [String(me.signName || me.name || '').trim(), String(me.title || '').trim()].filter(Boolean).join(' '); }
  const TITLES = ['FC', '팀장', '실장', '지점장', '본부장'];

  function fill(text, c, me) {
    if (!text) return '';
    return String(text)
      .replaceAll('{고객}', honor(c))
      .replaceAll('{이름}', c.name)
      .replaceAll('{설계사}', signer(me))
      .replaceAll('{본부}', me.branch)
      .replaceAll('{상품}', mainProduct(c) + (mainProduct(c).endsWith('보험') ? '' : ' 보험'));
  }

  // 직접 입력한 직업(예: 미용실 운영, 간호사)을 분석용 8가지 분류로 묶음
  const JOB_WORDS = [
    ['자영업', /운영|사장|대표|가게|식당|카페|미용|상가|자영|장사|매장|사업|농업|농사|축산|어업|택시|화물|배달|공인중개/],
    ['공무원·교사', /공무원|교사|교직|교수|군인|경찰|소방|선생/],
    ['전문직', /의사|약사|한의사|치과|간호|변호사|회계사|세무사|노무사|법무사|건축사|변리사|수의사|연구원|엔지니어|개발자/],
    ['은퇴', /은퇴|퇴직|무직|연금/],
    ['주부', /주부|전업|육아|가사/],
    ['사회초년생', /학생|대학|신입|인턴|취준|군복무/],
    ['직장인', /회사|직장|사원|대리|과장|차장|부장|임원|생산|사무|영업|공장|근무|직원|간호조무|요양|상담/]
  ];
  function jobGroup(job) {
    const j = String(job || '').trim();
    if (JOBS.includes(j)) return j;
    const hit = JOB_WORDS.find(([, re]) => re.test(j));
    return hit ? hit[0] : '기타';
  }

  function persona(c, band) {
    const p = c.products || [];
    if (p.includes('어린이') && band !== '60+') return { title: '자녀 보험을 챙기는 부모 고객', icon: 'solar:heart-angle-linear', desc: '아이 이야기로 마음을 엽니다. 청구할 일이 잦을 수 있어 실질적인 도움이 가장 반가운 고객이에요.' };
    if (band === '60+') return { title: '정을 나누는 시니어 고객', icon: 'solar:tea-cup-linear', desc: '문자보다 목소리를 믿는 세대예요. 천천히, 공손하게, 직접 얼굴을 보여 드릴수록 신뢰가 쌓입니다.' };
    if (c.job === '자영업') return { title: '시간이 귀한 사장님 고객', icon: 'solar:shop-2-linear', desc: '영업 시간을 피해 짧고 분명하게. 매장으로 찾아가는 한 번의 인사가 열 통의 문자보다 오래 남아요.' };
    if (c.job === '사회초년생' || (band === '2030' && c.job === '기타')) return { title: '첫 보험을 가진 사회초년생', icon: 'solar:star-shine-linear', desc: '보험이 아직 낯설어요. 어려운 말 대신 쉬운 설명과, 언제든 물어볼 수 있는 사람이 되어 주세요.' };
    if (band === '2030') return { title: '모바일이 편한 2030 고객', icon: 'solar:smartphone-linear', desc: '모르는 번호 전화는 잘 안 받아요. 문자로 먼저 이름을 알리고, 답장이 오면 그때 통화를 제안하세요.' };
    if (c.job === '은퇴' || c.job === '주부') return { title: '여유 있게 대화하는 4050 고객', icon: 'solar:sofa-2-linear', desc: '낮 시간 통화가 편한 편이에요. 안부부터 천천히 나누면 생활 이야기와 가족 이야기가 자연스럽게 나옵니다.' };
    return { title: '가족 보장을 챙기는 4050 고객', icon: 'solar:home-smile-linear', desc: '바쁘지만 가족 보장에는 관심이 높아요. 증권을 정리해 드리는 실질적인 도움이 가장 좋은 첫인상이 됩니다.' };
  }

  function firstChannel(c, band) {
    const tip = (C().jobTips || {})[c.job] || {};
    if (band === '60+') return { key: 'call', why: '60대 이상은 문자보다 직접 목소리를 들을 때 안심하세요.' };
    if (tip.channel === '전화') return { key: 'call', why: `${c.job} 고객은 낮 시간 통화가 편한 경우가 많아요.` };
    return { key: 'sms', why: '모르는 번호 전화는 경계하기 쉬워요. 문자로 이름을 먼저 알리면 다음 통화가 훨씬 편해집니다.' };
  }

  function rankSecond(c, band) {
    const p = c.products || [];
    const d = NEAR[c.region] ?? 3;
    const near = d <= 1;
    const S = {
      gift: { score: 52, reasons: [] }, letter: { score: 46, reasons: [] },
      policy: { score: 55, reasons: [] }, visit: { score: 42, reasons: [] }
    };
    const add = (k, n, why) => { S[k].score += n; if (why && n > 0) S[k].reasons.push(why); };

    if (band === '2030') { add('gift', 16, '2030은 작은 선물에 부담 없이 반응해요'); add('letter', -12); add('visit', -10); }
    if (band === '4050') { add('policy', 8, '4050은 증권 정리를 실질적인 도움으로 느껴요'); add('gift', 4); }
    if (band === '60+') { add('letter', 22, '시니어 고객은 손편지를 오래 간직하세요'); add('policy', 12, '증권을 직접 받아 보면 크게 안심하세요'); add('visit', 8, '얼굴을 보여 드리면 신뢰가 빨리 쌓여요'); }
    if (near) add('visit', 24, `${c.region}는 가까워 부담 없이 찾아갈 수 있어요`);
    else { add('visit', -22); add('gift', 14, `${c.region}처럼 먼 곳은 택배가 현실적이에요`); add('letter', 6, '거리가 멀어도 마음을 전할 수 있어요'); }
    if (d === 2) add('visit', 8, '한 번쯤은 방문할 만한 거리예요');
    if (c.job === '자영업') add('visit', 18, '사장님은 매장으로 찾아가는 인사를 가장 반가워하세요');
    if (c.job === '은퇴') { add('visit', 8, '낮 시간 약속 잡기가 쉬워요'); add('letter', 6); }
    if (c.job === '주부') add('letter', 8, '집에서 천천히 읽을 수 있는 편지가 잘 맞아요');
    if (c.job === '직장인' || c.job === '공무원·교사' || c.job === '전문직') { add('gift', 6, '바쁜 직장인은 받아만 두면 되는 택배가 편해요'); add('visit', -6); }
    if (p.includes('종신·정기') || p.includes('연금·저축')) add('policy', 14, '장기 계약은 증권과 납입 내용을 다시 확인하고 싶어 하세요');
    if (p.includes('어린이')) add('gift', 10, '아이와 함께 쓸 수 있는 선물이 마음을 열어요');
    if (p.includes('화재·재물')) add('visit', 8, '주소·건물 확인 겸 방문 이유가 자연스러워요');
    if (p.includes('실손')) add('policy', 4, '실손은 청구 방법 안내와 함께 전하면 좋아요');
    if (c.reaction === 'no') { Object.keys(S).forEach(k => { if (k !== 'letter') S[k].score -= 15; }); add('letter', 10, '연락을 부담스러워한 고객에게는 조용한 편지가 가장 안전해요'); }

    return Object.entries(S)
      .map(([key, v]) => ({ key, score: Math.max(8, Math.min(98, v.score)), reasons: v.reasons.slice(0, 3) }))
      .sort((a, b) => b.score - a.score);
  }

  const STEPS = [
    { n: 1, day: 0, key: 't1', title: '1차 터치 · 첫 인사', desc: '이름과 담당 변경을 알리고 연락처를 남깁니다.' },
    { n: 2, day: 3, key: 'follow', title: '반응 확인 · 짧은 후속 연락', desc: '첫 인사에 대한 반응을 보고 한 번 더 가볍게 연락합니다.' },
    { n: 3, day: 10, key: 't2', title: '2차 터치 · 마음 전하기', desc: '선물·편지·증권·방문 중 이 고객에게 맞는 방법으로 다가갑니다.' },
    { n: 4, day: 30, key: 'check', title: '가입 내용 점검 안내', desc: '원하실 때 가입 내용을 함께 확인해 드린다고 안내합니다.' },
    { n: 5, day: 90, key: 'season', title: '계절 안부 · 관계 이어가기', desc: '계절이 바뀔 때 안부를 전하며 관계를 이어 갑니다.' }
  ];

  function addDays(iso, n) { const d = new Date(iso); d.setDate(d.getDate() + n); return d; }
  function startOf(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }

  function roadmap(c, touches) {
    const mine = touches.filter(t => t.cid === c.id);
    const done = new Set(mine.map(t => t.step));
    let nowSet = false;
    return STEPS.map(s => {
      const t = mine.filter(x => x.step === s.n).sort((a, b) => b.at - a.at)[0];
      const isDone = done.has(s.n);
      const isNow = !isDone && !nowSet;
      if (isNow) nowSet = true;
      return { ...s, date: addDays(c.transferDate, s.day), done: isDone, now: isNow, touch: t };
    });
  }

  function nextStep(c, touches) {
    const r = roadmap(c, touches).find(s => s.now);
    if (!r) return null;
    const diff = Math.round((startOf(r.date) - startOf(new Date())) / 864e5);
    return { ...r, diff, dueClass: diff < 0 ? 'late' : diff === 0 ? 'today' : 'soon', dueText: diff < 0 ? `${-diff}일 지남` : diff === 0 ? '오늘' : `${diff}일 뒤` };
  }

  function analyze(c0, touches) {
    const c = { ...c0, job: jobGroup(c0.job) };   // 분석은 분류로, 화면에는 원래 직업 그대로
    const band = ageBand(c.age);
    const tip = (C().jobTips || {})[c.job] || { bestTime: '고객이 알려준 편한 시간', tip: '편한 연락 방식을 먼저 여쭤보세요.' };
    const d = NEAR[c.region] ?? 3;
    return {
      band,
      persona: persona(c, band),
      first: firstChannel(c, band),
      bestTime: band === '60+' ? '오전 10시~11시 30분, 오후 2시~4시' : tip.bestTime,
      tip: tip.tip,
      distance: ['같은 생활권 · 바로 방문 가능', '차로 20~30분 · 방문 가능', '차로 40분 이상 · 약속 잡고 방문', '먼 거리 · 택배·우편 중심'][d],
      second: rankSecond(c, band),
      road: roadmap(c, touches),
      next: nextStep(c, touches)
    };
  }

  const SEASON = {
    '2030': '{고객}, 안녕하세요. {설계사}입니다.\n날씨가 많이 쌀쌀해졌어요. 감기 조심하시고, 병원 다녀오신 일 있으면 청구는 제가 도와드릴게요. 편하게 연락 주세요.',
    '4050': '{고객}, 안녕하세요. 메리츠화재 {설계사}입니다.\n어느덧 한 해가 저물어 갑니다. 가족 모두 건강하시길 바라며, 궁금하신 일 있으시면 언제든 편하게 연락 주세요.',
    '60+': '{고객}, 안녕하십니까. 메리츠화재 {설계사}입니다.\n추운 날씨에 건강 잘 챙기고 계신지요. 병원 다녀오신 일이나 궁금하신 점이 있으시면 언제든 편하게 연락 주십시오.'
  };
  const FOLLOW = {
    sms: { title: '문자를 보냈다면 → 짧은 전화', text: '"{고객}, 문자 드렸던 {설계사}입니다. 잘 받으셨는지 확인차 연락드렸어요. 1분만 시간 괜찮으실까요?"' },
    call: { title: '통화했다면 → 연락처 문자', text: '{고객}, 오늘 통화 감사했습니다.\n메리츠화재 {설계사} 연락처 남겨드립니다. 궁금하신 일 있으시면 편하게 연락 주세요.' },
    // 2단계 문자 (1차 뒤 두 번째 연락) — 사용자 승인 전 초안
    texts: [
      { key: 'thanks', title: '통화 뒤 · 감사와 연락처', text: '{고객}, 오늘 통화 감사했습니다.\n메리츠화재 {설계사} 연락처 남겨드립니다. 궁금하신 일 있으시면 편하게 연락 주세요.' },
      { key: 'again', title: '연락이 안 닿았을 때 · 다시 인사', text: '{고객}, 안녕하세요. 메리츠화재 {설계사}입니다.\n지난번 연락드렸는데 바쁘셨던 것 같아 문자로 다시 인사드려요. 앞으로 {고객}의 보험을 제가 맡게 되었습니다. 편하신 때 답장 주시면 시간 맞춰 연락드릴게요.' },
      { key: 'save', title: '번호 저장 부탁', text: '{고객}, 메리츠화재 {설계사}입니다.\n이 번호를 저장해 두시면 보험 관련해 궁금한 일이 생기실 때 바로 찾으실 수 있어요. 보험금 청구나 주소·연락처 변경도 제가 도와드립니다.' },
      { key: 'claim', title: '보험금 청구 도움 안내', text: '{고객}, 안녕하세요. {설계사}입니다.\n혹시 최근에 병원 다녀오신 일 있으셨나요? 보험금 청구는 영수증과 서류 사진만 보내 주셔도 접수를 도와드려요. 편하게 연락 주세요.' }
    ]
  };

  window.TC = { signer, TITLES, jobGroup, PRODUCTS, JOBS, REGIONS, BRANCHES, METHODS, RESULTS, STEPS, SEASON, FOLLOW, ageBand, honor, mainProduct, fill, analyze, roadmap, nextStep, addDays, startOf };
})();
