function autumnArt() {
  sprites.ginkgo = ['#e8b74d', '#f3d078', '#d89b38', '#c79049'].map(makeGinkgo);
}
function makeGinkgo(col) {
  let g = graphic();
  g.noStroke();
  g.fill(col);
  g.beginShape();
  g.vertex(0, 23);
  plantCurve(g, -22, 4, -70, -8, -57, -32);
  plantCurve(g, -43, -56, -13, -57, 0, -43);
  plantCurve(g, 13, -57, 43, -56, 57, -32);
  plantCurve(g, 70, -8, 22, 4, 0, 23);
  g.endShape(CLOSE);
  g.stroke('#ab793d');
  g.strokeWeight(1.6);
  g.line(0, 20, 2, 54);
  for (let i = -4; i <= 4; i++) {
    let x = i * 11;
    g.line(0, 19, x, -38 + abs(i) * 3);
  }
  return g;
}
