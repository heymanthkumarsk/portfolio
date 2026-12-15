(function(){
  var root=document.documentElement;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(s,c){return(c||document).querySelector(s)};
  var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

  // Theme toggle (remembers choice)
  $('#theme').addEventListener('click',function(){
    var next=root.dataset.theme==='dark'?'light':'dark';
    root.dataset.theme=next;
    var m=$('meta[name="theme-color"]');if(m)m.content=next==='dark'?'#070b14':'#f7f9fd';
    try{localStorage.setItem('theme',next)}catch(e){}
  });

  // Hero title slider (seamless loop using a cloned first item)
  var track=$('.track'),count=track.children.length,i=0;
  if(!reduce){
    track.appendChild(track.children[0].cloneNode(true));
    setInterval(function(){
      i++;track.style.transform='translateY(-'+i*1.2+'em)';
      if(i===count){setTimeout(function(){
        track.style.transition='none';track.style.transform='translateY(0)';i=0;
        track.offsetHeight;track.style.transition='';},750)}
    },2400);
  }

  // Mobile menu
  var burger=$('#burger'),menu=$('#menu');
  function closeMenu(){menu.classList.remove('open');burger.setAttribute('aria-expanded','false')}
  burger.addEventListener('click',function(){burger.setAttribute('aria-expanded',menu.classList.toggle('open'))});
  menu.addEventListener('click',function(e){if(e.target.tagName==='A')closeMenu()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu()});

  // Projects: category filter + "View All Works"
  var LIMIT=6,filter='all',expanded=false;
  var cards=$$('#grid .card'),moreBtn=$('#more');
  function render(){
    // var matches=cards.filter(function(c){return filter==='all'||c.dataset.cat===filter});
    var matches=cards.filter(function(c){return filter==='all'||c.dataset.cat.split(' ').indexOf(filter)>-1});
    cards.forEach(function(c){c.classList.add('hide')});
    matches.forEach(function(c,idx){
      if(expanded||idx<LIMIT)c.classList.remove('hide');
    });
    var extra=matches.length>LIMIT;
    moreBtn.hidden=!extra;
    moreBtn.textContent=expanded?'Show Less':'View All Works ('+matches.length+')';
    moreBtn.setAttribute('aria-expanded',expanded);
  }
  $$('.chip').forEach(function(b){b.addEventListener('click',function(){
    $$('.chip').forEach(function(x){x.classList.remove('active')});
    b.classList.add('active');filter=b.dataset.f;expanded=false;render();
  })});
  moreBtn.addEventListener('click',function(){
    expanded=!expanded;render();
    if(!expanded)$('#work').scrollIntoView({behavior:reduce?'auto':'smooth'});
  });
  render();

  // Entrance animations on scroll (cards stagger, headings and groups fade up)
  $$('.section .eyebrow,.section h2,.filters,.more').forEach(function(el){if(!el.closest('.reveal'))el.classList.add('reveal')});
  ['.skills .skill','.steps li'].forEach(function(s){$$(s).forEach(function(el,n){el.style.setProperty('--d',n*.09+'s')})});
  var els=$$('.reveal');
  if('IntersectionObserver' in window&&!reduce){
    cards.forEach(function(c){c.classList.add('pre')});
    var io=new IntersectionObserver(function(es){
      var n=0;
      es.forEach(function(e){
        if(!e.isIntersecting)return;
        var t=e.target;io.unobserve(t);
        if(t.classList.contains('card')){
          t.style.animationDelay=(n++*0.1)+'s';
          t.classList.remove('pre');t.classList.add('enter');
          t.addEventListener('animationend',function(){t.classList.remove('enter');t.style.animationDelay=''},{once:true});
        }else t.classList.add('in');
      });
    },{threshold:.12});
    els.concat(cards).forEach(function(el){io.observe(el)});
  }else els.forEach(function(el){el.classList.add('in')});

  // Scroll progress, back-to-top, active nav link
  var bar=$('#progress'),topBtn=$('#top-btn');
  var secs=$$('#work,#about,#skills,#contact'),links=$$('#menu a[href^="#"]');
  var ticking=false;
  function onScroll(){
    var y=scrollY,max=root.scrollHeight-innerHeight;
    bar.style.transform='scaleX('+(max>0?y/max:0)+')';
    topBtn.classList.toggle('show',y>600);
    var cur='';
    secs.forEach(function(s){if(s.getBoundingClientRect().top<=innerHeight*.35)cur=s.id});
    links.forEach(function(a){a.classList.toggle('active',a.getAttribute('href')==='#'+cur)});
    ticking=false;
  }
  addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
  onScroll();
  topBtn.addEventListener('click',function(){scrollTo({top:0,behavior:reduce?'auto':'smooth'})});

  // Custom cursor (desktop only)
  var cur=$('#cursor');
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
    root.classList.add('has-cursor');
    addEventListener('mousemove',function(e){
      cur.style.left=e.clientX+'px';cur.style.top=e.clientY+'px';cur.classList.add('on')});
    document.addEventListener('mouseleave',function(){cur.classList.remove('on')});
    document.addEventListener('mouseover',function(e){
      cur.classList.toggle('hover',!!e.target.closest('a,button,input,textarea,.card'))});
  }

  // Contact form -> Send to WhatsApp
  var contactForm = $('#form');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault(); // Stop page reload
      
      // Get form values
      var name = contactForm.querySelector('[name="name"]').value;
      var email = contactForm.querySelector('[name="email"]').value;
      var phone = contactForm.querySelector('[name="phone"]').value || 'Not provided';
      var message = contactForm.querySelector('[name="message"]').value;

      // IMPORTANT: Replace with your WhatsApp number (Country code + number, NO plus sign)
      var myWhatsAppNumber = '919847236569'; 

      // Format the text
      var text = '*New Enquiry from Website*%0A%0A' +
                 '*Name:* ' + encodeURIComponent(name) + '%0A' +
                 '*Email:* ' + encodeURIComponent(email) + '%0A' +
                 '*Phone:* ' + encodeURIComponent(phone) + '%0A%0A' +
                 '*Message:*%0A' + encodeURIComponent(message);

      // Open WhatsApp in a new tab
      var whatsappURL = 'https://wa.me/' + myWhatsAppNumber + '?text=' + text;
      window.open(whatsappURL, '_blank');
      
      // Clear the form
      contactForm.reset();

      // Show a thank you message
      alert('Thank you, ' + name + '! Your message has been prepared in WhatsApp. Please press the Send button in WhatsApp to deliver it to me.');
    });
  }

  // Set current year in footer
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();




/* ===== CHRISTMAS SNOW + BANNER ===== */
(function () {
  "use strict";

  if (document.documentElement.classList.contains("no-xmas")) return; // stop snow + banner

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  /* --- Snowfall on canvas (sits BEHIND the glass cards) --- */
  var canvas = document.getElementById("snow");
  if (canvas) {
    var ctx = canvas.getContext("2d", { alpha: true });
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var flakes = [];
    // Slightly more flakes so there's plenty to see through the frosted cards.
    var MAX_FLAKES = 110;
    var colors = ["#ffffff", "#eaf6ff", "#d8ecff", "#fff6dc"];

    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Density scaled to viewport; capped so phones stay smooth.
      var target = Math.min(MAX_FLAKES, Math.floor((W * H) / 16000));
      while (flakes.length < target) flakes.push(makeFlake(true));
      if (flakes.length > target) flakes.length = target;
    }

    function makeFlake(initial) {
      // Bigger, brighter flakes read as soft bokeh once the card blur hits them.
      var r = 1.5 + Math.random() * 3.2;
      return {
        x: Math.random() * W,
        y: initial ? Math.random() * H : -10,
        r: r,
        speedY: 0.45 + Math.random() * 1.15 + r * 0.22,
        speedX: (Math.random() - 0.5) * 0.6,
        drift: Math.random() * Math.PI * 2,
        driftSpeed: 0.005 + Math.random() * 0.01,
        alpha: 0.6 + Math.random() * 0.4,
        color: colors[(Math.random() * colors.length) | 0]
      };
    }

    var last = performance.now();

    function frame(now) {
      var dt = Math.min(now - last, 40) / 16.67; // normalize to ~60fps
      last = now;
      ctx.clearRect(0, 0, W, H);

      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.drift += f.driftSpeed * dt;
        f.x += (f.speedX + Math.sin(f.drift) * 0.35) * dt;
        f.y += f.speedY * dt;

        if (f.y - f.r > H + 10) {
          flakes[i] = makeFlake(false);
          continue;
        }
        if (f.x < -20) f.x = W + 20;
        if (f.x > W + 20) f.x = -20;

        // Soft glow makes the flakes survive the card's backdrop blur.
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = f.color;
        ctx.shadowBlur = f.r * 2.2;
        ctx.shadowColor = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Reset shadow so the next clearRect isn't tinted.
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    requestAnimationFrame(frame);

    // Pause the animation loop when the tab is hidden to save CPU/battery.
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        last = performance.now();
      } else {
        last = performance.now();
      }
    });
  }

  /* --- Greeting banner (dismissible, remembers choice) --- */
  var banner = document.querySelector(".xmas-banner");
  if (banner) {
    var closeBtn = banner.querySelector(".xmas-banner__close");
    var dismissed = false;
    try { dismissed = localStorage.getItem("xmas-dismissed") === "1"; } catch (e) {}

    if (!dismissed) {
      setTimeout(function () { banner.classList.add("show"); }, 900);
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        banner.classList.remove("show");
        try { localStorage.setItem("xmas-dismissed", "1"); } catch (e) {}
      });
    }
  }
})();









/* *************************************************************************************************===== CONTACT POPUP ===== */
(function () {
  var modal = document.getElementById('contactModal');
  if (!modal) return;

  var root = document.documentElement;
  var form = document.getElementById('popupForm');
  var status = document.getElementById('popupStatus');
  var panel = modal.querySelector('.modal__panel');
  var lastFocus = null;
  var closeTimer = null;
  var WHATSAPP_NUMBER = '919847236569'; // country code + number, no plus sign

  function open(e) {
    if (e) e.preventDefault();
    lastFocus = document.activeElement;
    clearTimeout(closeTimer);
    status.textContent = '';
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    root.classList.add('modal-open');
    setTimeout(function () {
      var first = form.querySelector('input');
      if (first) first.focus({ preventScroll: true });
    }, 120);
  }

  function close() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    root.classList.remove('modal-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  // Open triggers
  Array.prototype.forEach.call(document.querySelectorAll('[data-open-contact]'), function (el) {
    el.addEventListener('click', open);
  });

  // Close triggers (backdrop + X button)
  Array.prototype.forEach.call(modal.querySelectorAll('[data-close-modal]'), function (el) {
    el.addEventListener('click', close);
  });

  // Escape to close + keep Tab focus inside the popup
  document.addEventListener('keydown', function (e) {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'Tab') {
      var items = panel.querySelectorAll('button, input, textarea, a[href]');
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Submit -> WhatsApp
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.querySelector('[name="name"]').value;
    var email = form.querySelector('[name="email"]').value;
    var phone = form.querySelector('[name="phone"]').value || 'Not provided';
    var message = form.querySelector('[name="message"]').value;

    var text = '*New Enquiry from Website*%0A%0A' +
      '*Name:* ' + encodeURIComponent(name) + '%0A' +
      '*Email:* ' + encodeURIComponent(email) + '%0A' +
      '*Phone:* ' + encodeURIComponent(phone) + '%0A%0A' +
      '*Message:*%0A' + encodeURIComponent(message);

    window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + text, '_blank');
    form.reset();
    status.textContent = 'Thank you, ' + name + '! Press Send in WhatsApp to deliver your message.';
    closeTimer = setTimeout(close, 3500);
  });
})();
