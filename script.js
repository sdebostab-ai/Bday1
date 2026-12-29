// Birthday surprise: scenes, text reveal, starfield and confetti
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = $('#sky');
  const ctx = canvas.getContext('2d');
  const colours = ['#e6c98b', '#f2a9bb', '#fbf3e4', '#a8325a'];
  let w, h, stars = [], confetti = [], frame;

  /* ---------- Sky: twinkling, drifting stars + confetti ---------- */
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: w < 600 ? 45 : 90 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.6 + .4, p: Math.random() * 6.3
    }));
    draw(0);
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#f7e6bd';
    for (const s of stars) {
      if (!calm.matches) s.y = (s.y - s.r * .08 + h) % h;
      ctx.globalAlpha = .3 + .5 * Math.abs(Math.sin(s.p + t / 900));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, 6.3);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const c of confetti) {
      c.x += c.vx; c.y += c.vy;
      c.vx *= .98; c.vy = Math.min(c.vy + .18, 3.5);
      c.a += c.spin;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.a);
      ctx.fillStyle = c.colour;
      ctx.fillRect(-4, -2.5, 8, 5);
      ctx.restore();
    }
    confetti = confetti.filter((c) => c.y < h + 20);
  }

  function loop(t) {
    draw(t);
    frame = requestAnimationFrame(loop);
  }

  function animate() {
    cancelAnimationFrame(frame);
    if (calm.matches) { confetti = []; draw(0); }
    else frame = requestAnimationFrame(loop);
  }

  function burst(x, y, count = 120) {
    if (calm.matches) return;
    for (let i = 0; i < count; i++) {
      confetti.push({
        x, y,
        vx: (Math.random() - .5) * 16,
        vy: -Math.random() * 12 - 2,
        a: Math.random() * 6, spin: (Math.random() - .5) * .3,
        colour: colours[i % colours.length]
      });
    }
  }

  /* ---------- Word-by-word message reveal ---------- */
  const message = $('.reveal');
  const words = message.textContent.trim().split(' ');
  function revealMessage() {
    message.replaceChildren(...words.flatMap((word, i) => {
      const span = document.createElement('span');
      span.className = 'word';
      span.textContent = word;
      span.style.animationDelay = `${.7 + i * .07}s`;
      return [span, ' '];
    }));
  }

  /* ---------- Scene changes ---------- */
  let busy = false;
  function show(id) {
    document.querySelector('.scene.active').classList.remove('active');
    const scene = document.getElementById(id);
    if (id === 'message') revealMessage();
    if (id === 'intro') resetMagic();
    scene.classList.add('active');
    scrollTo(0, 0);
    scene.querySelector('h1, h2').focus({ preventScroll: true });
    if (id === 'birthday' || id === 'finale') burst(w / 2, h * .45, 70);
  }

  function go(id) {
    if (busy) return;
    if (calm.matches) return show(id);
    busy = true;
    const curtain = $('#curtain');
    curtain.classList.add('sweep');
    setTimeout(() => show(id), 600);       // swap while the screen is covered
    setTimeout(() => { curtain.classList.remove('sweep'); busy = false; }, 1200);
  }

  /* ---------- Birthday magic ---------- */
  const magic = $('#magic'), wish = $('#wish'), last = $('#last');
  function resetMagic() { wish.hidden = last.hidden = true; }
  magic.addEventListener('click', () => {
    const box = magic.getBoundingClientRect();
    burst(box.left + box.width / 2, box.top);
    wish.hidden = last.hidden = false;
    wish.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  });

  document.querySelectorAll('[data-next]').forEach((button) =>
    button.addEventListener('click', () => go(button.dataset.next)));

  addEventListener('resize', resize);
  calm.addEventListener('change', animate);
  resize();
  animate();
})();
