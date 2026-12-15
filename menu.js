/* 대의초설명서 · 메뉴 관리 (구글 시트 연동) */
(function(){
'use strict';
var CK='daeui-menu-cache', NK='daeui-editor-name';
var D=window.DAEUI; if(!D)return;
var API=D.api;
var $=function(s,r){return (r||document).querySelector(s)};
var esc=D.esc;
function ls(k,v){try{if(v===undefined){var x=localStorage.getItem(k);return x==null?null:JSON.parse(x)}localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}

/* 아이콘 추가 */
var extra={
 plus:'<path d="M12 5v14M5 12h14"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
 eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
 eyeOff:'<path d="M3 3l18 18M10.6 5.7A9 9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-3 3.7M6.3 7.5A16 16 0 0 0 2.5 12S6 18.5 12 18.5c1.4 0 2.7-.3 3.8-.8"/>',
 down:'<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>',
 folder:'<path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>'
};
for(var k in extra)if(!D.icons[k])D.icons[k]=extra[k];

/* 다른 페이지 안에 들어 있을 때: 구글 문서는 새 탭으로 열기 */
/*__framed*/
if(window.top!==window){document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a&&/^https?:/.test(a.href)){a.target='_blank';a.rel='noopener';}},true);}

/* ---------- 읽기: 앱 본체가 인증 후 불러옴 ---------- */
function apply(d){ if(d&&d.ok&&d.cats&&d.items&&d.cats.length)D.set(d.cats,d.items); }

/* ---------- 쓰기 ---------- */
function post(body){
  body.code=D.pass; body.by=ls(NK)||'';
  return fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)})
    .then(function(r){return r.json()});
}
function rawPost(body){
  return fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)}).then(function(r){return r.json()});
}
var all=null; // 관리용(숨김 포함)

/* ---------- 화면 ---------- */
var css=document.createElement('style');
css.textContent=
'.mg{position:fixed;inset:0;z-index:40;background:var(--bg);color:var(--ink);overflow-y:auto;-webkit-overflow-scrolling:touch}'+
'.mg-in{max-width:600px;margin:0 auto;padding:calc(env(safe-area-inset-top) + 14px) 18px 60px}'+
'.mg-top{display:flex;align-items:center;gap:10px;position:sticky;top:0;background:var(--bg);padding:6px 0 12px;z-index:2}'+
'.mg-top h1{flex:1;font-size:22px;font-weight:800;margin:0}'+
'.mg-btn{border:0;border-radius:14px;padding:11px 16px;font:inherit;font-weight:700;font-size:15px;background:var(--chip);color:var(--ink);display:inline-flex;gap:6px;align-items:center;cursor:pointer}'+
'.mg-btn.p{background:var(--brand);color:#fff}.mg-btn.sm{padding:8px 10px;font-size:13.5px;border-radius:11px}.mg-btn[disabled]{opacity:.4}'+
'.mg-btn .i{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}'+
'.mg-note{font-size:14px;color:var(--sub);line-height:1.5;margin:4px 0 14px}'+
'.mg-cat{display:flex;align-items:center;gap:8px;margin:22px 0 8px}.mg-cat b{flex:1;font-size:15px;color:var(--sub)}'+
'.mg-row{display:flex;align-items:center;gap:6px;padding:10px 12px;background:var(--card);border-radius:16px;box-shadow:inset 0 0 0 1px var(--line);margin-bottom:8px}'+
'.mg-row.off{opacity:.5}.mg-row .t{flex:1;min-width:0}.mg-row .t b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mg-row .t small{color:var(--sub);font-size:13px}'+
'.mg-ib{width:38px;height:40px;border:0;background:var(--chip);border-radius:11px;display:grid;place-items:center;color:var(--ink);cursor:pointer;flex:none}.mg-ib[disabled]{opacity:.3}'+
'.mg-ib .i{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}'+
'.mg-form{display:flex;flex-direction:column;gap:6px}.mg-form label{font-size:14px;font-weight:700;margin-top:12px}'+
'.mg-form input,.mg-form select{font:inherit;font-size:16px;padding:13px 14px;border-radius:13px;border:1px solid var(--line);background:var(--card);color:var(--ink);width:100%;box-sizing:border-box}'+
'.mg-form .h{font-size:13px;color:var(--sub);line-height:1.45}'+
'.mg-ics{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}.mg-ics button{aspect-ratio:1;border:2px solid transparent;border-radius:13px;background:var(--chip);display:grid;place-items:center;color:var(--ink);cursor:pointer}'+
'.mg-ics button[aria-pressed=true]{border-color:var(--brand);color:var(--brand)}.mg-ics .i{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'+
'.mg-err{color:#D0342C;font-size:14px;min-height:20px;margin-top:8px}.mg-sp{height:14px}'+
'html{scrollbar-gutter:stable}'+
'.mg-note{font-size:15.5px}.mg-cat b{font-size:17px}.mg-row .t b{font-size:18px}.mg-row .t small{font-size:15px}.mg-btn{font-size:16px}.mg-btn.sm{font-size:15px}.mg-form label{font-size:16px}.mg-form .h{font-size:14.5px}.mg-form input,.mg-form select{font-size:17px}.mg-err{font-size:15.5px}.mg-top h1{font-size:24px}'+
'@media (min-width:900px){.mg{overflow-y:scroll}}'+
'@media (min-width:900px){.mg-in{max-width:960px;padding-left:20px;padding-right:20px}}';
document.head.appendChild(css);

var root=null;
function open(){
  if(!ls(NK)){
    var n=(prompt('수정 기록에 남길 이름을 적어 주세요 (예: 김교감)')||'').trim();
    if(!n)return; ls(NK,n);
  }
  root=document.createElement('div'); root.className='mg'; document.body.appendChild(root);
  document.documentElement.style.overflow='hidden';
  root.innerHTML='<div class="mg-in"><p class="mg-note">불러오는 중…</p></div>';
  reload();
}
function close(){ if(root){root.remove();root=null;document.documentElement.style.overflow='';} }
function reload(){
  post({action:'list'}).then(function(d){ if(!d.ok)throw 0; all=d; list(); })
   .catch(function(){ if(root)root.querySelector('.mg-in').innerHTML='<p class="mg-note">서버에 연결하지 못했어요. 인터넷을 확인하고 다시 열어 주세요.</p><button class="mg-btn" id="mgx">닫기</button>',$('#mgx',root).onclick=close; });
}
function ic(k){return D.svg(k)}
function afterSave(d){ if(!d||!d.ok)throw d; all=d; var pub={ok:true,cats:d.cats,items:d.items.filter(function(x){return !x.h})}; ls(CK,pub); apply(pub); }

function list(){
  var h='<div class="mg-in"><div class="mg-top"><button class="mg-ib" id="mgb" aria-label="닫기">'+ic('x')+'</button><h1>메뉴 관리</h1><button class="mg-btn p" id="mgn">'+ic('plus')+'새 메뉴</button></div>'+
   '<p class="mg-note">고치면 모든 선생님 앱에 바로 반영돼요. 지운 메뉴는 ‘숨김’으로 보관되고 언제든 다시 켤 수 있어요. 수정 기록은 시트의 log 탭에 남습니다.</p>';
  all.cats.forEach(function(c){
    h+='<div class="mg-cat"><b>'+esc(c.n)+'</b><button class="mg-btn sm" data-cr="'+c.id+'">이름 수정</button></div>';
    var its=all.items.filter(function(x){return x.cat===c.id});
    if(!its.length)h+='<p class="mg-note">아직 메뉴가 없어요.</p>';
    its.forEach(function(it,i){
      h+='<div class="mg-row'+(it.h?' off':'')+'"><div class="t"><b>'+esc(it.n)+(it.h?' (숨김)':'')+'</b><small>'+(it.u?'링크 연결됨':'링크 없음 · 준비 중')+'</small></div>'+
      '<button class="mg-ib" data-mv="'+it.id+'" data-d="-1" '+(i?'':'disabled')+' aria-label="위로">'+ic('up')+'</button>'+
      '<button class="mg-ib" data-mv="'+it.id+'" data-d="1" '+(i<its.length-1?'':'disabled')+' aria-label="아래로">'+ic('down')+'</button>'+
      '<button class="mg-ib" data-ed="'+it.id+'" aria-label="수정">'+ic('edit')+'</button>'+
      '<button class="mg-ib" data-hd="'+it.id+'" aria-label="'+(it.h?'다시 보이기':'숨기기')+'">'+ic(it.h?'eye':'eyeOff')+'</button></div>';
    });
  });
  h+='<div class="mg-sp"></div><button class="mg-btn" id="mgc">'+ic('plus')+'새 분류 만들기</button></div>';
  root.innerHTML=h; root.scrollTop=root.scrollTop;
}
function busy(p){
  D.toast('저장하는 중…');
  return p.then(function(d){afterSave(d);D.toast('저장했어요');return d;}).catch(function(e){D.toast(e&&e.error==='url'?'링크 주소가 올바르지 않아요':e&&e.error==='code'?'비밀번호가 바뀌었어요. 앱을 다시 열어 주세요':'저장하지 못했어요. 다시 시도해 주세요');throw e;});
}
function guess(u){ return /\/spreadsheets\//.test(u)?'grid':/\/document\//.test(u)?'file':/\/folders\//.test(u)?'folder':/\/presentation\//.test(u)?'chart':/\/forms\//.test(u)?'clip':'file'; }

function form(it){
  var cur=it||{id:'',cat:all.cats[0].id,n:'',d:'',u:'',ic:'file',k:''};
  var sel=cur.ic, keys=Object.keys(D.icons);
  var h='<div class="mg-in"><div class="mg-top"><button class="mg-ib" id="mgb" aria-label="뒤로">'+ic('up').replace('<svg','<svg style="transform:rotate(-90deg)"')+'</button><h1>'+(it?'메뉴 수정':'새 메뉴')+'</h1></div><div class="mg-form">'+
   '<label>메뉴 이름</label><input id="f-n" maxlength="40" value="'+esc(cur.n)+'" placeholder="예: 학교행사 사진">'+
   '<label>분류</label><select id="f-c">'+all.cats.map(function(c){return '<option value="'+c.id+'"'+(c.id===cur.cat?' selected':'')+'>'+esc(c.n)+'</option>'}).join('')+'</select>'+
   '<label>구글 링크</label><input id="f-u" inputmode="url" value="'+esc(cur.u)+'" placeholder="구글 시트·문서·폴더 주소를 붙여넣기">'+
   '<span class="h">구글 시트에서 ‘공유 → 링크 복사’ 한 주소를 붙여넣으세요. 비워 두면 ‘준비 중’으로 보여요. 보는 선생님이 열 수 있도록 시트의 공유 설정(링크가 있는 사용자)은 직접 확인해 주세요.</span>'+
   '<label>한 줄 설명 (선택)</label><input id="f-d" maxlength="80" value="'+esc(cur.d)+'" placeholder="예: 이번 학기 행사 사진 모음">'+
   '<label>아이콘</label><div class="mg-ics" id="f-i">'+keys.map(function(k){return '<button type="button" data-ic="'+k+'" aria-pressed="'+(k===sel)+'" aria-label="'+k+'">'+ic(k)+'</button>'}).join('')+'</div>'+
   '<div class="mg-err" id="f-e"></div><button class="mg-btn p" id="f-s" style="justify-content:center">저장</button></div></div>';
  root.innerHTML=h; root.scrollTop=0;
  $('#f-i',root).onclick=function(e){var b=e.target.closest('[data-ic]');if(!b)return;sel=b.dataset.ic;[].forEach.call(this.children,function(x){x.setAttribute('aria-pressed',x===b)})};
  $('#f-u',root).oninput=function(){ if(!it&&sel==='file'||(!it&&true)){ var g=guess(this.value); sel=g; [].forEach.call($('#f-i',root).children,function(x){x.setAttribute('aria-pressed',x.dataset.ic===g)}); } };
  $('#mgb',root).onclick=list;
  $('#f-s',root).onclick=function(){
    var n=$('#f-n',root).value.trim(), u=$('#f-u',root).value.trim(), e=$('#f-e',root);
    if(!n){e.textContent='메뉴 이름을 적어 주세요';return}
    if(u&&!/^https?:\/\/\S+$/i.test(u)){e.textContent='링크는 https:// 로 시작하는 주소여야 해요';return}
    var btn=this; btn.disabled=true;
    var item={id:cur.id,cat:$('#f-c',root).value,n:n,d:$('#f-d',root).value.trim(),u:u,ic:sel,k:cur.k||n};
    busy(post({action:'saveItem',item:item})).then(list,function(){btn.disabled=false});
  };
}
function cat(c){
  var n=(prompt(c?'분류 이름을 고쳐 주세요':'새 분류 이름',c?c.n:'')||'').trim(); if(!n)return;
  busy(post({action:'saveCat',cat:{id:c?c.id:'',n:n,ic:'folder'}})).then(list,function(){});
}
/* ---------- 관리자 도구: 앱 비밀번호 변경 ---------- */
var aroot=null;
function aclose(){ if(aroot){aroot.remove();aroot=null;document.documentElement.style.overflow='';} }
function adminOpen(){
  aroot=document.createElement('div'); aroot.className='mg'; document.body.appendChild(aroot);
  document.documentElement.style.overflow='hidden'; step1('');
}
function adminShell(title,body){
  aroot.innerHTML='<div class="mg-in"><div class="mg-top"><button class="mg-ib" id="ax" aria-label="닫기">'+ic('x')+'</button><h1>'+title+'</h1></div><div class="mg-form">'+body+'</div></div>';
  $('#ax',aroot).onclick=aclose;
}
function step1(msg){
  adminShell('관리자 도구','<p class="mg-note">관리자 번호를 입력하면 앱 비밀번호를 바꿀 수 있어요.</p><label>관리자 번호</label><input id="a-n" type="password" inputmode="numeric" autocomplete="off" maxlength="12"><div class="mg-err" id="a-e">'+(msg||'')+'</div><button class="mg-btn p" id="a-s" style="justify-content:center">확인</button>');
  var go=function(){
    var v=$('#a-n',aroot).value.trim(), e=$('#a-e',aroot); if(!v){e.textContent='관리자 번호를 입력해 주세요';return}
    e.textContent='확인하는 중…';
    rawPost({action:'adminCheck',admin:v}).then(function(d){
      if(d.ok)step2(v); else e.textContent=d.error==='locked'?'시도가 너무 많아 잠겼어요. 잠시 뒤에 다시 해 주세요':'관리자 번호가 맞지 않아요';
    }).catch(function(){e.textContent='인터넷 연결을 확인해 주세요'});
  };
  $('#a-s',aroot).onclick=go; $('#a-n',aroot).onkeydown=function(e){if(e.key==='Enter')go()};
}
function step2(adm){
  adminShell('비밀번호 바꾸기','<p class="mg-note">새 비밀번호는 숫자 4자리예요. 바꾸면 모든 선생님이 새 비밀번호로 다시 들어와야 해요.</p><label>새 비밀번호 (숫자 4자리)</label><input id="b-1" type="password" inputmode="numeric" maxlength="4" autocomplete="off"><label>한 번 더</label><input id="b-2" type="password" inputmode="numeric" maxlength="4" autocomplete="off"><div class="mg-err" id="b-e"></div><button class="mg-btn p" id="b-s" style="justify-content:center">비밀번호 바꾸기</button>');
  $('#b-s',aroot).onclick=function(){
    var a=$('#b-1',aroot).value, b=$('#b-2',aroot).value, e=$('#b-e',aroot);
    if(!/^\d{4}$/.test(a)){e.textContent='숫자 4자리로 입력해 주세요';return}
    if(a!==b){e.textContent='두 번 입력한 번호가 달라요';return}
    var btn=this; btn.disabled=true; e.textContent='바꾸는 중…';
    rawPost({action:'setCode',admin:adm,newCode:a,by:ls(NK)||'관리자'}).then(function(d){
      if(!d.ok)throw d;
      adminShell('바꿨어요','<p class="mg-note">새 비밀번호로 바꿨어요. 다른 선생님들께 새 번호를 알려 주세요. 이 화면은 다시 열려요.</p><button class="mg-btn p" id="b-ok" style="justify-content:center">확인</button>');
      $('#b-ok',aroot).onclick=function(){location.reload()};
    }).catch(function(d){btn.disabled=false;e.textContent=d&&d.error==='locked'?'잠겼어요. 잠시 뒤에 다시 해 주세요':d&&d.error==='code'?'관리자 번호가 맞지 않아요':'바꾸지 못했어요. 다시 시도해 주세요'});
  };
}
document.addEventListener('click',function(e){
  if(e.target.closest('#adminTool')){adminOpen();return;}
  var t=e.target.closest('#menuAdmin'); if(t){open();return;}
  if(!root||!root.contains(e.target))return;
  var b;
  if((b=e.target.closest('#mgb'))&&b.closest('.mg-top')&&root.querySelector('h1').textContent==='메뉴 관리'){close();return;}
  if(e.target.closest('#mgn')){form(null);return;}
  if(e.target.closest('#mgc')){cat(null);return;}
  if((b=e.target.closest('[data-cr]'))){cat(all.cats.filter(function(c){return c.id===b.dataset.cr})[0]);return;}
  if((b=e.target.closest('[data-ed]'))){form(all.items.filter(function(x){return x.id===b.dataset.ed})[0]);return;}
  if((b=e.target.closest('[data-hd]'))){var it=all.items.filter(function(x){return x.id===b.dataset.hd})[0];busy(post({action:'hide',id:it.id,hidden:!it.h})).then(list,function(){});return;}
  if((b=e.target.closest('[data-mv]'))){busy(post({action:'move',id:b.dataset.mv,dir:+b.dataset.d})).then(list,function(){});return;}
});
})();
