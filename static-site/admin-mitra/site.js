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
   var body={kind:'contact',subject:d.get('topic')||'Enquiry',fields:{name:d.get('name'),phone:d.get('phone'),email:d.get('email'),topic:d.get('topic'),message:d.get('message'),Consent:d.get('consent')||''}};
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
if(window.innerWidth<761){document.querySelectorAll('[data-aos=fade-left],[data-aos=fade-right]').forEach(function(e){e.setAttribute('data-aos','fade-up')})}
if(window.AOS){try{AOS.init({duration:750,easing:'ease-out-cubic',once:true,offset:70,disable:window.matchMedia('(prefers-reduced-motion: reduce)').matches})}catch(e){}}
var spb=document.querySelector('.sp'),tt=document.querySelector('.totop');
function prog(){var h=document.documentElement,m=h.scrollHeight-h.clientHeight;if(spb)spb.style.transform='scaleX('+(m>0?Math.min(1,window.scrollY/m):0)+')';if(tt)tt.classList.toggle('show',window.scrollY>700)}
prog();window.addEventListener('scroll',prog,{passive:true});
var els=document.querySelectorAll('[data-count]');
if(els.length&&'IntersectionObserver' in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);var el=e.target,t=el.textContent,m=t.match(/^([^\d]*)([\d,]*\.?\d+)(.*)$/);if(!m)return;var num=parseFloat(m[2].replace(/,/g,'')),dec=(m[2].split('.')[1]||'').length,com=m[2].indexOf(',')>-1,t0=null;
  function f(n){return com?n.toLocaleString('en-IN',{minimumFractionDigits:dec,maximumFractionDigits:dec}):n.toFixed(dec)}
  function step(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/1500),v=num*(1-Math.pow(1-p,3));el.textContent=m[1]+f(v)+m[3];if(p<1)requestAnimationFrame(step);else el.textContent=t}
  requestAnimationFrame(step)})},{threshold:.6});
 els.forEach(function(el){io.observe(el)});
}
})();
document.getElementById('yr')&&(document.getElementById('yr').textContent=new Date().getFullYear());