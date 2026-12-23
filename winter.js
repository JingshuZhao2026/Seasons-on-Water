let snowGap=0;

function addSnow(x,y,age=0){
  scenes.Winter.push({x,y,age,r:random(2.6,6.4),fall:random(.75,1.6),
    hold:random(1,8),melt:random(2,7),sway:random(-17,17),
    height:random(27,65),phase:random(TWO_PI)});
}

function snowTrail(p){
  if(!previous){
    addSnow(p.x,p.y);
    snowGap=random(9,19);
    return;
  }
  let d=dist(previous.x,previous.y,p.x,p.y);
  while(d>0 && snowGap<d){
    let t=snowGap/d;
    addSnow(lerp(previous.x,p.x,t)+random(-35,35),
            lerp(previous.y,p.y,t)+random(-35,35));
    snowGap+=random(9,19);
  }
  snowGap-=d;
  if(scenes.Winter.length>700) scenes.Winter.splice(0,scenes.Winter.length-700);
}

function winterFrame(dt){
  if (!pointer || !inLake(pointer)) {
    dt = 0;
  }
  push();
  const c=drawingContext;
  c.beginPath();
  c.rect(lake.x,lake.y,lake.w,lake.h);
  c.clip();
  for(let f of scenes.Winter){
    f.age+=dt;
    let t=min(1,f.age/f.fall);
    let wet=f.age-f.fall;
    let life=1-constrain((wet-f.hold)/f.melt,0,1);
    let x=f.x+f.sway*(1-t)*sin(t*3+f.phase);
    let y=f.y-f.height*(1-t);
    if(wet>0 && wet<1.15){
      let k=wet/1.15;
      noFill();
      stroke(255,255,255,179*(1-k));
      strokeWeight(1.35);
      ellipse(x,y,10+44*k,8+30*k);
      if(k>.24) ellipse(x,y,6+26*k,4+18*k);
    }
    noStroke();
    fill(252,253,250,255*life*(.65+.35*t));
    circle(x,y,f.r*(1+life));
  }
  pop();
  scenes.Winter=scenes.Winter.filter(f=>f.age<f.fall+f.hold+f.melt);
}
