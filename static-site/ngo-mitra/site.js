(function(){
var b=document.querySelector('.burger'),n=document.querySelector('nav.main');
if(b)b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
var f=document.getElementById('cf');
if(f)f.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(f),to=f.dataset.to;
 var body='Name: '+d.get('name')+'\nPhone: '+d.get('phone')+'\nEmail: '+d.get('email')+'\n\n'+d.get('message');
 var m=document.querySelector('.ok-msg');if(m)m.style.display='block';
 window.location.href='mailto:'+to+'?subject='+encodeURIComponent(d.get('topic')||'Enquiry')+'&body='+encodeURIComponent(body);});
})();
document.getElementById('yr')&&(document.getElementById('yr').textContent=new Date().getFullYear());