/* Verzache site. To change the pre-save destination, edit LAYLO_URL (and the iframe dropId in index.html). */
(function () {
  var LAYLO_URL = 'https://laylo.com/verzache/3pSpU0';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('[data-laylo]').forEach(function (a) { a.href = LAYLO_URL; });
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* Nav: solid once the hero top has scrolled away */
  var nav = document.getElementById('nav');
  var sentinel = document.createElement('div');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:80px;pointer-events:none';
  document.body.prepend(sentinel);
  new IntersectionObserver(function (e) {
    nav.classList.toggle('solid', !e[0].isIntersecting);
  }).observe(sentinel);

  /* Mobile menu */
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  function setMenu(open) {
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) nav.classList.add('solid');
  }
  toggle.addEventListener('click', function () { setMenu(!links.classList.contains('open')); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* Reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { ro.observe(el); });
  }

  /* Lazy iframes (Spotify) load when near the viewport */
  var lazyFrames = document.querySelectorAll('iframe[data-src]');
  var fo = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.src = en.target.dataset.src; fo.unobserve(en.target); }
    });
  }, { rootMargin: '600px 0px' });
  lazyFrames.forEach(function (f) { fo.observe(f); });

  /* Release rail arrows */
  var rail = document.getElementById('rail');
  function nudge(dir) {
    rail.scrollBy({ left: dir * Math.max(240, rail.clientWidth * 0.7), behavior: reduce ? 'auto' : 'smooth' });
  }
  document.getElementById('railPrev').addEventListener('click', function () { nudge(-1); });
  document.getElementById('railNext').addEventListener('click', function () { nudge(1); });

  /* YouTube: load the player only on click */
  document.querySelectorAll('.yt').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.classList.contains('playing')) return;
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0';
      f.title = b.getAttribute('aria-label').replace(/^Play /, '');
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.allowFullscreen = true;
      b.classList.add('playing');
      b.appendChild(f);
    });
  });

  /* Hero embers: echoes the sparks in the Not Fair artwork. Runs only while the hero is on screen. */
  var cv = document.getElementById('embers');
  if (cv && !reduce) {
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var parts = [], running = false, raf = 0, last = 0;
    function size() {
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn(anywhere) {
      return {
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : H + 10,
        r: 0.6 + Math.random() * 1.9,
        vy: 12 + Math.random() * 34,
        sway: 8 + Math.random() * 22,
        ph: Math.random() * 6.28,
        life: 0,
        max: 5 + Math.random() * 8
      };
    }
    function init() {
      size();
      var n = Math.round(Math.min(70, W / 18));
      parts = [];
      for (var i = 0; i < n; i++) { var p = spawn(true); p.life = Math.random() * p.max; parts.push(p); }
    }
    function frame(t) {
      if (!running) return;
      var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.life += dt; p.y -= p.vy * dt; p.ph += dt * 1.3;
        var x = p.x + Math.sin(p.ph) * p.sway;
        var k = p.life / p.max;
        var a = Math.sin(Math.min(1, k) * Math.PI) * (0.55 + 0.45 * Math.sin(p.ph * 5));
        if (k >= 1 || p.y < -10) { parts[i] = spawn(false); continue; }
        ctx.fillStyle = 'rgba(255,' + Math.round(70 + 70 * (1 - k)) + ',40,' + Math.max(0, a * 0.8).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.2832); ctx.fill();
        ctx.fillStyle = 'rgba(255,90,50,' + Math.max(0, a * 0.12).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x, p.y, p.r * 4, 0, 6.2832); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }
    init();
    new ResizeObserver(function () { size(); }).observe(cv);
    new IntersectionObserver(function (e) {
      var vis = e[0].isIntersecting;
      if (vis && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
      else if (!vis && running) { running = false; cancelAnimationFrame(raf); }
    }).observe(cv);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { running = false; cancelAnimationFrame(raf); }
      else if (cv.getBoundingClientRect().bottom > 0) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
    });
  }
})();
