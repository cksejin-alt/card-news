// data.js 만들기: 재난보험24 수집본(research/ins24_raw.json) + 직접 조사(research/part*.json, 빈 칸만 보충)
// 순서: node tools/collect_ins24.js 2027  →  node build_data.js
const fs = require('fs');
const path = require('path');
const R = p => path.join(__dirname, 'research', p);
const LIST_URL = 'https://www.ins24.go.kr/safeInsrnc/search/list.do';
const GWANGJU_GU = new Set(['동구', '서구', '남구', '북구', '광산구']);

// 재난보험24 이름 → 지도 이름
function keyOf(sido, sgg) {
  if (sido === '전남광주통합특별시') {
    if (/광주/.test(sgg)) return '광주광역시';
    if (/본청/.test(sgg)) return '전라남도';
    return (GWANGJU_GU.has(sgg) ? '광주광역시 ' : '전라남도 ') + sgg;
  }
  if (/^본청/.test(sgg)) return sido;
  return sido + ' ' + sgg;
}
// ── 청구 방법 정리: 지자체 원문(청구방법 칸)에서 접수처·방법·서류·기한을 뽑는다
const HANDLERS = [
  [/지방재정공제회|공제회|1577-?5939/, '한국지방재정공제회', '1577-5939'],
  [/NH농협|농협손해|1644-?9666/, 'NH농협손해보험', '1644-9666'],
  [/1522-?3556|컨소시엄/, '보험사 공동인수단(메리츠화재 접수센터)', '1522-3556'],
  [/현대해상|1588-?5656/, '현대해상', '1588-5656'],
  [/DB손해|1588-?0100/, 'DB손해보험', '1588-0100'],
  [/하나손해|1566-?3000/, '하나손해보험', '1566-3000'],
  [/KB손해|1544-?0114/, 'KB손해보험', '1544-0114'],
  [/메리츠/, '메리츠화재', '1566-7711'],
];
const WAYS = [[/팩스|FAX|fax|Fax/, '팩스'], [/우편|등기/, '우편'], [/이메일|e-?mail|메일/i, '이메일'], [/방문|내방|창구/, '방문'], [/모바일|앱|카카오|홈페이지 ?접수|온라인/, '온라인·모바일'], [/전화|☎|문의/, '전화 접수']];
const DOCS = ['청구서', '동의서', '신분증', '통장 사본', '주민등록초본', '주민등록등본', '가족관계증명서', '기본증명서', '사망진단서', '진단서', '후유장해진단서', '사고사실확인원', '사고증명', '입·퇴원확인서', '진료비 영수증', '위임장', '인감증명서'];
const DOC_RE = { '통장 사본': /통장/, '입·퇴원확인서': /입.?퇴원/, '진료비 영수증': /영수증/, '사고사실확인원': /사고 ?사실/, '사고증명': /사고증명|사고 ?확인/, '동의서': /동의서/, '진단서': /(?<!사망|장해)진단서/ };
function claimInfo(rs) {
  const text = rs.map(r => r.claim || '').join(' ');
  const all = text + ' ' + rs.map(r => (r.claimTel || '') + ' ' + (r.insurer || '')).join(' ');
  const h = HANDLERS.find(([re]) => re.test(text)) || HANDLERS.find(([re]) => re.test(all));
  const phones = [...new Set((text.match(/\d{2,4}-\d{3,4}-\d{4}|1\d{3}-\d{4}/g) || []).concat(rs.map(r => r.claimTel).filter(Boolean)))];
  const ways = WAYS.filter(([re]) => re.test(text)).map(([, w]) => w);
  const docs = DOCS.filter(d => (DOC_RE[d] || new RegExp(d.replace(/\s/g, ' ?'))).test(text));
  const files = rs.flatMap(r => r.files || []).filter(f => f.ok !== false).filter((f, i, a) => a.findIndex(x => x.url === f.url) === i).map(({ kind, name, url }) => ({ kind, name, url }));
  const m = text.match(/(\d+)\s*년\s*(이내|안)/);
  return {
    to: h ? h[1] : (rs[0].insurer || '').split(' | ')[0],
    phones: phones.length ? phones : (h ? [h[2]] : []),
    ways: ways.length ? ways : ['전화 접수'],
    docs,
    deadline: m ? `사고일부터 ${m[1]}년 안` : '사고일부터 3년 안(상법상 보험금 청구권 소멸시효)',
    formHint: /홈페이지/.test(text) ? (text.match(/[^.■*※]*홈페이지[^.■*※]*/) || [''])[0].trim() : '',
    raw: text.trim(),
    files,
  };
}

const sig = items => items.map(i => i.name + ':' + i.amount).sort().join('|');

const out = {};
const raw = fs.existsSync(R('ins24_raw.json')) ? Object.values(JSON.parse(fs.readFileSync(R('ins24_raw.json'), 'utf8'))) : [];
// 같은 지역·같은 해 계약이 여러 건이면 합친다
const groups = {};
for (const r of raw) (groups[keyOf(r.sido, r.sgg) + '|' + r.year] ||= []).push(r);
for (const [gk, rs] of Object.entries(groups)) {
  const [key, y] = gk.split('|');
  const items = [];
  for (const r of rs) for (const i of r.items) {
    const same = items.find(x => x.name === i.name);
    if (!same) items.push({ name: i.name, amount: i.amount });
    else if ((i.amount || 0) > (same.amount || 0)) same.amount = i.amount;
  }
  const r0 = rs[0];
  const uniq = a => [...new Set(a.filter(Boolean))].join(', ');
  (out[key] ||= { level: key.includes(' ') ? 'sigungu' : 'sido', years: {} }).years[y] = {
    insurer: uniq(rs.map(r => r.insurer)),
    period: rs.map(r => r.start.replace(/-/g, '.') + '~' + r.end.replace(/-/g, '.')).join(', '),
    items,
    contact: uniq(rs.map(r => r.claimTel)) + (r0.dept ? ` (담당 ${r0.dept} ${r0.deptTel || ''})`.replace(' )', ')') : ''),
    target: r0.target || '',
    howto: claimInfo(rs),
    source: [...new Set([...rs.map(r => r.homepage), LIST_URL].filter(Boolean))],
    note: rs.length > 1 ? `계약 ${rs.length}건을 합쳐서 보여줘요.` : '',
  };
}

// 시·군·구 이름으로 올라왔지만 내용이 시·도 보험과 똑같은 칸은 지움(중복 보장으로 오해 방지)
for (const [key, r] of Object.entries(out)) {
  if (!key.includes(' ')) continue;
  const sido = out[key.split(' ')[0]];
  for (const [y, v] of Object.entries(r.years)) {
    const s = sido?.years?.[y];
    if (s && sig(s.items) === sig(v.items)) delete r.years[y];
  }
}

// 직접 조사 자료: 재난보험24에 없는 해만 보충
for (const f of fs.readdirSync(path.join(__dirname, 'research')).filter(f => /^part.*\.json$/.test(f)).sort()) {
  const part = JSON.parse(fs.readFileSync(R(f), 'utf8'));
  for (const [key, r] of Object.entries(part)) {
    for (const [y, v] of Object.entries(r?.years || {})) {
      if (!v || !Array.isArray(v.items) || !v.items.length) continue;
      const tgt = (out[key] ||= { level: key.includes(' ') ? 'sigungu' : 'sido', years: {} });
      if (tgt.years[y]) continue;
      tgt.years[y] = {
        insurer: v.insurer || '', period: v.period || '',
        items: v.items.filter(i => i && i.name).map(i => ({ name: i.name, amount: typeof i.amount === 'number' ? i.amount : null })),
        contact: v.contact || '', target: '', howto: null,
        source: (v.source || []).filter(s => /^https?:\/\/\S+$/.test(s)),
        note: ((v.note || '') + ' (재난보험24에 없어 지자체·언론 자료로 보충)').trim(),
      };
    }
  }
}

fs.writeFileSync(path.join(__dirname, 'data.js'), '// 자동 생성: node build_data.js\nwindow.SAFETY=' + JSON.stringify(out) + ';\n');
const n = Object.values(out).reduce((a, r) => a + Object.keys(r.years).length, 0);
console.log('지역', Object.keys(out).length, '지역·연도', n);
