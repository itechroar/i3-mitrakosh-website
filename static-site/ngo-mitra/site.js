(function(){
var b=document.querySelector('.burger'),n=document.querySelector('nav.main');
var tp=document.querySelector('.top');function sc(){if(tp)tp.classList.toggle('scrolled',window.scrollY>8)}sc();window.addEventListener('scroll',sc,{passive:true});
if(b)b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
var f=document.getElementById('cf');
if(f){
 var api=document.querySelector('meta[name="i3-api"]'),cm=document.querySelector('meta[name="i3-captcha"]'),tok='',cw=document.getElementById('capw'),cq=document.getElementById('capq'),ci=document.getElementById('capi'),ok=document.querySelector('.ok-msg'),er=document.querySelector('.err-msg');
 function loadCap(){if(!cm||!cw)return;fetch(cm.content).then(function(r){return r.json()}).then(function(c){tok=c.token;cq.textContent=c.q;cw.hidden=false;ci.value=''}).catch(function(){})}
 loadCap();
 f.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(f),to=f.dataset.to;
  if(er)er.style.display='none';
  if(api){
   var body={kind:'contact',subject:d.get('topic')||'Enquiry',fields:{name:d.get('name'),phone:d.get('phone'),email:d.get('email'),topic:d.get('topic'),message:d.get('message')}};
   if(cm)body.captcha={token:tok,answer:ci.value.trim()};
   fetch(api.content,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j}})}).then(function(x){
    if(x.ok){f.reset();if(ok){ok.textContent='Thank you. We have received your message and will reply soon.';ok.style.display='block'}loadCap()}
    else{if(er){er.textContent=(x.j&&x.j.error)||'Please check the form and try again.';er.style.display='block'}loadCap()}
   }).catch(function(){if(er){er.textContent='Could not send right now. Please email us instead.';er.style.display='block'}});
   return;}
  var body2='Name: '+d.get('name')+'\nPhone: '+d.get('phone')+'\nEmail: '+d.get('email')+'\n\n'+d.get('message');
  if(ok)ok.style.display='block';
  window.location.href='mailto:'+to+'?subject='+encodeURIComponent(d.get('topic')||'Enquiry')+'&body='+encodeURIComponent(body2);});
}
})();
document.getElementById('yr')&&(document.getElementById('yr').textContent=new Date().getFullYear());