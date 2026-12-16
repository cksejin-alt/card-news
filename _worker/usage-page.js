/* 관리자 '사용 현황' 화면: 사람별·도구별·날짜별로 스영툴을 얼마나 썼는지 */
import { page } from './pages.js';
import { HQS } from './hq.js';

const CSS = `<style>
.sum{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:4px 0 18px}
.sum div{background:#fafafa;border-radius:16px;padding:12px;box-shadow:inset 0 0 0 1px var(--line)}
.sum b{display:block;font-size:22px;letter-spacing:-.02em}.sum small{font-size:12px;color:var(--sub)}
h2{font-size:16px;margin:22px 0 10px}
.bar{display:grid;grid-template-columns:92px 1fr 44px;gap:8px;align-items:center;font-size:13px;margin:5px 0}
.bar i{display:block;height:12px;border-radius:9999px;background:var(--rose);min-width:3px}
.bar em{font-style:normal;text-align:right;font-weight:700}
.bar span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.p{padding:12px 0;border-bottom:1px solid var(--line)}.p .t{display:flex;align-items:baseline;gap:8px}
.p .t b{font-size:16px}.p .t span{font-size:12px;color:var(--sub)}.p .t em{margin-left:auto;font-style:normal;font-weight:800;color:var(--rose)}
.p .m{font-size:12px;color:var(--sub);margin:2px 0 6px}
.chip{display:inline-block;margin:2px 4px 2px 0;padding:3px 9px;border-radius:9999px;background:#f4f4f5;font-size:12px;font-weight:600}
.hq{padding:12px 0;border-bottom:1px solid var(--line)}.hq .t{display:flex;align-items:baseline;gap:8px;margin-bottom:6px}
.hq .t b{font-size:16px}.hq .t span{font-size:12px;color:var(--sub)}.hq .t em{margin-left:auto;font-style:normal;font-weight:800;color:var(--rose);white-space:nowrap}
.chip.wait{background:#fff;color:var(--sub);box-shadow:inset 0 0 0 1px var(--line)}
.none{font-size:13px;color:var(--sub);line-height:1.8}
</style>`;

export function usagePage() {
  return page('사용 현황', CSS + `
<div class="card">
  <div class="tabs"><a href="/admin"><button>회원 관리</button></a><button aria-pressed="true">사용 현황</button></div>
  <h1>사용 현황</h1>
  <h2 id="hqTitle">본부별 가입 인원</h2><div id="hq"></div>
  <h2>도구 사용</h2><p class="lead">로그인한 설계사가 도구 화면을 연 횟수예요. (같은 화면을 다시 열어도 한 번 더 셉니다)</p>
  <div class="tabs" id="range"><button data-d="1">오늘</button><button data-d="7" aria-pressed="true">최근 7일</button><button data-d="30">최근 30일</button></div>
  <div class="sum" id="sum"></div>
  <h2>날짜별</h2><div id="daily"></div>
  <h2>도구별</h2><div id="tools"></div>
  <h2>사람별</h2><div id="people"></div>
  <h2>이 기간에 안 쓴 회원</h2><div class="none" id="idle"></div>
  <div class="msg" id="msg"></div>
</div>`, `
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const when=t=>{if(!t)return '-';const d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
function bars(list,label){const max=Math.max(1,...list.map(x=>x.n));return list.map(x=>'<div class="bar"><span>'+esc(label(x))+'</span><i style="width:'+Math.max(2,x.n/max*100)+'%"></i><em>'+x.n+'</em></div>').join('')||'<p class="none">기록이 없어요.</p>'}
// 4개 본부(_worker/hq.js)로 배정된 명단. 배정 못 한 사람은 맨 아래 '본부 확인 필요'에 적은 이름과 함께
const HQS=${JSON.stringify(HQS)};
async function loadHq(){
 const r=await fetch('/api/admin/users');const j=await r.json();if(!j.ok){$('hq').innerHTML='<p class="none">'+esc(j.error)+'</p>';return}
 const users=j.users.filter(u=>u.status==='approved'||u.status==='pending').sort((a,b)=>a.name.localeCompare(b.name,'ko'));
 const ok=users.filter(u=>u.status==='approved'),wait=users.filter(u=>u.status==='pending');
 const box=(title,hq)=>{const a=ok.filter(u=>u.hq===hq),w=wait.filter(u=>u.hq===hq),typed=u=>hq?'':' · '+esc(u.bonbu);
  return '<div class="hq"><div class="t"><b>'+title+'</b>'+(w.length?'<span>승인 대기 '+w.length+'명</span>':'')+'<em>'+a.length+'명</em></div>'
   +(a.map(u=>'<span class="chip">'+esc(u.name)+typed(u)+'</span>').join('')+w.map(u=>'<span class="chip wait">'+esc(u.name)+typed(u)+' (대기)</span>').join('')||'<span class="none">아직 없어요.</span>')+'</div>'};
 $('hqTitle').textContent='본부별 가입 인원 · 모두 '+ok.length+'명'+(wait.length?' (승인 대기 '+wait.length+'명)':'');
 $('hq').innerHTML=HQS.map(h=>box(h,h)).join('')+(users.some(u=>!u.hq)?box('본부 확인 필요',null):'')}
async function load(days){
 const r=await fetch('/api/admin/usage?days='+days);const j=await r.json();if(!j.ok){$('msg').textContent=j.error;return}
 const who={};j.members.forEach(m=>who[m.id]=m);
 const total=j.people.reduce((a,p)=>a+p.n,0);
 const toolSum={};j.tools.forEach(t=>toolSum[t.tool]=(toolSum[t.tool]||0)+t.n);
 const toolList=Object.keys(toolSum).map(k=>({tool:k,n:toolSum[k]})).sort((a,b)=>b.n-a.n);
 $('sum').innerHTML='<div><b>'+j.people.length+'<small> / '+j.members.length+'명</small></b><small>쓴 사람 / 회원</small></div><div><b>'+total+'</b><small>화면 연 횟수</small></div><div><b style="font-size:15px;line-height:1.9">'+esc(toolList[0]?toolList[0].tool:'-')+'</b><small>가장 많이 쓴 도구</small></div>';
 $('daily').innerHTML=bars(j.daily.map(d=>({n:d.n,d:d.d,u:d.u})),x=>x.d.slice(5).replace('-','/')+' ('+x.u+'명)');
 $('tools').innerHTML=bars(toolList,x=>x.tool);
 const byUser={};j.tools.forEach(t=>(byUser[t.user_id]=byUser[t.user_id]||[]).push(t));
 const people=j.people.slice().sort((a,b)=>b.n-a.n);
 $('people').innerHTML=people.map(p=>{const m=who[p.user_id]||{name:'(삭제된 회원)',bonbu:''};
  const chips=(byUser[p.user_id]||[]).sort((a,b)=>b.n-a.n).map(t=>'<span class="chip">'+esc(t.tool)+' '+t.n+'</span>').join('');
  return '<div class="p"><div class="t"><b>'+esc(m.name)+'</b><span>'+esc(m.bonbu)+' · '+esc(p.user_id)+'</span><em>'+p.n+'회</em></div><div class="m">'+p.days+'일 사용 · 마지막 '+when(p.last)+'</div>'+chips+'</div>'}).join('')||'<p class="none">이 기간에 쓴 사람이 없어요.</p>';
 const used=new Set(j.people.map(p=>p.user_id));
 const idle=j.members.filter(m=>!used.has(m.id));
 $('idle').innerHTML=idle.length?idle.map(m=>esc(m.name)+' ('+esc(m.bonbu)+')').join(' · '):'모두 썼어요.';
}
$('range').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('range').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));load(b.dataset.d)});
loadHq().catch(()=>{$('hq').innerHTML='<p class="none">본부별 명단을 불러오지 못했어요. 새로고침해 주세요.</p>'});
load(7);`, true);
}
