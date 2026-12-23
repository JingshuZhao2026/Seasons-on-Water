// Canvas settings
const W = 1100;
const H = 720;

const lake = {
  x: 95,
  y: 125,
  w: 910,
  h: 485
};

// Seasons
let season = 'Summer';

let scenes = {
  Spring: [],
  Summer: [],
  Autumn: [],
  Winter: []
};

let palettes = {
  Spring: { water: '#83a79f', title: '#9d5e69' },
  Summer: { water: '#468c91', title: '#285d58' },
  Autumn: { water: '#537c7d', title: '#a26c37' },
  Winter: { water: '#89a8b5', title: '#576f7a' }
};

// Graphics
let sprites = {};
let shadowSprites = {};
let waterLayers = {};
let ripples = [];

// Mouse interaction
let arranging = false;
let pointer = null;
let previous = null;
let lastSample = null;
let chosen = null;
let moved = false;
let pendingClick = null;

// Water coverage
let coverageCanvas;
let coverage = 0;
let newPlants = 0;

const coverageLimit = 0.98;
const coverageScale = 5;

// Setup
function setup() {
  pixelDensity(1);
  let canvas = createCanvas(W, H);
  canvas.parent('postcard');
  frameRate(60);

  describe(
    'An interactive postcard showing a pond across four seasons.'
  );

  // Create seasonal graphics
  springArt();
  summerArt();
  autumnArt();

  // Create shadows
  for (let kind in sprites) {
    shadowSprites[kind] = sprites[kind].map(
      sprite => makeShadowSprite(sprite, kind)
    );
  }

  // Create water backgrounds
  for (let name in palettes) {
    waterLayers[name] = makeWater(name);
  }

  // Create a smaller canvas to measure coverage
  coverageCanvas = createGraphics(
    lake.w / coverageScale,
    lake.h / coverageScale
  );
  coverageCanvas.pixelDensity(1);

  setupControls(canvas.elt);
  updateHint();
}

// Draw the postcard
function draw() {
  let dt = min(deltaTime / 1000, 0.05);

  background('#ffffff');

  // Season title
  noStroke();
  fill(palettes[season].title);
  textFont('Georgia');
  textSize(51);
  textAlign(LEFT, BASELINE);
  text(season, lake.x, 91);

  // Water background
  image(waterLayers[season], lake.x, lake.y);

  // Winter animation
  if (season === 'Winter') {
    winterFrame(dt);
    return;
  }

  drawRipples(dt);

  let plants = scenes[season];

  // Update plants
  for (let p of plants) {
    updatePlant(p, dt);
  }

  // Draw leaves and petals
  for (let p of plants) {
    if (p.kind !== 'lotus') {
      drawPlant(p);
    }
  }

  // Draw lotus flowers above the leaves
  for (let p of plants) {
    if (p.kind === 'lotus') {
      drawPlant(p);
    }
  }
}

// Water background
function makeWater(name) {
  let g = createGraphics(lake.w, lake.h);
  g.pixelDensity(1);
  g.background(palettes[name].water);

  if (name !== 'Winter') {
    let ctx = g.drawingContext;

    let light = ctx.createRadialGradient(
      160, 70, 10,
      160, 70, 720
    );

    light.addColorStop(0, 'rgba(255,255,224,0.13)');
    light.addColorStop(1, 'rgba(255,255,224,0)');

    ctx.fillStyle = light;
    ctx.fillRect(0, 0, lake.w, lake.h);
  }

  return g;
}

// Calculate water coverage
function checkCoverage() {
  if (season === 'Winter') return 0;

  let g = coverageCanvas;
  g.clear();
  g.imageMode(CENTER);

  // Draw plants at their final size
  for (let p of scenes[season]) {
    let x = (p.x - lake.x) / coverageScale;
    let y = (p.y - lake.y) / coverageScale;
    let size = p.size * p.scale * 1.34 / coverageScale;

    g.push();
    g.translate(x, y);
    g.rotate(p.angle);
    g.image(sprites[p.kind][p.variant], 0, 0, size, size);
    g.pop();
  }

  // Count covered pixels
  g.loadPixels();
  let covered = 0;

  for (let i = 3; i < g.pixels.length; i += 4) {
    if (g.pixels[i] > 100) {
      covered++;
    }
  }

  return covered / (g.width * g.height);
}

// Generate plants
function addPlant(x, y) {
  if (season === 'Winter') return;

  let plants = scenes[season];

  // Check water coverage and plant limit
  if (coverage >= coverageLimit) return;
  if (plants.length >= 1500) return;

  let kind;

  // Select the type of plant
  if (season === 'Summer') {
    let chance = noise(x / 170, y / 170) > 0.52
      ? 0.40 : 0.14;

    kind = random() < chance ? 'lotus' : 'leaf';

  } else if (season === 'Spring') {
    kind = random() < 0.53 ? 'blossom' : 'petal';

  } else if (season === 'Autumn') {
    kind = 'ginkgo';
  }

  // Minimum distance between plants
  let minDistance = kind === 'lotus' ? 56 :
                    kind === 'leaf' ? 33 : 16;

  for (let p of plants) {
    if (kind === 'lotus' && p.kind !== 'lotus') continue;
    if (kind === 'leaf' && p.kind === 'lotus') continue;

    if (dist(x, y, p.x, p.y) < minDistance) {
      return;
    }
  }

  // Plant size
  let size = kind === 'leaf' ? random(58, 108) :
             kind === 'lotus' ? 63 :
             kind === 'blossom' ? 62 :
             kind === 'petal' ? random(27, 39) :
             random(53, 75);

  // Add a new plant
  plants.push({
    kind,
    x,
    y,
    size,
    scale: 1,
    age: season === 'Summer' ? 0 : -random(0, 0.12),
    landed: false,
    angle: random(TWO_PI),
    variant: floor(random(sprites[kind].length)),
    drift: random(-0.09, 0.09),
    fallOffset: random(-9, 9),
    duration: random(0.56, 0.95),
    height: random(19, 37)
  });

  // Update coverage every ten plants
  newPlants++;

  if (newPlants >= 10) {
    coverage = checkCoverage();
    newPlants = 0;
  }
}

// Create an offscreen graphic
function graphic() {
  let g = createGraphics(160, 160);
  g.pixelDensity(1);
  g.translate(80, 80);
  return g;
}

// Create plant shadows
function makeShadowSprite(sprite, kind) {
  let g = createGraphics(160, 160);
  g.pixelDensity(1);

  let ctx = g.drawingContext;
  ctx.drawImage(sprite.canvas, 0, 0);
  ctx.globalCompositeOperation = 'source-in';

  ctx.fillStyle = (kind === 'lotus' || kind === 'leaf')
    ? 'rgba(24,52,47,0.19)'
    : 'rgba(69,77,130,0.26)';

  ctx.fillRect(0, 0, 160, 160);
  ctx.globalCompositeOperation = 'source-over';

  return g;
}

// Mouse and button controls
function setupControls(el) {
  // Mouse events
  el.addEventListener('pointermove', movePointer);
  el.addEventListener('pointerdown', startPointer);
  el.addEventListener('pointerup', endPointer);
  el.addEventListener('dblclick', shrinkObject);

  el.addEventListener('pointerleave', () => {
    el.classList.remove('over-water');
    pointer = null;
    previous = null;
    lastSample = null;
  });

  el.addEventListener('pointercancel', () => {
    chosen = null;
    previous = null;
    lastSample = null;
    pointer = null;
    el.classList.remove('over-water');
  });

  // Season selection
  document.getElementById('season').addEventListener('change', e => {
    cancelClick();
    season = e.target.value;

    let mode = document.getElementById('arrange');
    mode.disabled = season === 'Winter';
    arranging = false;
    mode.setAttribute('aria-pressed', 'false');

    lastSample = previous = pointer = chosen = null;
    ripples = [];
    coverage = checkCoverage();
    newPlants = 0;

    updateHint();
  });

  // Arrange button
  document.getElementById('arrange').addEventListener('click', () => {
    el.classList.remove('over-water');
    arranging = !arranging;
    chosen = null;
    lastSample = previous = null;

    document.getElementById('arrange')
      .setAttribute('aria-pressed', arranging);

    if (!arranging) {
      coverage = checkCoverage();
      newPlants = 0;
    }

    updateHint();
  });

  // Clear button
  document.getElementById('reset').addEventListener('click', () => {
    cancelClick();
    scenes[season] = [];
    ripples = [];
    lastSample = previous = null;
    coverage = 0;
    newPlants = 0;
  });

  // Camera button
  document.getElementById('camera').addEventListener('click', previewPostcard);

  // Close button
  document.getElementById('close').addEventListener('click', () => {
    document.getElementById('preview').close();
  });

  // Save button
  document.getElementById('save').addEventListener('click', downloadPostcard);
}

// Draw a cubic Bézier curve
function plantCurve(g, x1, y1, x2, y2, x3, y3) {
  g.bezierVertex(x1, y1);
  g.bezierVertex(x2, y2);
  g.bezierVertex(x3, y3);
}