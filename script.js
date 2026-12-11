// 1. Stitch trail: cursor draws a running stitch, like embroidery thread
(function () {
  const cv = document.getElementById('thread');
  const ctx = cv.getContext('2d');
  const hero = document.getElementById('hero');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colors = ['#1f66d6', '#aab4c4'];
  const STITCH = 14, GAP = 9, LIFE = 6000;
  let stitches = [], last = null, acc = 0, n = 0, dpr = 1;

  function size() {
    dpr = window.devicePixelRatio || 1;
    cv.width = hero.clientWidth * dpr;
    cv.height = hero.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size(); addEventListener('resize', size);

  function move(x, y) {
    const r = hero.getBoundingClientRect();
    x -= r.left; y -= r.top;
    if (last) {
      const dx = x - last.x, dy = y - last.y, d = Math.hypot(dx, dy);
      acc += d;
      if (acc >= STITCH + GAP) {
        const a = Math.atan2(dy, dx);
        stitches.push({
          x1: last.x, y1: last.y,
          x2: last.x + Math.cos(a) * STITCH, y2: last.y + Math.sin(a) * STITCH,
          c: colors[Math.floor(n++ / 14) % 2], t: performance.now()
        });
        acc = 0; last = { x, y };
      }
    } else last = { x, y };
  }
  hero.addEventListener('mousemove', e => !reduce && move(e.clientX, e.clientY));
  hero.addEventListener('touchmove', e => !reduce && move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  hero.addEventListener('mouseleave', () => { last = null; });

  function draw(now) {
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.lineCap = 'round'; ctx.lineWidth = 1.6;
    stitches = stitches.filter(s => now - s.t < LIFE);
    for (const s of stitches) {
      ctx.globalAlpha = 1 - (now - s.t) / LIFE;
      ctx.strokeStyle = s.c;
      ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();

// 2. Typing roles
(function () {
  const el = document.getElementById('typed');
  const words = ['ERP systems', 'ASP.NET MVC apps', 'SQL Server back ends', 'tools that save time'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { el.textContent = words[0]; return; }
  let w = 0, i = 0, del = false;
  (function tick() {
    const word = words[w];
    el.textContent = word.slice(0, i);
    if (!del && i === word.length) { del = true; return setTimeout(tick, 1400); }
    if (del && i === 0) { del = false; w = (w + 1) % words.length; }
    i += del ? -1 : 1;
    setTimeout(tick, del ? 35 : 75);
  })();
})();

// 4. Project accordion (one open at a time)
document.querySelectorAll('.proj-head').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement, open = !item.classList.contains('open');
    document.querySelectorAll('.proj').forEach(p => {
      p.classList.remove('open');
      p.querySelector('.proj-head').setAttribute('aria-expanded', 'false');
    });
    if (open) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
  });
});

// 5. Copy email
const toast = document.getElementById('toast');
document.getElementById('copyMail').addEventListener('click', () => {
  navigator.clipboard.writeText('rimshaghaffar084@gmail.com').then(() => {
    toast.textContent = 'Email copied';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 1800);
  });
});

document.getElementById('yr').textContent = new Date().getFullYear();

// 6. Scroll thread (progress) + active nav link
(function () {
  const bar = document.getElementById('progress');
  const onScroll = () => {
    const h = document.documentElement;
    bar.style.transform = 'scaleX(' + (h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) + ')';
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const links = document.querySelectorAll('.top nav a');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section').forEach(s => io.observe(s));
})();

// 7. Monogram plate: 3D tilt + moving glare
(function () {
  const p = document.getElementById('plate');
  if (!p || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const hero = document.getElementById('hero');
  hero.addEventListener('mousemove', e => {
    const r = p.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const cx = Math.max(-1, Math.min(2, x)), cy = Math.max(-1, Math.min(2, y));
    p.style.setProperty('--ry', ((cx - .5) * 16) + 'deg');
    p.style.setProperty('--rx', (-(cy - .5) * 14) + 'deg');
    p.style.setProperty('--mx', (cx * 100) + '%');
    p.style.setProperty('--my', (cy * 100) + '%');
  });
  hero.addEventListener('mouseleave', () => {
    p.style.setProperty('--rx', '0deg'); p.style.setProperty('--ry', '0deg');
  });
})();