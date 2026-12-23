function positionFromEvent(e) {
  let box = document.querySelector('#postcard canvas').getBoundingClientRect();
  return { x: (e.clientX - box.left) * W / box.width,
           y: (e.clientY - box.top) * H / box.height };
}

function inLake(p) {
  return p.x >= lake.x && p.x <= lake.x + lake.w &&
         p.y >= lake.y && p.y <= lake.y + lake.h;
}

function movePointer(e) {
  let p = positionFromEvent(e);
  pointer = p;
  e.currentTarget.classList.toggle("over-water", !arranging && inLake(p));

  if (arranging) {
    if (chosen && e.buttons) {
      if (dist(p.x, p.y, chosen.pressX, chosen.pressY) > 4) moved = true;
      chosen.x = constrain(p.x + chosen.offsetX, 30, W - 30);
      chosen.y = constrain(p.y + chosen.offsetY, 30, H - 30);
    }
    return;
  }
  if (e.pointerType === 'touch' && e.buttons === 0) return;
  if (!inLake(p)) {
    previous = lastSample = null;
    return;
  }

  if (season !== 'Summer') {
    trackFalling(p);
    previous = p;
    return;
  }
  if (!previous) {
    addPlant(p.x, p.y);
    lastSample = p;
  } else {
    // Sample the full path between pointer events, not just each event's  endpoint. This reduces gaps during quick movement.
    let distance = dist(previous.x, previous.y, p.x, p.y);
    let steps = max(1, ceil(distance / 10));
    let spacing = 27;
    for (let i = 1; i <= steps; i++) {
      let x = lerp(previous.x, p.x, i / steps);
      let y = lerp(previous.y, p.y, i / steps);
      if (!lastSample || dist(x, y, lastSample.x, lastSample.y) >= spacing) {
        addPlant(x, y);
        lastSample = { x, y };
      }
    }
  }
  previous = p;
}

function findPlant(p) {
  const plants = scenes[season];
  // Check the same top-to-bottom order as the drawing.
  for (let lotusLayer of [true, false]) {
    for (let i = plants.length - 1; i >= 0; i--) {
      let item = plants[i];
      if ((item.kind === 'lotus') === lotusLayer &&
          dist(p.x, p.y, item.x, item.y) < item.size * item.scale * 0.5)
        return item;
    }
  }
  return null;
}

function startPointer(e) {
  let p = positionFromEvent(e);
  if (!arranging) {
    if (e.pointerType === 'touch') {
      pointer = p;
      if (inLake(p)) {
        if (season === 'Summer') addPlant(p.x, p.y);
        else trackFalling(p);
        previous = lastSample = p;
      }
    }
    return;
  }
  chosen = findPlant(p);
  if (!chosen) return;
  moved = false;
  chosen.pressX = p.x;
  chosen.pressY = p.y;
  chosen.offsetX = chosen.x - p.x;
  chosen.offsetY = chosen.y - p.y;
  e.target.setPointerCapture(e.pointerId);
}

function endPointer(e) {
  if (!arranging) {
    if (e.pointerType === 'touch') previous = lastSample = pointer = null;
    return;
  }
  if (chosen && !moved) {
    let item = chosen;
    // Wait briefly to distinguish one click from a double click.
    cancelClick();
    pendingClick = setTimeout(() => {
      item.scale = min(1.6, item.scale + 0.15);
      pendingClick = null;
    }, 290);
  }
  chosen = null;
}

function shrinkObject(e) {
  if (!arranging) return;
  cancelClick();
  let item = findPlant(positionFromEvent(e));
  if (item) item.scale = max(0.65, item.scale - 0.15);
}

function cancelClick() {
  if (pendingClick) clearTimeout(pendingClick);
  pendingClick = null;
}

// ------------ Camera preview ------------
let snapshotUrl = '';
let snapshotName = '';
function previewPostcard() {
  if (season === 'Winter') {
    pointer = previous = null;
  }
  // The canvas contains the postcard only — no buttons, no browser chrome.
  snapshotUrl = document.querySelector('#postcard canvas').toDataURL('image/png');
  snapshotName = season.toLowerCase() + '-postcard.png';
  document.getElementById('snapshot').src = snapshotUrl;
  document.getElementById('preview').showModal();
}

function downloadPostcard() {
  if (!snapshotUrl) return;
  let link = document.createElement('a');
  link.href = snapshotUrl;
  link.download = snapshotName;
  link.click();
}

function updateHint() {
  let message = {
    Spring: 'Move across the water to drop cherry blossoms and petals.',
    Summer: 'Move across the water to grow lotus flowers and leaves.',
    Autumn: 'Move across the water to drop golden ginkgo leaves.',
    Winter: 'Move across the water to let snow fall. Leave the water to pause.'
  }[season];
  if (arranging && season !== 'Winter')
    message = 'Drag to arrange. Click to enlarge; double-click to shrink.';
  document.getElementById('hint').textContent = message;
}
