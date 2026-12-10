/* ==========================================================================
   U-VIBE Hero Interactive Luminous Ribbon & Constellation Canvas
   ========================================================================== */
(function () {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = null;
  let isHeroVisible = true;
  let time = 0;

  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false };

  const palette = [
    { r: 148, g: 210, b: 251 }, // #94d2fb Sky
    { r: 146, g: 160, b: 249 }, // #92a0f9 Periwinkle
    { r: 176, g: 128, b: 246 }, // #b080f6 Violet
    { r: 244, g: 146, b: 231 }  // #f492e7 Pink
  ];

  // Ribbon strand configs
  const ribbons = [
    { amp: 95, freq: 0.0024, speed: 0.011, phase: 0.0, yRatio: 0.44, width: 2.6, colorA: '#94d2fb', colorB: '#b080f6', alpha: 0.55 },
    { amp: 125, freq: 0.0019, speed: -0.009, phase: 1.7, yRatio: 0.52, width: 3.2, colorA: '#92a0f9', colorB: '#f492e7', alpha: 0.65 },
    { amp: 78, freq: 0.0031, speed: 0.014, phase: 3.1, yRatio: 0.56, width: 1.8, colorA: '#f492e7', colorB: '#94d2fb', alpha: 0.45 },
    { amp: 145, freq: 0.0015, speed: 0.007, phase: 4.5, yRatio: 0.48, width: 1.4, colorA: '#ffb3d8', colorB: '#92a0f9', alpha: 0.35 },
    { amp: 65, freq: 0.0028, speed: -0.012, phase: 2.4, yRatio: 0.39, width: 1.3, colorA: '#94d2fb', colorB: '#f492e7', alpha: 0.3 }
  ];

  let particles = [];

  function createParticles() {
    const count = Math.min(Math.floor((width * height) / 17000), 85);
    particles = Array.from({ length: count }, () => {
      const c = palette[Math.floor(Math.random() * palette.length)];
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 2.1 + 0.9,
        alpha: Math.random() * 0.55 + 0.25,
        color: c
      };
    });
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
  }

  function drawRibbon(rb, t) {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, rb.colorA);
    grad.addColorStop(0.5, rb.colorB);
    grad.addColorStop(1, rb.colorA);

    const mx = (mouse.x - 0.5) * 160;
    const my = (mouse.y - 0.5) * 120;

    // Draw soft glow halo + crisp core stroke
    const passes = [
      { lineWidth: rb.width * 7, alpha: rb.alpha * 0.12 },
      { lineWidth: rb.width * 2.6, alpha: rb.alpha * 0.28 },
      { lineWidth: rb.width, alpha: rb.alpha }
    ];

    const step = Math.max(18, Math.floor(width / 64));

    passes.forEach((pass) => {
      ctx.beginPath();
      for (let x = -step; x <= width + step; x += step) {
        const nx = x / width;
        const mouseInfluence = Math.exp(-Math.pow((nx - mouse.x) * 3.2, 2)) * my;
        const wave1 = Math.sin(x * rb.freq + t * rb.speed * 60 + rb.phase) * rb.amp;
        const wave2 = Math.cos(x * rb.freq * 1.65 - t * rb.speed * 42 + rb.phase) * (rb.amp * 0.38);
        const y = height * rb.yRatio + wave1 + wave2 + mouseInfluence * 0.65 + mx * 0.12 * Math.sin(nx * Math.PI);

        if (x === -step) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = grad;
      ctx.globalAlpha = pass.alpha;
      ctx.lineWidth = pass.lineWidth;
      ctx.lineCap = 'round';
      ctx.stroke();
    });
  }

  function drawParticles() {
    const mxPx = mouse.x * width;
    const myPx = mouse.y * height;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      // Gentle magnetic pull near cursor
      if (mouse.active) {
        const dx = mxPx - p.x;
        const dy = myPx - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 180 && dist > 8) {
          p.x += (dx / dist) * 0.42;
          p.y += (dy / dist) * 0.42;
        }
      }

      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;
      if (p.y < -10) p.y = height + 10;
      if (p.y > height + 10) p.y = -10;

      // Draw dot
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color.r}, ${p.color.g}, ${p.color.b}, ${p.alpha})`;
      ctx.globalAlpha = 1;
      ctx.fill();

      // Connect nearby particles
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 125) {
          const lineAlpha = (1 - d / 125) * 0.18;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(176, 128, 246, ${lineAlpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
  }

  function render() {
    if (!isHeroVisible) {
      rafId = null;
      return;
    }

    time += 0.016;
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;

    ctx.clearRect(0, 0, width, height);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ribbons.forEach((rb) => drawRibbon(rb, time));
    ctx.restore();

    drawParticles();

    if (!prefersReduced) {
      rafId = requestAnimationFrame(render);
    }
  }

  function start() {
    if (!rafId) rafId = requestAnimationFrame(render);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    mouse.tx = e.clientX / window.innerWidth;
    mouse.ty = e.clientY / window.innerHeight;
    mouse.active = true;
  }, { passive: true });

  // Pause rendering when hero leaves viewport
  const heroEl = document.getElementById('hero');
  if ('IntersectionObserver' in window && heroEl) {
    const io = new IntersectionObserver((entries) => {
      isHeroVisible = entries[0].isIntersecting;
      if (isHeroVisible) start();
    }, { threshold: 0.01 });
    io.observe(heroEl);
  }

  resize();
  render();
})();
