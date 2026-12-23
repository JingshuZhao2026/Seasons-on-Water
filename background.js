// Seasonal background animation
// Reference: p5.js Snowflakes example
// https://p5js.org/examples/Classes-And-Objects-Snowflakes/

(() => {
  // Background opacity
  const opacity = {
    Spring: 0.60,
    Summer: 0.40,
    Autumn: 0.65,
    Winter: 0.85
  };

  // Animation settings
  const cycle = 5;

  // Create the background canvas
  const layer = document.createElement('canvas');
  layer.setAttribute('aria-hidden', 'true');

  layer.style.cssText = `
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 0;
  `;

  document.body.prepend(layer);

  const main = document.querySelector('main');
  main.style.position = 'relative';
  main.style.zIndex = '1';

  const ctx = layer.getContext('2d');

  let w, h;
  let margin;
  let scale;
  let items = [];
  let current;
  let start;
  let last = -100;

  // Generate random values
  function rand(low, high) {
    return low + Math.random() * (high - low);
  }

  // Adjust the canvas to the screen size
  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;

    const ratio = Math.min(2, window.devicePixelRatio || 1);

    layer.width = w * ratio;
    layer.height = h * ratio;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    margin = document.getElementById('postcard')
      .getBoundingClientRect().left;

    scale = Math.min(1, Math.max(0.65, w / 950));
    current = null;
  }

  // Create seasonal elements
  function prepare() {
    const count = 12;

    items = [];

    if (current === 'Summer') return;

    for (let i = 0; i < count; i++) {
      const kind = current === 'Spring'
        ? (i % 2 ? 'petal' : 'blossom')
        : 'ginkgo';

      const span = Math.max(22, margin);
      let x = rand(0.10, 0.92) * span;

      if (i % 4 >= 2) {
        x = w - x;
      }

      if (i % 5 === 0 || margin < 32) {
        x = rand(0, w);
      }

      items.push({
        kind,
        x,
        variant: Math.floor(rand(0, sprites[kind].length)),
        phase: rand(0, Math.PI * 2),
        swing: rand(10, 39) * scale,
        size: (kind === 'petal' ? rand(23, 36) : rand(46, 70)) * scale,
        spin: rand(-1.7, 1.7),
        y: rand(0.12, 0.96) * h,
        radius: rand(2.5, 5) * scale
      });
    }
  }

  // Draw existing seasonal graphics
  function stamp(kind, index, x, y, size, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.drawImage(
      sprites[kind][index].canvas,
      -size / 2, -size / 2, size, size
    );

    ctx.restore();
  }

  // Water ripples
  function ring(x, y, r, t) {
    if (t < 0 || t >= 1) return;

    ctx.save();
    ctx.strokeStyle = 'rgba(97,141,151,' + (0.46 * (1 - t)) + ')';
    ctx.lineWidth = 1.35;
    ctx.beginPath();

    const radius = r * (0.32 + t);

    ctx.ellipse(x, y, radius, radius * 0.76, 0, 0, Math.PI * 2);

    ctx.stroke();
    ctx.restore();
  }

  // Summer background
  function summer(t) {
    const size = Math.min(w * 0.30, h * 0.39, 310);

    function corner(x, y, s, a, phase, dir) {
      const u = (t / cycle + phase) % 1;

      // Draw ripples
      ring(x, y, s * 0.83, u);
      ring(x, y, s * 0.83, (u + 0.23) % 1);

      // Draw lotus leaves
      stamp('leaf', dir > 0 ? 1 : 2, x, y, s * 1.34, a);

      // Draw lotus flowers
      stamp('lotus', dir > 0 ? 0 : 1,
            x + dir * s * 0.16, y - dir * s * 0.085,
            s * 0.56, 0.32);
    }

    // Bottom left corner
    corner(0.12 * size, h - 0.13 * size, size, -0.9, 0, 1);

    // Top right corner
    corner(w - 0.09 * size, 0.1 * size,
           size * 0.73, 2.6, 0.4, -1);

    // Additional lotus leaf below the postcard
    const x = w * 0.68;
    const y = h;
    const s = size * 0.65;
    const u = (t / cycle + 0.7) % 1;

    ring(x, y, s * 0.83, u);
    ring(x, y, s * 0.83, (u + 0.23) % 1);

    stamp('leaf', 0, x, y, s * 1.34, -1.8);
  }

  // Spring and autumn background
  function drift(t) {
    for (let p of items) {
      const u = (t / cycle + p.phase / (Math.PI * 2)) % 1;

      if (u > 0.90) continue;

      // Falling movement
      const fall = Math.min(1, u / 0.40);

      const x = p.x + p.swing * (1 - fall)
              * Math.sin(4 * fall + p.phase);

      const y = p.y - (1 - fall) * Math.min(110, h * 0.18);

      // Gentle rotation
      const angle = p.phase + p.spin * fall;

      // Ripples after landing
      const wet = (u - 0.40) / 0.35;
      const radius = p.kind === 'petal' ? 28 : 42;

      ring(p.x, p.y, radius, wet);

      // Gradually fade out
      const fade = Math.min(1, (0.90 - u) / 0.25);

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, u * 14, fade));

      stamp(p.kind, p.variant, x, y, p.size, angle);

      ctx.restore();
    }
  }

  // Winter background
  function winter(t) {
    for (let p of items) {
      const u = (t / cycle + p.phase / (Math.PI * 2)) % 1;

      if (u > 0.76) continue;

      const fall = Math.min(1, u / 0.37);

      const x = p.x + 12 * (1 - fall)
              * Math.sin(4 * fall + p.phase);

      const y = p.y - (1 - fall) * Math.min(95, h * 0.16);

      const wet = (u - 0.37) / 0.39;

      // Draw ripples
      ring(p.x, p.y, 27, wet);

      // Draw snow
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, u * 14, 1 - wet));
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Update the background
  function frame(now) {
    requestAnimationFrame(frame);

    if (typeof sprites === 'undefined' ||
        !sprites.ginkgo || !sprites.lotus) return;

    if (current !== season) {
      current = season;
      start = now;

      layer.style.opacity = opacity[current];

      prepare();

    } else if (now - last < 32) {
      return;
    }

    last = now;

    const t = (now - start) / 1000;

    ctx.clearRect(0, 0, w, h);

    if (current === 'Summer') {
      summer(t);
    } else if (current === 'Winter') {
      winter(t);
    } else {
      drift(t);
    }
  }

  // Start the animation
  window.addEventListener('resize', resize);

  resize();
  requestAnimationFrame(frame);
})();