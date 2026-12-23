function springArt() {
  sprites.blossom = ['#ed9ead', '#f5c2c7', '#ffdada'].map(makeBlossom);
  sprites.petal = ['#e88da5', '#f5b7c4', '#ffd8d8'].map(makePetal);
}
function cherryPetal(g, tone) {
  g.fill(tone);
  g.beginShape();
  g.vertex(0, 10);
  plantCurve(g, -27, -4, -31, -49, -11, -51);
  plantCurve(g, -5, -53, -3, -44, 0, -40);
  plantCurve(g, 3, -44, 5, -53, 11, -51);
  plantCurve(g, 31, -49, 27, -4, 0, 10);
  g.endShape(CLOSE);
}

function makePetal(col) {
  let g = graphic();
  g.noStroke();
  g.scale(1.58);
  g.translate(0, 20);
  cherryPetal(g, col);
  return g;
}

function makeBlossom(col) {
  let g = graphic();
  g.noStroke();
  for (let i = 0; i < 5; i++) {
    g.push();
    g.rotate(i * TWO_PI / 5);
    cherryPetal(g, col);
    g.pop();
  }
  g.fill('#c9798d');
  g.circle(0, 0, 14);
  g.stroke('#fff3ce');
  g.strokeWeight(2);
  for (let i = 0; i < 10; i++) {
    let a = i * TWO_PI / 10;
    g.line(0, 0, sin(a) * 11, cos(a) * 11);
  }
  return g;
}
