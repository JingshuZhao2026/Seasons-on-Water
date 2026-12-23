let remaining = 0;
function scatter(p) {
  if (!previous) remaining = 0;
  let a = previous || p;
  let d = dist(a.x,a.y,p.x,p.y);
  while (remaining <= d) {
    let t = d ? remaining/d : 1;
    let x = lerp(a.x,p.x,t), y = lerp(a.y,p.y,t);
    let best = -1, bx=x, by=y;
    for(let i=0;i<5;i++){
      let xx=constrain(x+random(-48,48),lake.x,lake.x+lake.w);
      let yy=constrain(y+random(-48,48),lake.y,lake.y+lake.h);
      let gap=44;
      for(let item of scenes[season]){
        gap=Math.min(gap,Math.hypot(xx-item.x,yy-item.y));
        if(gap<=best) break;
      }
      if(gap>best){best=gap; bx=xx; by=yy;}
      if(best>=44) break;
    }
    addPlant(bx,by);
    remaining += random(10,21);
  }
  remaining -= d;
}

function trackFalling(p) {
  if (season === 'Winter') snowTrail(p);
  else scatter(p);
}

function updatePlant(p, dt) {
  p.age += dt;
  let falling = p.kind !== 'leaf' && p.kind !== 'lotus';
  if (falling && !p.landed && p.age >= p.duration) {
    p.landed = true;
    ripples.push({ x: p.x, y: p.y, age: 0 });
  }
  if (falling && p.landed && !arranging) {
    p.angle += p.drift * dt;
  }
}

function drawPlant(p) {
  if(p.age<0) return;
  const falling = p.kind !== 'leaf' && p.kind !== 'lotus';
  let t = constrain(p.age / (falling ? p.duration : 0.65), 0, 1);
  let ease = 1 - pow(1 - t, 3);
  let s = p.size * p.scale * (falling ? 1 : ease);
  let ox = falling ? p.fallOffset * (1 - t) + p.fallOffset * sin(PI*t) : 0;
  let oy = falling ? -p.height * (1 - t) * (1 - t*0.45) : 0;

  let angle = p.angle + (falling ? (1 - t) * p.fallOffset * 0.035 : 0);
  push();
  if(falling) drawingContext.globalAlpha=t*t;
  translate(p.x + ox + (falling ? 6 : 3), p.y + oy + (falling ? 4 : 5));
  rotate(angle);
  imageMode(CENTER);
  image(shadowSprites[p.kind][p.variant], 0, 0, s * 1.34, s * 1.34);
  pop();
  push();
  if(falling) drawingContext.globalAlpha=min(1,t*5);
  translate(p.x + ox, p.y + oy);
  rotate(angle);
  imageMode(CENTER);
  image(sprites[p.kind][p.variant], 0, 0, s * 1.34, s * 1.34);
  pop();
}

function drawRipples(dt) {
  let ctx = drawingContext;
  ctx.save();
  ctx.beginPath();
  ctx.rect(lake.x, lake.y, lake.w, lake.h);
  ctx.clip();
  noFill();
  strokeWeight(1.5);
  for (let r of ripples) {
    r.age += dt;
    let t = constrain(r.age / 0.72, 0, 1);
    stroke(255, 255, 245, 250 * (1 - t));
    ellipse(r.x, r.y, 12 + 65 * t, 8 + 41 * t);
    if (t > 0.18) ellipse(r.x, r.y, 4 + 43 * t, 3 + 27 * t);
  }
  ripples = ripples.filter(r => r.age < 0.72);
  ctx.restore();
}