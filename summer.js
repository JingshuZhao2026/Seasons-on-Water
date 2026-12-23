function summerArt() {
  sprites.leaf = ['#719f5d', '#8baa65', '#548a60', '#a2b871'].map(makeLeaf);
  sprites.lotus = ['#f3b9c4', '#f8d6d5', '#e996ad'].map(makeLotus);
}

function makeLeaf(col) {
  let g = graphic();
  g.noStroke();
  g.fill(col);
  g.beginShape();
  g.vertex(0, 0);
  for (let a = 0.20; a <= TWO_PI - 0.20; a += 0.055) {
    g.vertex(cos(a) * 57, sin(a) * 55);
  }
  g.vertex(cos(TWO_PI - 0.20) * 57, sin(TWO_PI - 0.20) * 55);
  g.endShape(CLOSE);
  g.stroke(235, 246, 187, 92);
  g.strokeWeight(1.4);
  for (let a = 0.52; a < TWO_PI - 0.22; a += 0.68) {
    g.line(0, 0, cos(a) * 49, sin(a) * 47);
  }
  return g;
}

function lotusPetal(g, length, width, tone) {
  g.fill(tone);
  g.beginShape();
  g.vertex(0, 6);
  plantCurve(g, -width, -length * 0.25,
             -width * 0.62, -length * 0.75, 0, -length);
  plantCurve(g, width * 0.62, -length * 0.75,
             width, -length * 0.25, 0, 6);
  g.endShape(CLOSE);
}

function makeLotus(col) {
  let g = graphic();
  g.noStroke();
  g.fill('#be778c');
  g.circle(0, 0, 85);
  let tone = color(col);
  for (let ring = 0; ring < 3; ring++) {
    let count = ring === 0 ? 10 : ring === 1 ? 8 : 6;
    for (let i = 0; i < count; i++) {
      g.push();
      g.rotate(i * TWO_PI / count + ring * 0.22);
      lotusPetal(g, 56 - ring * 12, 19 - ring * 4,
        lerpColor(tone, color('#fff2e7'), ring * 0.28));
      g.pop();
    }
  }
  g.fill('#e9c879');
  g.circle(0, 0, 13);
  g.fill('#a7844e');
  for (let i = 0; i < 6; i++) {
    let a = i * TWO_PI / 6;
    g.circle(cos(a) * 4, sin(a) * 4, 2);
  }
  return g;
}

