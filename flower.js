/* Gentle cherry-blossom snowfall overlay. It never receives pointer input. */
(() => {
  const canvas = document.getElementById('petalSnow');
  const stage = document.getElementById('stage');
  if (!canvas || !stage || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let w = 0, h = 0, dpr = 1, petals = [], last = 0;
  const colors = ['#f5a9cb','#f8c4dc','#fff0f6','#dfb8e9','#ed8fb8'];
  const rand = (a,b) => a + Math.random() * (b-a);
  function resize(){
    const r = stage.getBoundingClientRect();
    w = r.width; h = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const count = Math.max(12, Math.min(30, Math.round(w/24)));
    petals = Array.from({length:count}, () => make(true));
  }
  function make(initial=false){
    return {x:rand(0,w), y:initial?rand(-h,h):rand(-35,-8), size:rand(4,9),
      speed:rand(18,42), drift:rand(9,25), phase:rand(0,Math.PI*2), spin:rand(-1.5,1.5),
      angle:rand(0,Math.PI*2), color:colors[Math.floor(Math.random()*colors.length)], alpha:rand(.42,.78)};
  }
  function drawPetal(p){
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.angle);
    ctx.globalAlpha=p.alpha; ctx.fillStyle=p.color;
    ctx.beginPath(); ctx.moveTo(0,-p.size);
    ctx.bezierCurveTo(p.size*1.25,-p.size*.9,p.size*1.35,p.size*.45,0,p.size);
    ctx.bezierCurveTo(-p.size*1.2,p.size*.45,-p.size*1.1,-p.size*.9,0,-p.size);
    ctx.fill(); ctx.restore();
  }
  function frame(now){
    requestAnimationFrame(frame);
    if (reduce.matches || document.hidden) return;
    const dt = Math.min((now-last)/1000 || 0, .04); last=now;
    ctx.clearRect(0,0,w,h);
    for(let i=0;i<petals.length;i++){
      const p=petals[i]; p.y += p.speed*dt;
      p.x += Math.sin(now/1500+p.phase)*p.drift*dt;
      p.angle += p.spin*dt;
      if(p.y>h+20){petals[i]=make(false);continue;}
      if(p.x < -20) p.x=w+10; if(p.x>w+20) p.x=-10;
      drawPetal(p);
    }
  }
  new ResizeObserver(resize).observe(stage);
  document.addEventListener('visibilitychange',()=>{last=performance.now();});
  resize(); requestAnimationFrame(frame);
})();
