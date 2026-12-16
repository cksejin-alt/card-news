/* 관리자 '사용 현황' 화면: 본부별·사람별·도구별·날짜별로 스영툴을 얼마나 썼는지 (첫 화면만 연 것은 빼고) */
import { page } from './pages.js';
import { HQS } from './hq.js';

const CSS = `<style>
.sum{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:4px 0 12px}
.sum div{background:#fafafa;border-radius:16px;padding:12px;box-shadow:inset 0 0 0 1px var(--line)}
.sum b{display:block;font-size:22px;letter-spacing:-.02em}.sum small{font-size:12px;color:var(--sub)}
@media(max-width:560px){.sum{grid-template-columns:repeat(2,minmax(0,1fr))}}
h2{font-size:17px;margin:28px 0 10px}
.bar{display:grid;grid-template-columns:92px 1fr 44px;gap:8px;align-items:center;font-size:13px;margin:5px 0}
.bar i{display:block;height:12px;border-radius:9999px;background:var(--rose);min-width:3px}
.bar em{font-style:normal;text-align:right;font-weight:700}
.bar span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.p{padding:12px 0;border-bottom:1px solid var(--line)}.p .t{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.p .t i{font-style:normal;font-size:13px;font-weight:700;color:var(--sub);min-width:20px}
.p .t b{font-size:16px}.p .t span{font-size:12px;color:var(--sub)}.p .t em{margin-left:auto;font-style:normal;font-weight:800;color:var(--rose)}
.p .m{font-size:12px;color:var(--sub);margin:2px 0 6px}
.chip{display:inline-block;margin:2px 4px 2px 0;padding:4px 10px;border-radius:9999px;background:#f4f4f5;font-size:13px;font-weight:600}
.chip small{font-size:12px;font-weight:700;margin-left:3px;opacity:.75}
.chip.high,.p .t span.high{background:var(--rose);color:#fff}.chip.high small{opacity:.95}
.chip.low,.p .t span.low{background:#fff4d6;color:#92600a}
.chip.none{background:#fff;color:#71717a;box-shadow:inset 0 0 0 1px #d4d4d8;font-weight:500;line-height:inherit}
.chip.wait{background:#fff;color:var(--sub);border:1px dashed #a1a1aa}
.p .t span.high,.p .t span.low{padding:2px 8px;border-radius:9999px;font-weight:700}
.hq{padding:16px 0;border-bottom:1px solid var(--line)}.hq .t{display:flex;align-items:baseline;gap:8px;margin-bottom:8px}
.hq .t b{font-size:18px}.hq .t span{font-size:13px;color:var(--sub)}.hq .t em{margin-left:auto;font-style:normal;font-weight:800;font-size:17px;color:var(--rose);white-space:nowrap}
.lv{display:grid;grid-template-columns:104px 1fr;gap:8px;padding:5px 0}.lv h3{margin:6px 0 0;font-size:13px;font-weight:700}.lv h3 small{font-weight:600;color:var(--sub)}
@media(max-width:560px){.lv{grid-template-columns:1fr;gap:2px}}
.key{font-size:13px;color:var(--sub);line-height:1.8;margin:0}.key b{color:var(--ink)}
.empty{font-size:13px;color:var(--sub);line-height:1.8}
</style>`;

export function usagePage() {
  return page('사용 현황', CSS + `
<div class="card">
  <div class="tabs"><a href="/admin"><button>회원 관리</button></a><button aria-pressed="true">사용 현황</button></div>
  <h1>사용 현황</h1><p class="lead">도구 화면을 연 횟수예요. <b>첫 화면만 연 것은 사용으로 세지 않아요.</b></p>
  <div class="tabs" id="range"><button data-d="1">오늘</button><button data-d="7" aria-pressed="true">최근 7일</button><button data-d="30">최근 30일</button></div>
  <div class="sum" id="sum"></div>
  <p class="key" id="key"></p>
  <div class="msg" id="msg"></div>
  <h2 id="hqTitle">본부별 사용 현황</h2><div id="hq"></div>
  <h2>사람별 순위</h2><div id="people"></div>
  <h2>도구별</h2><div id="tools"></div>
  <h2>날짜별</h2><div id="daily"></div>
</div>`, `
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const when=t=>{if(!t)return '-';const d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
function bars(list,label){const max=Math.max(1,...list.map(x=>x.n));return list.map(x=>'<div class="bar"><span>'+esc(label(x))+'</span><i style="width:'+Math.max(2,x.n/max*100)+'%"></i><em>'+x.n+'</em></div>').join('')||'<p class="empty">기록이 없어요.</p>'}
const HQS=${JSON.stringify(HQS)};
const LEVELS=[['high','🔥 많이 씀'],['mid','🙂 보통'],['low','🌱 거의 안 씀'],['none','💤 안 씀']];
const MEDAL=['','🥇 ','🥈 ','🥉 '];
const chip=(m,typed)=>'<span class="chip '+m.level+'">'+MEDAL[m.medal]+esc(m.name)+(typed?' · '+esc(m.bonbu):'')+(m.admin?' (관리자)':'')+(m.n?'<small>'+m.n+'</small>':m.home?'<small>첫 화면만</small>':'')+'</span>';
// 본부마다 많이 쓴 순서로: 많이 씀 → 보통 → 거의 안 씀 → 안 씀. 본부를 모르는 사람은 맨 아래에 적은 이름과 함께
function hqBox(title,hq,j){
 const a=j.roster.filter(m=>m.hq===hq),w=j.pending.filter(m=>m.hq===hq),used=a.filter(m=>m.n>0).length;
 if(!hq&&!a.length&&!w.length)return '';
 return '<div class="hq"><div class="t"><b>'+title+'</b><span>가입 '+a.length+'명</span><em>'+used+'명 사용'+(a.length?' · '+Math.round(used/a.length*100)+'%':'')+'</em></div>'
  +LEVELS.map(l=>{const g=a.filter(m=>m.level===l[0]);return g.length?'<div class="lv"><h3>'+l[1]+' <small>'+g.length+'명</small></h3><div>'+g.map(m=>chip(m,!hq)).join('')+'</div></div>':''}).join('')
  +(w.length?'<div class="lv"><h3>승인 대기 <small>'+w.length+'명</small></h3><div>'+w.map(m=>'<span class="chip wait">'+esc(m.name)+(hq?'':' · '+esc(m.bonbu))+'</span>').join('')+'</div></div>':'')+'</div>'}
let asked=0;
async function load(days){
 const me=++asked;$('msg').textContent='';
 const r=await fetch('/api/admin/usage?days='+days);const j=await r.json();if(me!==asked)return;
 if(!j.ok){$('msg').textContent=j.error;return}
 const used=j.roster.filter(m=>m.n>0),count=k=>j.roster.filter(m=>m.level===k).length,homeOnly=j.roster.filter(m=>!m.n&&m.home).length;
 const card=(v,s)=>'<div><b>'+v+'</b><small>'+s+'</small></div>';
 $('sum').innerHTML=card(used.length+'<small> / '+j.roster.length+'명</small>','쓴 사람 / 가입')+card(count('high')+'명','🔥 많이 씀')+card(count('low')+'명','🌱 거의 안 씀')+card(count('none')+'명','💤 안 씀'+(homeOnly?' (첫 화면만 '+homeOnly+'명)':''));
 $('key').innerHTML='<b>🔥 많이 씀</b> '+j.cut+'회 이상 · <b>🌱 거의 안 씀</b> '+(j.lowMax>1?'1~':'')+j.lowMax+'회 · <b>💤 안 씀</b> 0회 · 🥇🥈🥉 전체 1~3등 (관리자 제외)';
 $('hqTitle').textContent='본부별 사용 현황 · 가입 '+j.roster.length+'명'+(j.pending.length?' (승인 대기 '+j.pending.length+'명)':'');
 $('hq').innerHTML=HQS.map(h=>hqBox(h,h,j)).join('')+hqBox('본부 확인 필요',null,j);
 const byUser={},toolSum={};j.tools.forEach(t=>{(byUser[t.user_id]=byUser[t.user_id]||[]).push(t);toolSum[t.tool]=(toolSum[t.tool]||0)+t.n});
 const mark={high:'<span class="high">🔥 많이 씀</span>',low:'<span class="low">🌱 거의 안 씀</span>'};
 $('people').innerHTML=used.map((m,i)=>'<div class="p"><div class="t"><i>'+(i+1)+'</i><b>'+MEDAL[m.medal]+esc(m.name)+'</b>'+(mark[m.level]||'')+'<span>'+esc(m.hq||m.bonbu)+(m.admin?' · 관리자':'')+'</span><em>'+m.n+'회</em></div><div class="m">'+m.days+'일 사용 · 마지막 '+when(m.last)+'</div>'
  +(byUser[m.id]||[]).sort((a,b)=>b.n-a.n).map(t=>'<span class="chip">'+esc(t.tool)+' '+t.n+'</span>').join('')+'</div>').join('')||'<p class="empty">이 기간에 쓴 사람이 없어요.</p>';
 $('tools').innerHTML=bars(Object.keys(toolSum).map(k=>({tool:k,n:toolSum[k]})).sort((a,b)=>b.n-a.n),x=>x.tool);
 $('daily').innerHTML=bars(j.daily,x=>x.d.slice(5).replace('-','/')+' ('+x.u+'명)');
}
const show=d=>load(d).catch(()=>{$('msg').textContent='사용 현황을 불러오지 못했어요. 새로고침해 주세요.'});
$('range').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('range').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));show(b.dataset.d)});
show(7);`, true);
}
