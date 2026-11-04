// Digital fireflies for the left showcase panel.
// Glowing dots drift and pulse, link up with thin lines when close,
// gently follow the mouse, and scatter when you click.
(() => {
  const canvas = document.getElementById("fireflies");
  if (!canvas) return;
  const panel = canvas.parentElement;
  const ctx = canvas.getContext("2d");

  const COLORS = ["#5eead4", "#2dd4bf", "#7dd3fc", "#ffffff"]; // teal, cyan, sky, white
  const LINK_DISTANCE = 120;
  const MOUSE_RADIUS = 180;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let height = 0;
  let flies = [];
  const mouse = { x: 0, y: 0, active: false };

  function createFly(x, y) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.15 + Math.random() * 0.35;
    return {
      x: x ?? Math.random() * width,
      y: y ?? Math.random() * height,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 1.2 + Math.random() * 2.2,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      phase: Math.random() * Math.PI * 2,     // where it is in its blink cycle
      blinkSpeed: 0.015 + Math.random() * 0.03,
      wander: Math.random() * 1000,           // seed for its wobbly path
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = panel.clientWidth;
    height = panel.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Scale the swarm to the panel size
    const target = Math.round(Math.min(90, Math.max(35, (width * height) / 9000)));
    while (flies.length < target) flies.push(createFly());
    flies.length = target;
    flies.forEach((f) => {
      f.x = Math.min(f.x, width);
      f.y = Math.min(f.y, height);
    });
  }

  function update() {
    for (const f of flies) {
      // Wobbly wandering path
      f.wander += 0.01;
      f.vx += Math.cos(f.wander * 1.3) * 0.006;
      f.vy += Math.sin(f.wander * 1.7) * 0.006;

      // Drift toward the mouse, but not too close
      if (mouse.active) {
        const dx = mouse.x - f.x;
        const dy = mouse.y - f.y;
        const dist = Math.hypot(dx, dy);
        if (dist < MOUSE_RADIUS && dist > 1) {
          const pull = dist > 40 ? 0.012 : -0.04; // attract from afar, push away up close
          f.vx += (dx / dist) * pull;
          f.vy += (dy / dist) * pull;
        }
      }

      // Keep speed in a calm range
      const speed = Math.hypot(f.vx, f.vy);
      const max = 1.6;
      if (speed > max) {
        f.vx *= 0.94;
        f.vy *= 0.94;
      } else if (speed < 0.12) {
        f.vx *= 1.05;
        f.vy *= 1.05;
      }

      f.x += f.vx;
      f.y += f.vy;
      f.phase += f.blinkSpeed;

      // Wrap around the edges
      if (f.x < -10) f.x = width + 10;
      if (f.x > width + 10) f.x = -10;
      if (f.y < -10) f.y = height + 10;
      if (f.y > height + 10) f.y = -10;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Thin "digital" links between nearby fireflies
    ctx.lineWidth = 1;
    for (let i = 0; i < flies.length; i++) {
      for (let j = i + 1; j < flies.length; j++) {
        const a = flies[i];
        const b = flies[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < LINK_DISTANCE) {
          ctx.strokeStyle = `rgba(94, 234, 212, ${(1 - dist / LINK_DISTANCE) * 0.22})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Glowing bodies that pulse on and off
    ctx.globalCompositeOperation = "lighter";
    for (const f of flies) {
      const glow = 0.35 + 0.65 * Math.pow((Math.sin(f.phase) + 1) / 2, 2);
      const radius = f.size * 6;
      const gradient = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, radius);
      gradient.addColorStop(0, hexToRgba(f.color, glow));
      gradient.addColorStop(0.25, hexToRgba(f.color, glow * 0.45));
      gradient.addColorStop(1, hexToRgba(f.color, 0));
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 255, 255, ${glow})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  const rgbCache = {};
  function hexToRgba(hex, alpha) {
    if (!rgbCache[hex]) {
      const n = parseInt(hex.slice(1), 16);
      rgbCache[hex] = `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
    }
    return `rgba(${rgbCache[hex]}, ${alpha.toFixed(3)})`;
  }

  let running = false;
  function loop() {
    if (!running) return;
    update();
    draw();
    requestAnimationFrame(loop);
  }

  function start() {
    if (running || reducedMotion) return;
    running = true;
    requestAnimationFrame(loop);
  }

  // Mouse: fireflies gather around the cursor
  panel.addEventListener("mousemove", (e) => {
    const rect = panel.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = true;
  });
  panel.addEventListener("mouseleave", () => (mouse.active = false));

  // Click: scatter nearby fireflies and release a few new ones
  panel.addEventListener("click", (e) => {
    const rect = panel.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    for (const f of flies) {
      const dx = f.x - cx;
      const dy = f.y - cy;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < 220) {
        const force = (1 - dist / 220) * 5;
        f.vx += (dx / dist) * force;
        f.vy += (dy / dist) * force;
        f.phase = Math.PI / 2; // flash bright
      }
    }
    for (let i = 0; i < 6; i++) {
      const fly = createFly(cx, cy);
      fly.vx *= 6;
      fly.vy *= 6;
      fly.phase = Math.PI / 2;
      flies.push(fly);
    }
    if (flies.length > 140) flies.splice(0, flies.length - 140);
    if (reducedMotion) draw();
  });

  // Pause when the tab is hidden or the panel is off screen (e.g. on phones)
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) running = false;
    else if (panel.offsetParent !== null) start();
  });

  new ResizeObserver(() => {
    resize();
    if (panel.offsetParent === null) {
      running = false;
    } else {
      draw();
      start();
    }
  }).observe(panel);
})();
