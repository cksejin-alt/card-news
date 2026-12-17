/* 로그인 · 가입 · 관리자 화면 (서버에서 바로 만들어 보내는 HTML) */

import { HQS } from './hq.js';

const CSS = `
:root{--rose:#e11d38;--ink:#18181b;--sub:#71717a;--line:#e4e4e7;--bg:#f6f5f3}
*{box-sizing:border-box}html,body{margin:0}
body{min-height:100dvh;font-family:Pretendard,-apple-system,BlinkMacSystemFont,system-ui,sans-serif;color:var(--ink);word-break:keep-all;
 background:radial-gradient(90% 60% at 10% 0%,#fde3e7 0%,transparent 60%),radial-gradient(80% 50% at 100% 100%,#fbeee2 0%,transparent 60%),var(--bg)}
.wrap{max-width:440px;margin:0 auto;padding:28px 16px 40px}
.brand{display:flex;align-items:center;gap:12px;margin-bottom:22px}
.brand i{display:grid;place-items:center;width:44px;height:44px;border-radius:9999px;background:var(--rose);color:#fff;font-style:normal;font-weight:800;font-size:20px;box-shadow:0 10px 22px -10px rgba(225,29,56,.8)}
.brand small{display:block;font-size:12px;font-weight:600;color:var(--sub)}.brand b{font-size:18px;letter-spacing:-.01em}.brand b em{font-style:normal;color:var(--rose)}
.card{background:#fff;border-radius:26px;padding:24px 20px;box-shadow:0 1px 2px rgba(20,20,30,.04),0 24px 60px -28px rgba(20,20,30,.18),inset 0 0 0 1px rgba(20,20,30,.05)}
h1{font-size:23px;line-height:1.35;margin:0 0 6px;letter-spacing:-.02em}p.lead{margin:0 0 20px;color:var(--sub);font-size:14px;line-height:1.55}
label{display:block;font-size:13px;font-weight:700;margin:16px 0 6px}
input,select{width:100%;font:inherit;font-size:17px;padding:13px 14px;border-radius:14px;border:1px solid var(--line);background:#fafafa;outline:none;transition:border-color .3s,box-shadow .3s}
input:focus,select:focus{border-color:var(--rose);box-shadow:0 0 0 4px rgba(225,29,56,.12);background:#fff}
.pin{letter-spacing:.6em;text-align:center;font-size:22px}
.yn{display:grid;grid-template-columns:1fr 1fr;gap:8px}.yn button{padding:13px;border-radius:14px;border:1px solid var(--line);background:#fafafa;font:inherit;font-weight:700;font-size:16px;cursor:pointer}
.yn button[aria-pressed=true]{background:var(--rose);border-color:var(--rose);color:#fff}
.yn.hq button{font-size:15px;padding:14px 6px}.yn button:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
.row{display:grid;grid-template-columns:110px 1fr;gap:8px}
.agree{display:flex;gap:10px;align-items:flex-start;margin-top:18px;font-size:13px;line-height:1.5;color:#3f3f46}.agree input{width:20px;height:20px;margin-top:1px;flex:none;accent-color:var(--rose)}
.agree details{margin-top:4px;color:var(--sub)}
.go{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:22px;padding:15px;border:0;border-radius:9999px;background:var(--ink);color:#fff;font:inherit;font-weight:800;font-size:16px;cursor:pointer;transition:transform .4s cubic-bezier(.16,1,.3,1),background .4s}
.go:hover{background:var(--rose)}.go:active{transform:scale(.98)}.go:disabled{opacity:.5}
.msg{min-height:20px;margin-top:12px;font-size:14px;font-weight:600;color:var(--rose);line-height:1.5}.msg.okay{color:#047857}
.alt{margin-top:18px;text-align:center;font-size:14px;color:var(--sub)}.alt a{color:var(--rose);font-weight:700;text-decoration:none}
.hide{display:none}
.u{padding:14px 0;border-bottom:1px solid var(--line)}.u .top{display:flex;align-items:center;gap:8px;font-size:17px}.u .meta{margin:4px 0 8px;font-size:13px;color:var(--sub);line-height:1.55}.tag{display:inline-block;padding:2px 8px;border-radius:9999px;font-size:12px;font-weight:700;background:#f4f4f5}
.tag.pending{background:#fff4d6;color:#92600a}.tag.approved{background:#dcfce7;color:#047857}.tag.rejected,.tag.reset{background:#fee2e2;color:#b91c1c}
.act button{margin:2px 4px 2px 0;padding:9px 13px;border-radius:10px;border:1px solid var(--line);background:#fff;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
.act button.yes{background:var(--rose);border-color:var(--rose);color:#fff}
.tabs{display:flex;gap:6px;margin:6px 0 14px;flex-wrap:wrap}.tabs button{padding:7px 12px;border-radius:9999px;border:1px solid var(--line);background:#fff;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
.tabs button[aria-pressed=true]{background:var(--ink);color:#fff;border-color:var(--ink)}
`;

export function page(title, body, script, wide) {
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${title} · 스영툴</title><link rel="icon" href="/app/favicon-32.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="스영툴">
<meta property="og:title" content="스영툴 문이 새로 열렸어요! (메리츠화재 설계사 전용)">
<meta property="og:description" content="사번으로 가입하고 로그인하면 보장 제안서·돈되는 정보·수수료 계산기까지 매일 쓰는 영업 도구가 한 곳에! 눌러서 시작해 보세요.">
<meta property="og:image" content="https://sytool.bojang-plan.workers.dev/og-login.png?v=1">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="description" content="메리츠화재 설계사 전용 스마트 영업TOOL, 스영툴">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<style>${CSS}</style></head><body data-sy-nav="off"><div class="wrap"${wide ? ' style="max-width:960px"' : ''}>
<div class="brand"><i>S</i><div><small>메리츠화재 영업가족을 위한</small><b>스마트 영업TOOL <em>스영툴!</em></b></div></div>
${body}</div><script>
const $=i=>document.getElementById(i);
async function post(url,data){const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});let j={};try{j=await r.json()}catch(e){}return j}
${script}</script><script src="/track/sytrack.js" data-tool="login" data-role="fc" defer></script></body></html>`;
}

export function loginPage(next) {
  const safeNext = JSON.stringify(next && next.startsWith('/') && !next.startsWith('//') ? next : '/');
  return page('로그인', `
<div class="card">
  <h1>로그인</h1><p class="lead">스영툴은 가입하고 승인받은 메리츠화재 설계사만 쓸 수 있어요.</p>
  <form id="f" autocomplete="on">
    <label for="id">사번 (아이디)</label><input id="id" name="username" inputmode="numeric" maxlength="9" placeholder="예) 514000065" autocomplete="username">
    <label for="pin">비밀번호 4자리</label><input id="pin" class="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="current-password">
    <button class="go" id="go">로그인</button><div class="msg" id="msg"></div>
  </form>
  <div class="alt">처음이신가요? <a href="/signup">회원가입</a></div>
</div>`, `
const next=${safeNext};
document.getElementById('f').addEventListener('submit',async e=>{e.preventDefault();const b=document.getElementById('go'),m=document.getElementById('msg');
b.disabled=true;m.textContent='';const j=await post('/api/login',{id:$('id').value.trim(),pin:$('pin').value});b.disabled=false;
if(j.ok){location.replace(next)}else{m.textContent=j.error||'잠시 후 다시 해 주세요.'}});`);
}

export function signupPage() {
  return page('회원가입', `
<div class="card">
  <h1>회원가입</h1><p class="lead">가입 신청 후 관리자가 승인하면 사용할 수 있어요.</p>
  <label>메리츠화재 설계사인가요?</label>
  <div class="yn"><button type="button" data-fc="1">예</button><button type="button" data-fc="0">아니오</button></div>
  <div class="msg" id="nofc"></div>
  <form id="f" class="hide" autocomplete="off">
    <label for="id">사번 9자리 (로그인 아이디)</label><input id="id" inputmode="numeric" maxlength="9" placeholder="예) 514000065">
    <label for="pin">비밀번호 4자리</label><input id="pin" class="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="new-password">
    <label for="pin2">비밀번호 다시</label><input id="pin2" class="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="new-password">
    <label id="hqL">본부 (하나를 눌러 주세요)</label>
    <div class="yn hq" id="hq" role="group" aria-labelledby="hqL">${HQS.map((h) => `<button type="button" aria-pressed="false" data-hq="${h}">${h}</button>`).join('')}</div>
    <label for="name">이름</label><input id="name" maxlength="20" autocomplete="name">
    <label>휴대폰</label>
    <div class="row"><select id="carrier"><option value="">통신사</option><option>SKT</option><option>KT</option><option>LG U+</option><option>알뜰폰</option></select>
      <input id="phone" inputmode="numeric" maxlength="13" placeholder="010-0000-0000" autocomplete="tel"></div>
    <label class="agree"><input type="checkbox" id="consent"><span><b>개인정보 수집·이용에 동의합니다 (필수)</b>
      <details><summary>자세히 보기</summary>수집 항목: 사번, 이름, 본부명, 휴대폰 번호·통신사<br>목적: 스영툴 회원 확인·승인과 로그인<br>보관: 탈퇴(삭제 요청) 때까지. 동의하지 않으면 가입할 수 없어요.</details></span></label>
    <button class="go" id="go">가입 신청</button><div class="msg" id="msg"></div>
  </form>
  <div class="alt">이미 가입하셨나요? <a href="/login">로그인</a></div>
</div>`, `
const f=document.getElementById('f'),nofc=document.getElementById('nofc');
document.querySelectorAll('[data-fc]').forEach(b=>b.addEventListener('click',()=>{
 document.querySelectorAll('[data-fc]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 const yes=b.dataset.fc==='1';f.classList.toggle('hide',!yes);nofc.textContent=yes?'':'스영툴은 메리츠화재 설계사만 가입할 수 있어요.'}));
let hq='';$('hq').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;hq=b.dataset.hq;$('hq').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
f.addEventListener('submit',async e=>{e.preventDefault();const m=document.getElementById('msg'),b=document.getElementById('go');m.className='msg';
 if(!hq){m.textContent='본부를 하나 눌러 주세요.';return}
 if($('pin').value!==$('pin2').value){m.textContent='비밀번호 두 칸이 서로 달라요.';return}
 b.disabled=true;m.textContent='';
 const j=await post('/api/signup',{isFc:true,id:$('id').value.trim(),pin:$('pin').value,bonbu:hq,name:$('name').value,carrier:$('carrier').value,phone:$('phone').value,consent:$('consent').checked});
 b.disabled=false;
 if(j.ok){document.querySelector('.yn').remove();f.innerHTML='<div class="msg okay" style="font-size:16px;margin-top:18px">'+(j.status==='approved'?'가입되었어요. 로그인해 주세요.':'가입 신청이 접수되었어요.<br>관리자 승인 후 사용할 수 있어요.')+'</div>';}
 else{m.textContent=j.error||'잠시 후 다시 해 주세요.'}});`);
}

export function adminPage() {
  return page('회원 관리', `
<div class="card">
  <div class="tabs"><button aria-pressed="true">회원 관리</button><a href="/admin/usage"><button>사용 현황</button></a></div><h1>회원 관리</h1><p class="lead">가입 신청을 확인하고 승인해 주세요. 승인한 사람만 스영툴을 쓸 수 있어요.</p>
  <input id="q" type="search" placeholder="이름으로 찾기 (사번·전화번호도 돼요)" aria-label="회원 찾기" autocomplete="off" style="margin:0 0 12px">
  <div class="tabs" id="tabs"><button data-s="pending" aria-pressed="true">승인 대기</button><button data-s="approved">사용 중</button><button data-s="rejected">거절·초기화</button><button data-s="all">전체</button></div>
  <p class="lead" id="found" role="status" style="margin:0"></p>
  <div id="rows"></div>
  <div class="msg" id="msg"></div>
  <div class="alt"><a href="/">스영툴로</a> · <a href="/api/logout">로그아웃</a></div>
</div>`, `
let all=[],show='pending';const L={pending:'승인 대기',approved:'사용 중',rejected:'거절',reset:'초기화'};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const day=t=>t?new Date(t).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'}):'';
const tel=p=>p.replace(/^(\\d{3})(\\d{3,4})(\\d{4})$/,'$1-$2-$3');
function btns(u){const a=[];if(u.status!=='approved')a.push(['approve','승인','yes']);if(u.status==='pending'||u.status==='approved')a.push(['reject',u.status==='approved'?'사용 중지':'거절','']);
 if(u.locked_until>Date.now())a.push(['unlock','잠금 풀기','']);if(u.status==='approved')a.push(['reset','비밀번호 초기화','']);a.push(['remove','삭제',''])
 return a.map(x=>'<button class="'+x[2]+'" data-a="'+x[0]+'" data-id="'+u.id+'">'+x[1]+'</button>').join('')}
// 검색어가 있으면 탭과 상관없이 전체 회원에서 찾음 (띄어쓰기·대소문자·전화번호 '-' 무시)
const norm=s=>String(s||'').normalize('NFC').toLowerCase().replace(/[\\s-]/g,'');
const hit=(u,q)=>[u.name,u.id,u.phone].some(v=>norm(v).includes(q));
function draw(){const q=norm($('q').value);const list=all.filter(u=>q?hit(u,q):show==='all'||u.status===show||(show==='rejected'&&u.status==='reset'));
 $('found').textContent=q?'전체 회원에서 '+list.length+'명 찾았어요.':'';$('tabs').style.opacity=q?.45:1;
 $('rows').innerHTML=list.length?list.map(u=>'<div class="u"><div class="top"><b>'+esc(u.name)+'</b><span class="tag '+u.status+'">'+L[u.status]+'</span></div><div class="meta">사번 '+esc(u.id)+' · '+esc(u.bonbu)+'<br>'+esc(tel(u.phone))+' ('+esc(u.carrier)+') · 신청 '+day(u.created_at)+(u.last_login?' · 최근 접속 '+day(u.last_login):'')+'</div><div class="act">'+btns(u)+'</div></div>').join(''):'<p style="color:#71717a">'+(q?'찾는 회원이 없어요. 이름을 다시 확인해 주세요.':'없어요.')+'</p>'}
async function load(){const r=await fetch('/api/admin/users');const j=await r.json();if(!j.ok){$('msg').textContent=j.error;return}all=j.users;draw()}
$('q').addEventListener('input',draw);
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;show=b.dataset.s;$('q').value='';$('tabs').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});
$('rows').addEventListener('click',async e=>{const b=e.target.closest('button[data-a]');if(!b)return;
 if((b.dataset.a==='remove'||b.dataset.a==='reset')&&!confirm(b.textContent+' 할까요?'))return;
 const j=await post('/api/admin/action',{id:b.dataset.id,action:b.dataset.a});if(!j.ok)$('msg').textContent=j.error;load()});
load();`, true);
}
