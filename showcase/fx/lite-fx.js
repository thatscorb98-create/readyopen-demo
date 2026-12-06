/* ReadyOpen Sites lite scroll FX: hero particles + parallax + scroll reveals.
   No dependencies, about 4 KB. Turns itself off for prefers-reduced-motion. */
(function () {
  var me = document.currentScript, mode = (me && me.getAttribute('data-fx')) || 'embers';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  var css = '.fx-rv{opacity:0;transform:translateY(32px);transition:opacity .9s cubic-bezier(.2,.7,.2,1),transform .9s cubic-bezier(.2,.7,.2,1)}' +
    '.fx-rv.fx-in{opacity:1;transform:none}' +
    '.hero{overflow:hidden}.hero .in{z-index:2}.hero .in>*{animation:fxUp 1s cubic-bezier(.2,.7,.2,1) both}' +
    '.hero .in>*:nth-child(2){animation-delay:.12s}.hero .in>*:nth-child(3){animation-delay:.24s}.hero .in>*:nth-child(4){animation-delay:.36s}' +
    '@keyframes fxUp{from{opacity:0;transform:translateY(34px)}}' +
    '.fx-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}' +
    '.fx-bg{position:absolute;inset:-8% 0 0 0;background:inherit;background-size:cover;background-position:center;will-change:transform;z-index:0}' +
    '.hero:before{z-index:1}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // reveals
  var els = document.querySelectorAll('section h2, .lead, .card, .two > *, .cta, .strip .in > span');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('fx-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el, i) { el.classList.add('fx-rv'); var sib = el.parentElement ? [].indexOf.call(el.parentElement.children, el) : 0; el.style.transitionDelay = (Math.min(sib, 5) * 0.07) + 's'; io.observe(el); });
  }

  var hero = document.querySelector('.hero'); if (!hero) return;
  // parallax: move a copy of the hero image slower than the page
  var bg = document.createElement('div'); bg.className = 'fx-bg'; bg.style.backgroundImage = hero.style.backgroundImage; hero.insertBefore(bg, hero.firstChild);
  // particles
  var cv = document.createElement('canvas'); cv.className = 'fx-canvas'; hero.insertBefore(cv, hero.querySelector('.in'));
  var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2);
  var col = getComputedStyle(document.documentElement).getPropertyValue('--c').trim() || '#ff8a3d';
  var N = mobile ? 45 : 90, P = [], mx = -999, my = -999;
  function size() { var r = hero.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function spawn(p, init) {
    p.x = Math.random() * W; p.y = init ? Math.random() * H : H + 10;
    p.r = mode === 'bubbles' ? 1.5 + Math.random() * 4.5 : 0.8 + Math.random() * 2.2;
    p.vy = -(mode === 'bubbles' ? 18 + Math.random() * 40 : 14 + Math.random() * 30); p.ph = Math.random() * 6.28; p.life = 0.4 + Math.random() * 0.6;
  }
  for (var i = 0; i < N; i++) { var p = {}; spawn(p, true); P.push(p); }
  hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
  hero.addEventListener('pointerleave', function () { mx = my = -999; });
  var vis = true; new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(hero);
  var last = performance.now(), t = 0;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    if (vis && !document.hidden) {
      var y = window.scrollY; bg.style.transform = 'translate3d(0,' + (y * 0.35).toFixed(1) + 'px,0) scale(' + (1 + Math.min(y, 800) * 0.00025).toFixed(4) + ')';
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < N; i++) {
        var p = P[i]; p.y += p.vy * dt; p.x += Math.sin(t * 1.3 + p.ph) * (mode === 'bubbles' ? 10 : 18) * dt;
        var dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy; if (d2 < 8000) { var f = (8000 - d2) / 8000 * 120 * dt; p.x += dx * f / 40; p.y += dy * f / 40; }
        if (p.y < -10) spawn(p, false);
        var a = Math.min(1, (H - p.y) / (H * 0.25)) * Math.min(1, p.y / (H * 0.35)) * p.life;
        ctx.globalAlpha = Math.max(0, a);
        if (mode === 'bubbles') { ctx.strokeStyle = 'rgba(255,236,190,.9)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.stroke(); ctx.fillStyle = 'rgba(255,220,140,.18)'; ctx.fill(); }
        else { var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3); g.addColorStop(0, '#fff2c8'); g.addColorStop(0.35, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, 6.283); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
  }
  size(); addEventListener('resize', size); requestAnimationFrame(frame);
})();
