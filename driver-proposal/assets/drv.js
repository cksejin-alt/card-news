/* 운전자보험 제안서 — 화면에서 자동으로 채우는 문구의 언어별 표현
 * 언어는 <html lang>으로 정한다 (ko, zh-CN, ru, vi). 본문 번역은 각 언어 폴더의 index.html에 있다.
 * 금액은 모두 "만원" 단위 숫자로 받는다 (2억원 = 20000). */
(() => {
  'use strict';
  const num = (n, loc) => Number(n).toLocaleString(loc || 'ko-KR');
  // 러시아어·베트남어: 만원 → 백만(млн / triệu) 또는 천(тыс. / nghìn)
  const big = (m, loc, mil, thou) => (m >= 100 ? `${num(m / 100, loc)} ${mil}` : `${num(m * 10, loc)} ${thou}`);
  const L = {
    ko: {
      name: (n) => (/님$/.test(n) ? n : `${n} 고객님`), noName: '고객님', age: (n) => `${n}세`, title: '운전자보험 제안서',
      man: (m) => { const e = Math.floor(m / 10000); const r = m % 10000; if (e && r) return `${e}억 ${num(r)}만원`; if (e) return `${e}억원`; return `${num(r)}만원`; },
      manShort: (m) => `${num(m)}만`, upTo: (s) => `최대 ${s}`, over30: '30+',
      severe: ['4주 미만 진단 · 중과실 6주 미만 담보', '4주 이상 6주 미만 · 중과실 6주 미만 담보', '6주 이상 10주 미만 진단', '10주 이상 20주 미만 진단', '20주 이상 25주 미만 진단', '25주 이상 30주 미만 진단', '30주(210일) 이상 진단'],
      s2: { lt6: '중과실 6주 미만 담보 · 4주 이상 6주 미만 진단', ge6: '진단 주수에 따라 · 신호위반 사고 계산과 같아요' },
      s3: { g13: '일반 사고 · 상대 부상 1~3급', sue: '1~3급 외 중상해 · 공소제기된 경우', drop: '1~3급 외 중상해 · 불기소 또는 불송치', death: '피해자가 사망한 경우' },
      g13why: (s) => `1~3급 담보 3,000만원 + 1~14급 담보 ${s}`, gWhy: (g) => `${g}급 · 1~14급 담보`,
      waiveYes: '해당돼요', waiveNo: '해당 안 돼요',
      marquee: ['형사합의금 최대 2억원', '경찰 조사부터 변호사 직접 지원', '1심부터 3심까지', '벌금 최대 3,000만원', '부상 1급 최대 6,000만원', '크게 다치면 보험료 면제', '20년 비갱신형', '화재손해 4억원', '누수 · 임시거주비'],
      copyTo: (c) => `${c} 컨설턴트님, `,
      msg: { driver: '운전자보험 조금 더 자세히 알고 싶어요.', fire: '운전자보험에 화재보험도 함께 설계해 주세요.' },
      toastOk: '문장을 복사했어요. 카톡에 붙여넣어 보내주세요', toastFail: '복사가 안 됐어요. 카톡으로 편하게 말씀 주세요',
    },
    'zh-CN': {
      name: (n) => `${n}客户`, noName: '尊敬的客户', age: (n) => `${n}岁`, title: '驾驶人保险方案',
      man: (m) => { const e = Math.floor(m / 10000); const r = m % 10000; if (e && r) return `${e}亿${num(r)}万韩元`; if (e) return `${e}亿韩元`; return `${num(r)}万韩元`; },
      manShort: (m) => `${num(m)}万`, upTo: (s) => `最高${s}`, over30: '30+',
      severe: ['诊断不足4周 · 重大违规6周以下保障', '诊断4周以上不足6周 · 重大违规6周以下保障', '诊断6周以上不足10周', '诊断10周以上不足20周', '诊断20周以上不足25周', '诊断25周以上不足30周', '诊断30周（210天）以上'],
      s2: { lt6: '重大违规6周以下保障 · 诊断4周以上不足6周', ge6: '按诊断周数计算 · 与闯红灯事故相同' },
      s3: { g13: '普通事故 · 对方伤害1~3级', sue: '1~3级以外的重伤 · 被提起公诉', drop: '1~3级以外的重伤 · 不起诉或不移送', death: '受害人死亡' },
      g13why: (s) => `1~3级保障3,000万韩元 + 1~14级保障${s}`, gWhy: (g) => `${g}级 · 1~14级保障`,
      waiveYes: '符合', waiveNo: '不符合',
      marquee: ['刑事和解金最高2亿韩元', '从警察调查起直接派遣律师', '一审到三审', '罚款最高3,000万韩元', '伤害1级最高6,000万韩元', '重伤后免缴保费', '20年保费不变', '火灾损失4亿韩元', '漏水 · 临时住宿费'],
      copyTo: (c) => `${c}顾问您好，`,
      msg: { driver: '我想进一步了解驾驶人保险。', fire: '请帮我在驾驶人保险里一起设计火灾保险。' },
      toastOk: '已复制。请粘贴到KakaoTalk对话框发送', toastFail: '复制失败。请直接在KakaoTalk联系我们',
    },
    ru: {
      // 러시아어 나이: 1 год, 2~4 года, 5~ лет (11~14는 лет)
      name: (n) => n, noName: 'Уважаемый клиент', title: 'Страхование водителя: предложение',
      age: (n) => { const a = n % 10; const b = n % 100; const w = (a === 1 && b !== 11) ? 'год' : (a >= 2 && a <= 4 && (b < 12 || b > 14)) ? 'года' : 'лет'; return `${n} ${w}`; },
      man: (m) => `${big(m, 'ru-RU', 'млн', 'тыс.')} вон`,
      manShort: (m) => big(m, 'ru-RU', 'млн', 'тыс.'), upTo: (s) => `до ${s}`, over30: '30+',
      severe: ['Диагноз до 4 недель · покрытие для грубых нарушений до 6 недель', 'Диагноз 4–6 недель · покрытие для грубых нарушений до 6 недель', 'Диагноз 6–10 недель', 'Диагноз 10–20 недель', 'Диагноз 20–25 недель', 'Диагноз 25–30 недель', 'Диагноз от 30 недель (210 дней)'],
      s2: { lt6: 'Покрытие для грубых нарушений до 6 недель · диагноз 4–6 недель', ge6: 'Зависит от срока диагноза · как при проезде на красный' },
      s3: { g13: 'Обычное ДТП · травма потерпевшего 1–3 степени', sue: 'Тяжкий вред (кроме 1–3 степени) · дело передано в суд', drop: 'Тяжкий вред (кроме 1–3 степени) · дело прекращено', death: 'Потерпевший погиб' },
      g13why: (s) => `Покрытие 1–3 степени 30 млн вон + покрытие 1–14 степени ${s}`, gWhy: (g) => `${g}-я степень · покрытие 1–14 степени`,
      waiveYes: 'Да', waiveNo: 'Нет',
      marquee: ['Компенсация по уголовному делу до 200 млн вон', 'Адвокат уже на допросе в полиции', 'От 1-й до 3-й инстанции', 'Штраф до 30 млн вон', 'Травма 1-й степени до 60 млн вон', 'При тяжёлой травме взносы не платите', 'Взнос не меняется 20 лет', 'Ущерб от пожара 400 млн вон', 'Протечка · временное жильё'],
      copyTo: (c) => `${c}, здравствуйте! `,
      msg: { driver: 'Хочу узнать подробнее о страховании водителя.', fire: 'Пожалуйста, добавьте к страхованию водителя страхование от пожара.' },
      toastOk: 'Скопировано. Вставьте в чат KakaoTalk и отправьте', toastFail: 'Не удалось скопировать. Просто напишите нам в KakaoTalk',
    },
    vi: {
      name: (n) => `Quý khách ${n}`, noName: 'Quý khách', age: (n) => `${n} tuổi`, title: 'Đề xuất bảo hiểm lái xe',
      man: (m) => `${big(m, 'vi-VN', 'triệu', 'nghìn')} won`,
      manShort: (m) => big(m, 'vi-VN', 'triệu', 'nghìn'), upTo: (s) => `tối đa ${s}`, over30: '30+',
      severe: ['Chẩn đoán dưới 4 tuần · quyền lợi vi phạm nghiêm trọng dưới 6 tuần', 'Chẩn đoán 4–6 tuần · quyền lợi vi phạm nghiêm trọng dưới 6 tuần', 'Chẩn đoán 6–10 tuần', 'Chẩn đoán 10–20 tuần', 'Chẩn đoán 20–25 tuần', 'Chẩn đoán 25–30 tuần', 'Chẩn đoán từ 30 tuần (210 ngày)'],
      s2: { lt6: 'Quyền lợi vi phạm nghiêm trọng dưới 6 tuần · chẩn đoán 4–6 tuần', ge6: 'Theo số tuần chẩn đoán · giống tai nạn vượt đèn đỏ' },
      s3: { g13: 'Tai nạn thông thường · người bị hại thương tật độ 1–3', sue: 'Thương tích nặng (ngoài độ 1–3) · bị khởi tố', drop: 'Thương tích nặng (ngoài độ 1–3) · không khởi tố', death: 'Người bị hại tử vong' },
      g13why: (s) => `Quyền lợi độ 1–3: 30 triệu won + quyền lợi độ 1–14: ${s}`, gWhy: (g) => `Độ ${g} · quyền lợi độ 1–14`,
      waiveYes: 'Được miễn', waiveNo: 'Không áp dụng',
      marquee: ['Tiền hòa giải hình sự tối đa 200 triệu won', 'Luật sư hỗ trợ ngay từ khi lấy lời khai', 'Từ sơ thẩm đến giám đốc thẩm', 'Tiền phạt tối đa 30 triệu won', 'Thương tật độ 1 tối đa 60 triệu won', 'Bị thương nặng được miễn đóng phí', 'Phí cố định 20 năm', 'Thiệt hại cháy 400 triệu won', 'Rò rỉ nước · chỗ ở tạm'],
      copyTo: (c) => `Chào tư vấn viên ${c}, `,
      msg: { driver: 'tôi muốn tìm hiểu thêm về bảo hiểm lái xe.', fire: 'nhờ anh/chị thiết kế thêm bảo hiểm cháy nổ cùng với bảo hiểm lái xe.' },
      toastOk: 'Đã sao chép. Hãy dán vào KakaoTalk và gửi nhé', toastFail: 'Chưa sao chép được. Hãy nhắn cho chúng tôi qua KakaoTalk',
    },
  };
  const raw = (document.documentElement.getAttribute('lang') || 'ko').toLowerCase();
  const key = raw.startsWith('zh') ? 'zh-CN' : (raw.startsWith('ru') ? 'ru' : (raw.startsWith('vi') ? 'vi' : 'ko'));
  window.DRV_I18N = { lang: key, ...L[key] };
})();

/* 운전자보험 제안서 — 링크 값으로 내용 바꾸기
 * 링크 형식: ?c=컨설턴트&to=고객&age=나이&d=운전자보험료&f=화재보험료&p=컨설턴트전화
 * 보험료 값이 하나도 없으면 첫 설계안(운전자 18,034원 + 화재 8,914원)을 보여준다 */
(() => {
  'use strict';
  const SAMPLE = { d: 18034, f: 8914 };
  const won = (n) => Math.round(n).toLocaleString('ko-KR');
  const clean = (s, max) => (s || '').replace(/[<>"'&]/g, '').trim().slice(0, max);
  const money = (s) => { const n = Number(String(s || '').replace(/[^\d]/g, '')); return Number.isFinite(n) && n > 0 && n < 10000000 ? n : 0; };

  function readConfig() {
    const q = new URLSearchParams(location.search);
    let d = money(q.get('d'));
    let f = money(q.get('f'));
    if (!d && !f) { d = SAMPLE.d; f = SAMPLE.f; }
    const ageNum = Number(q.get('age'));
    const phone = String(q.get('p') || '').replace(/[^\d]/g, '').slice(0, 12);
    const I = window.DRV_I18N;
    const rawName = clean(q.get('to'), 24);
    return {
      consultant: clean(q.get('c'), 12),
      name: rawName ? I.name(rawName) : I.noName,
      hasName: Boolean(rawName),
      age: Number.isInteger(ageNum) && ageNum > 0 && ageNum < 120 ? ageNum : 0,
      d, f, phone: phone.length >= 9 ? phone : '',
      // 처리지원금(중대법규위반, 6주 미만) 가입금액(만원). 기본 1,000, 설계가 500이면 링크에 c6=500
      c6: q.get('c6') === '500' ? 500 : 1000,
    };
  }

  function apply(cfg) {
    const root = document.documentElement;
    const total = cfg.d + cfg.f;
    root.classList.toggle('no-consultant', !cfg.consultant);
    root.classList.toggle('no-age', !cfg.age);
    root.classList.toggle('no-fire-price', !cfg.f);
    root.classList.toggle('has-phone', Boolean(cfg.phone));
    root.classList.toggle('c6-low', cfg.c6 < 1000);
    const I = window.DRV_I18N;
    const text = {
      consultant: cfg.consultant, age: cfg.age ? I.age(cfg.age) : '', d: won(cfg.d), f: won(cfg.f), total: won(total), day: won(total / 30),
      c6full: I.manShort(cfg.c6), c6half: I.manShort(cfg.c6 / 2),
    };
    const counts = { total, f: cfg.f, d: cfg.d };
    document.querySelectorAll('[data-v]').forEach((el) => { el.textContent = text[el.dataset.v] ?? ''; });
    document.querySelectorAll('[data-count-key]').forEach((el) => { const n = counts[el.dataset.countKey] || 0; el.dataset.count = String(n); el.textContent = won(n); });
    document.querySelectorAll('.js-name').forEach((el) => { el.textContent = cfg.name; });
    const share = total ? cfg.d / total : 1;
    const barD = document.getElementById('barD');
    const barF = document.getElementById('barF');
    if (barD) barD.style.width = `${(share * 100).toFixed(1)}%`;
    if (barF) barF.style.width = `${((1 - share) * 100).toFixed(1)}%`;
    const call = document.getElementById('callBtn');
    if (call && cfg.phone) call.href = `tel:${cfg.phone}`;
    document.title = `${cfg.hasName ? `${cfg.name} · ` : ''}${I.title}`;
    window.DRV_CFG = { ...cfg, total, share };
  }
  apply(readConfig());
})();

/* 인터랙션 */
(() => {
  'use strict';
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(pointer: fine)').matches;
  const won = (n) => Math.round(n).toLocaleString('ko-KR');
  const $ = (id) => document.getElementById(id);
  const I = window.DRV_I18N;
  // 만원 단위 → 언어별 금액 ("2억원", "2亿韩元", "200 млн вон", "200 triệu won")
  const man = (m) => I.man(m);

  function splitWords(root) {
    let idx = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const inner = document.createElement('span'); inner.textContent = part; inner.style.setProperty('--wi', idx++);
            w.appendChild(inner); frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') { walk(child); }
      });
    };
    walk(root);
  }

  function countUp(el) {
    const target = Number(el.dataset.count);
    if (!target || REDUCED) { el.textContent = won(target); return; }
    const dur = 1600;
    const start = performance.now();
    const tick = (now) => { const t = Math.min(1, (now - start) / dur); el.textContent = won(target * (1 - Math.pow(1 - t, 4))); if (t < 1) requestAnimationFrame(tick); };
    el.textContent = '0'; requestAnimationFrame(tick);
    // 화면이 가려져 애니메이션이 멈춰도 최종 금액은 반드시 보이게
    setTimeout(() => { el.textContent = won(target); }, dur + 150);
  }

  // 도넛: 운전자(호박색) 다음에 화재(주황) 조각이 이어지게
  function drawDonut() {
    const cfg = window.DRV_CFG || { share: 1, f: 0 };
    const C = 2 * Math.PI * 84;
    const gap = cfg.f ? 10 : 0;
    const a = Math.max(0, C * cfg.share - gap);
    const b = Math.max(0, C * (1 - cfg.share) - gap);
    $('dA').setAttribute('stroke-dasharray', `${a.toFixed(1)} ${C.toFixed(1)}`);
    const dB = $('dB');
    if (dB && cfg.f) { dB.setAttribute('stroke-dashoffset', String(-(C * cfg.share).toFixed(1))); dB.setAttribute('stroke-dasharray', `${b.toFixed(1)} ${C.toFixed(1)}`); }
  }

  function observeReveals() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('is-in');
        el.querySelectorAll('[data-count]').forEach(countUp);
        el.querySelectorAll('[data-grow]').forEach((bar) => { bar.style.transform = `scaleX(${bar.dataset.grow})`; });
        if (el.querySelector('#donut')) drawDonut();
        io.unobserve(el);
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('[data-reveal], [data-split], .steps__list, .courts').forEach((el) => io.observe(el));
  }

  function runIntro(done) {
    const intro = $('intro');
    if (!intro) { done(); return; }
    const finish = () => {
      if (intro.classList.contains('is-out')) return;
      intro.classList.add('is-out'); document.body.classList.remove('is-locked');
      setTimeout(done, 200); setTimeout(() => intro.remove(), 1400);
    };
    if (REDUCED) { intro.remove(); done(); return; }
    document.body.classList.add('is-locked');
    intro.addEventListener('click', finish, { once: true });
    setTimeout(finish, 2500);
  }

  function initScroll() {
    const bar = $('progressBar');
    const dock = $('dock');
    const hero = $('hero');
    const pill = document.querySelector('.brandpill');
    const parallax = [...document.querySelectorAll('[data-parallax]')];
    const onScroll = (y) => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      const past = y > hero.offsetHeight * 0.6;
      dock.classList.toggle('is-on', past); pill.classList.toggle('is-hidden', past);
      if (REDUCED) return;
      parallax.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        const off = (r.top + r.height / 2 - innerHeight / 2) * Number(el.dataset.parallax);
        el.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0) rotate(${innerWidth > 640 ? 1.2 : 0}deg)`;
      });
    };
    let lenis = null;
    // 카카오톡 안의 인터넷 창은 관성 스크롤이 버벅여서 기본 스크롤을 쓴다
    const IN_KAKAO = /KAKAOTALK/i.test(navigator.userAgent || '');
    if (window.Lenis && !REDUCED && !IN_KAKAO) {
      lenis = new window.Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
      lenis.on('scroll', ({ scroll }) => onScroll(scroll));
      const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    } else {
      // 부드러운 스크롤을 못 쓰는 환경: 화면 주기마다 위치가 바뀌었을 때만 갱신
      let lastY = -1;
      const loop = () => { if (scrollY !== lastY) { lastY = scrollY; onScroll(lastY); } requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
    onScroll(scrollY);
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const target = document.querySelector(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        if (lenis) lenis.scrollTo(target, { offset: -10 }); else target.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
      });
    });
    const links = new Map([...document.querySelectorAll('[data-dock]')].map((a) => [a.dataset.dock, a]));
    const secIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.remove('is-active'));
        const hit = links.get(entry.target.id);
        if (hit && !hit.classList.contains('dock__ask')) hit.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((_, id) => { const s = $(id); if (s) secIO.observe(s); });
  }

  function initPointerFx() {
    document.querySelectorAll('[data-spot]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
    if (!FINE || REDUCED) return;
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.16}px, ${(e.clientY - r.top - r.height / 2) * 0.26}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- 사고 상황 계산 (금액은 가입제안서 기준, 만원) ---------- */
  const bump = (el) => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };
  const fillRange = (r, ratio) => { r.style.setProperty('--p', `${(ratio * 100).toFixed(1)}%`); };

  // 중대법규위반: 피해자 진단 주수 → 처리지원금 한도
  function severe(weeks) {
    const days = weeks * 7;
    const c6 = (window.DRV_CFG && window.DRV_CFG.c6) || 1000;
    const why = I.severe;
    if (days < 28) return [c6 / 2, why[0]];
    if (days < 42) return [c6, why[1]];
    if (days < 70) return [2000, why[2]];
    if (days < 140) return [8000, why[3]];
    if (days < 175) return [10000, why[4]];
    if (days < 210) return [15000, why[5]];
    return [20000, why[6]];
  }
  // 부상등급별 1~14급 담보 (1~3급은 1~3급 담보 3,000만원이 더해짐)
  const G14 = [0, 3000, 1200, 900, 900, 450, 240, 120, 100, 100, 100, 100, 30, 30, 30];
  const G13 = 3000;

  function initTabs() {
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-tab]').forEach((b) => { b.classList.toggle('is-on', b === btn); b.setAttribute('aria-selected', String(b === btn)); });
        document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('is-on', p.id === btn.dataset.tab));
      });
    });
  }

  function initChips(attr, table, outAmt, outWhy, box, fmt) {
    document.querySelectorAll(`[${attr}]`).forEach((btn) => btn.addEventListener('click', () => {
      document.querySelectorAll(`[${attr}]`).forEach((b) => b.classList.toggle('is-on', b === btn));
      const key = btn.getAttribute(attr);
      const [amt, why] = table[key];
      $(outAmt).textContent = fmt(key, amt); $(outWhy).textContent = why; bump($(box));
    }));
  }

  function initSim() {
    initTabs();
    const r1 = $('r1');
    const render1 = () => {
      const w = Number(r1.value);
      fillRange(r1, (w - 1) / 31);
      const [amt, why] = severe(w);
      $('w1').textContent = w >= 32 ? I.over30 : String(w);
      $('p1amt').textContent = man(amt); $('p1why').textContent = why; bump($('p1main'));
    };
    r1.addEventListener('input', render1); render1();

    const c6 = (window.DRV_CFG && window.DRV_CFG.c6) || 1000;
    initChips('data-s2', { lt6: [c6, I.s2.lt6], ge6: [20000, I.s2.ge6] },
      'p2amt', 'p2why', 'p2main', (k, amt) => (k === 'ge6' ? I.upTo(man(amt)) : man(amt)));
    document.querySelectorAll('[data-s2]').forEach((btn) => btn.addEventListener('click', () => {
      $('p2warn').hidden = btn.dataset.s2 !== 'lt6';
    }));
    $('p2amt').textContent = man(c6);
    initChips('data-s3', {
      g13: [20000, I.s3.g13], sue: [20000, I.s3.sue], drop: [7000, I.s3.drop], death: [20000, I.s3.death],
    }, 'p3amt', 'p3why', 'p3main', (k, amt) => man(amt));

    // 오른쪽으로 갈수록 무거운 부상: 막대 값 v(1~14) → 등급 15-v
    const r4 = $('r4');
    const render4 = () => {
      const v = Number(r4.value);
      const g = 15 - v;
      fillRange(r4, (v - 1) / 13);
      const total = (g <= 3 ? G13 : 0) + G14[g];
      $('g4').textContent = String(g);
      $('p4amt').textContent = man(total);
      $('p4why').textContent = g <= 3 ? I.g13why(man(G14[g])) : I.gWhy(g);
      const waive = g <= 7;
      $('p4waive').classList.toggle('is-off', !waive); $('p4wtxt').textContent = waive ? I.waiveYes : I.waiveNo;
      bump($('p4main'));
    };
    r4.addEventListener('input', render4); render4();
  }

  function buildMarquee() {
    const items = I.marquee;
    const track = $('marquee');
    for (let r = 0; r < 2; r += 1) {
      items.forEach((t) => { const s = document.createElement('span'); s.textContent = t; const i = document.createElement('i'); i.textContent = '✦'; track.append(s, i); });
    }
  }

  /* ---------- 불티 (화재 섹션이 화면에 보일 때만 움직임) ---------- */
  function initEmbers() {
    const cv = $('embers');
    if (!cv || REDUCED) return;
    const ctx = cv.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0; let h = 0; let on = false; const parts = [];
    const resize = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const spawn = (fresh) => ({ x: Math.random() * w, y: fresh ? Math.random() * h : h + Math.random() * 40, r: 0.6 + Math.random() * 1.8, vy: 0.3 + Math.random() * 0.9, vx: (Math.random() - 0.5) * 0.3, life: 0, max: 260 + Math.random() * 320, ph: Math.random() * 6.28 });
    const frame = () => {
      if (!on) return;
      ctx.clearRect(0, 0, w, h);
      const want = Math.round(Math.min(70, w / 18));
      while (parts.length < want) parts.push(spawn(true));
      parts.forEach((p, i) => {
        p.life += 1; p.y -= p.vy; p.x += p.vx + Math.sin((p.life / 40) + p.ph) * 0.25;
        const a = Math.max(0, Math.sin((p.life / p.max) * Math.PI)) * 0.8;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28);
        ctx.fillStyle = `rgba(236, ${70 + Math.round(p.r * 30)}, 100, ${a.toFixed(3)})`; ctx.fill();
        if (p.life > p.max || p.y < -10) parts[i] = spawn(false);
      });
      requestAnimationFrame(frame);
    };
    resize(); new ResizeObserver(resize).observe(cv);
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(frame); }).observe(cv);
  }

  function initAsk() {
    const cfg = window.DRV_CFG || {};
    const to = cfg.consultant ? I.copyTo(cfg.consultant) : '';
    const MSG = I.msg;
    const toast = $('toast');
    let t = null;
    const say = (m) => { toast.textContent = m; toast.classList.add('is-on'); clearTimeout(t); t = setTimeout(() => toast.classList.remove('is-on'), 2600); };
    const copy = async (text) => {
      try { await navigator.clipboard.writeText(text); return true; } catch (err) {
        const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        ta.remove(); return ok;
      }
    };
    document.querySelectorAll('[data-copy-key]').forEach((btn) => btn.addEventListener('click', async () => {
      const ok = await copy(to + MSG[btn.dataset.copyKey]);
      say(ok ? I.toastOk : I.toastFail);
    }));
    $('pdfBtn').addEventListener('click', () => {
      document.querySelectorAll('[data-reveal], [data-split], .steps__list, .courts').forEach((el) => el.classList.add('is-in'));
      document.querySelectorAll('[data-grow]').forEach((b) => { b.style.transform = `scaleX(${b.dataset.grow})`; });
      drawDonut(); setTimeout(() => window.print(), 300);
    });
  }

  function init() {
    document.querySelectorAll('[data-split]').forEach(splitWords);
    buildMarquee(); initSim(); initAsk(); initPointerFx(); initEmbers();
    runIntro(() => { initScroll(); observeReveals(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
