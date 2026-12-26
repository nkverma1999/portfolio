(function(){
  'use strict';
  var d=document, root=d.documentElement;
  root.classList.add('js');

  // Nav: solid on scroll, mobile toggle, active link
  var nav=d.getElementById('nav'), toggle=d.getElementById('navToggle'), links=d.getElementById('navLinks');
  function onScroll(){
    nav.classList.toggle('is-solid', window.scrollY>40);
    var tt=d.getElementById('toTop'); if(tt) tt.hidden = window.scrollY<700;
  }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
  toggle.addEventListener('click',function(){
    var open=toggle.getAttribute('aria-expanded')!=='true';
    toggle.setAttribute('aria-expanded',open); toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
    links.classList.toggle('open',open); nav.classList.toggle('menu-open',open);
  });
  links.addEventListener('click',function(e){
    if(e.target.tagName==='A'){toggle.setAttribute('aria-expanded','false');links.classList.remove('open');nav.classList.remove('menu-open');}
  });
  d.addEventListener('keydown',function(e){ if(e.key==='Escape'&&links.classList.contains('open')){toggle.click();toggle.focus();} });

  // Active section highlight
  var secs=[].slice.call(d.querySelectorAll('main section[id]'));
  var navA=[].slice.call(links.querySelectorAll('a'));
  if('IntersectionObserver' in window){
    var so=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){
        navA.forEach(function(a){a.classList.toggle('is-active',a.getAttribute('href')==='#'+e.target.id);});
      }});
    },{rootMargin:'-45% 0px -50% 0px'});
    secs.forEach(function(s){so.observe(s);});
  }

  // Reveal on scroll
  var rev=[].slice.call(d.querySelectorAll('.reveal'));
  if('IntersectionObserver' in window){
    var ro=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); ro.unobserve(e.target);} });
    },{threshold:.12});
    rev.forEach(function(el,i){ el.style.transitionDelay=(i%5)*80+'ms'; ro.observe(el); });
  } else { rev.forEach(function(el){el.classList.add('in');}); }

  // Timeline tabs
  var tabs=[].slice.call(d.querySelectorAll('.tl__tab'));
  function select(tab,focus){
    tabs.forEach(function(t){
      var on=t===tab; t.setAttribute('aria-selected',on); t.tabIndex=on?0:-1;
      d.getElementById(t.getAttribute('aria-controls')).hidden=!on;
    });
    if(focus) tab.focus();
  }
  tabs.forEach(function(t,i){
    t.tabIndex=t.getAttribute('aria-selected')==='true'?0:-1;
    t.addEventListener('click',function(){select(t);});
    t.addEventListener('keydown',function(e){
      var k=e.key, n=null;
      if(k==='ArrowDown'||k==='ArrowRight') n=tabs[(i+1)%tabs.length];
      if(k==='ArrowUp'||k==='ArrowLeft') n=tabs[(i-1+tabs.length)%tabs.length];
      if(k==='Home') n=tabs[0]; if(k==='End') n=tabs[tabs.length-1];
      if(n){e.preventDefault();select(n,true);}
    });
  });

  // Project accordions
  function setCard(btn,open){
    btn.setAttribute('aria-expanded',open);
    d.getElementById(btn.getAttribute('aria-controls')).hidden=!open;
  }
  var heads=[].slice.call(d.querySelectorAll('.pcard__head'));
  heads.forEach(function(b){
    b.addEventListener('click',function(){ setCard(b,b.getAttribute('aria-expanded')!=='true'); });
  });
  // Open the first case study by default so the section never looks empty
  if(heads[0]) setCard(heads[0],true);

  // Deep link from timeline to a project card
  d.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('[data-open]'); if(!a) return;
    var card=d.getElementById(a.getAttribute('data-open')); if(!card) return;
    setCard(card.querySelector('.pcard__head'),true);
  });
  if(location.hash){
    var h=d.querySelector(location.hash+'.pcard'); if(h) setCard(h.querySelector('.pcard__head'),true);
  }

  // Contact form -> composes an email (no backend)
  var f=d.getElementById('cform'), note=d.getElementById('cformNote');
  if(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var v=function(n){return (f.elements[n].value||'').trim();};
      var ok=true;
      ['name','email','msg'].forEach(function(n){
        var bad=!v(n)||(n==='email'&&!/^\S+@\S+\.\S+$/.test(v(n)));
        f.elements[n].classList.toggle('invalid',bad); if(bad) ok=false;
      });
      if(!ok){ note.textContent='Please fill in your name, a valid email and a short message.'; return; }
      var subject='Portfolio enquiry: '+v('topic');
      var body='Hello Nitish,\n\n'+v('msg')+'\n\n— '+v('name')+(v('org')?'\n'+v('org'):'')+'\n'+v('email');
      location.href='mailto:nverma@bt.iitr.ac.in?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
      note.textContent='Your email app should now open with the message ready. If it does not, write to nverma@bt.iitr.ac.in directly.';
    });
  }

  // Back to top
  var tt=d.getElementById('toTop');
  tt.addEventListener('click',function(){ window.scrollTo({top:0,behavior:'smooth'}); });

  // Case study library: search + industry filter
  var q=d.getElementById('libq');
  if(q){
    var cards=[].slice.call(d.querySelectorAll('.lc')), btns=[].slice.call(d.querySelectorAll('.lib__f button')), ind='All', count=d.getElementById('libn');
    var apply=function(){
      var term=q.value.trim().toLowerCase(), n=0;
      cards.forEach(function(c){
        var show=(ind==='All'||c.getAttribute('data-ind')===ind)&&c.getAttribute('data-q').indexOf(term)>-1;
        c.hidden=!show; if(show) n++;
      });
      count.textContent=n?n+(n===1?' project':' projects'):'No projects match. Try another word or filter.';
    };
    q.addEventListener('input',apply);
    btns.forEach(function(b){ b.addEventListener('click',function(){
      ind=b.getAttribute('data-f'); btns.forEach(function(x){x.setAttribute('aria-pressed',x===b);}); apply();
    }); });
  }

  var y=d.getElementById('yr'); if(y) y.textContent=new Date().getFullYear();
})();
