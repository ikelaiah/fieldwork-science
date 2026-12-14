function reagentYield(volumeA, volumeB) {
  const calcium = volumeA * .1;
  const carbonate = volumeB * .1;
  const product = Math.min(calcium, carbonate);
  const limiting = volumeA === volumeB ? 'Exact ratio' : volumeA < volumeB ? 'Calcium chloride' : 'Sodium carbonate';
  return {calcium, carbonate, product, mass: product * .10009, limiting};
}

let precipitateArt;
function precipitateSprites(){
  if(precipitateArt)return precipitateArt;
  const cloud=document.createElement('canvas');cloud.width=144;cloud.height=96;
  const g=cloud.getContext('2d');
  let seed=321;
  const noise=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  for(let i=0;i<100;i++){
    const t=noise(),x=72+14*Math.sin(t*7)+(noise()-.5)*(14+88*t),y=10+68*t+(noise()-.5)*9;
    const r=5+noise()*9,tint=g.createRadialGradient(x,y,0,x,y,r);
    tint.addColorStop(0,'rgba(255,254,246,.45)');tint.addColorStop(1,'rgba(255,254,246,0)');
    g.fillStyle=tint;g.fillRect(x-r,y-r,2*r,2*r);
  }
  const bed=document.createElement('canvas');bed.width=144;bed.height=32;
  const pen=bed.getContext('2d');
  for(let i=0;i<2400;i++){
    const x=noise()*144,bottom=29-2*Math.cos(x*.05),depth=(11+4*Math.sin(x*.066)+4*Math.sin(x*.027))*Math.sin(Math.PI*x/144)**.4;
    const y=bottom-depth*noise();
    pen.fillStyle=i%4?'#f6f4e8':'#cccfc5';pen.fillRect(x,y,1+noise()*2,1.4);
  }
  precipitateArt={cloud,bed};return precipitateArt;
}
function drawReagents(ctx, volumeA, volumeB, mixed, progress=1) {
  const t=mixed?progress:0;
  const transferred=smoothInterval((t-.16)/.35);
  const lifted=smoothInterval(t/.16)*(1-smoothInterval((t-.51)/.17));
  const settled=smoothInterval((t-.52)/.48);
  const sourceX=231+236*lifted,sourceY=177-30*lifted;
  const received=volumeA+volumeB*transferred,remaining=volumeB*(1-transferred);
  const rx=560,ry=177,landingX=rx-74;
  scenePanel(ctx,'#34454d');
  if(hasImage(labPhotos.glassware)){
    const img=labPhotos.glassware;
    ctx.drawImage(img,img.naturalWidth*282/720,0,img.naturalWidth*50/720,img.naturalHeight,0,0,720,420);
  }
  oval(ctx,154,319,76,7,0,'rgba(10,22,25,'+(.28-.21*lifted)+')');
  oval(ctx,rx-76,319,76,7,0,'#101d2347');
  const level=drawBenchBeaker(ctx,rx,ry,0,received,0,0);
  const bottom=ry+137,depth=bottom-level;
  if(transferred>0){
    const mass=Math.min(volumeA,volumeB*transferred)/90;
    const {cloud,bed}=precipitateSprites();
    const spread=smoothInterval((t-.17)/.33),width=32+119*spread;
    const fall=settled*depth*.55;
    ctx.save();ctx.beginPath();ctx.roundRect(rx-138,level+1,122,Math.max(1,depth-1),4);ctx.clip();
    ctx.globalAlpha=Math.min(.96,.4+mass*.67)*(1-settled)*smoothInterval(transferred/.08);
    ctx.drawImage(cloud,landingX-width*.5,level-3+fall,width,Math.max(7,depth*(.60+.7*spread)));
    ctx.globalAlpha*=.58*spread;
    ctx.drawImage(cloud,rx-116,level+depth*.22+fall,105,depth*.96);
    ctx.globalAlpha=settled;
    const h=5+29*Math.sqrt(mass);
    ctx.drawImage(bed,rx-138,bottom-h,124,h);ctx.restore();
  }
  drawBenchBeaker(ctx,sourceX,sourceY,lifted*pourAngle(remaining),remaining,0,0);
  if(t>.16 && t<.51){
    const target=landingX,flow=Math.sin(Math.PI*(t-.16)/.35);
    ctx.save();ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sourceX,sourceY+1);
    ctx.quadraticCurveTo(target,sourceY+8,target,level+1);
    ctx.strokeStyle='#8ebbcab5';ctx.lineWidth=1+4*flow;ctx.stroke();
    ctx.strokeStyle='#e2f6f3b0';ctx.lineWidth=1.1;ctx.stroke();ctx.restore();
  }
  const stage=!mixed||t===0?'Before mixing':t<=.16?'Lifting the carbonate solution':t<.51?'A white precipitate forms':t<.96?'The solid settles':'Calcium carbonate sediment';
  roundBox(ctx,16,14,307,37,6,'#1b3139ed');textAt(ctx,stage,30,33,'#f6f7ee',16);
  roundBox(ctx,16,334,688,71,7,'#1e323be8');
  textAt(ctx,'Sodium carbonate',155,353,'#f2f6ef',16,'center');
  textAt(ctx,Math.round(remaining)+' mL in pouring beaker',155,377,'#bfd5d5',14,'center');
  textAt(ctx,transferred?'Reaction mixture':'Calcium chloride',rx-75,353,'#f2f6ef',16,'center');
  textAt(ctx,Math.round(received)+' mL in receiving beaker',rx-75,377,'#bfd5d5',14,'center');
}
function setupReagents() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label for="calcium-volume">Calcium chloride solution <output id="calcium-value">40 mL</output></label>
      <input id="calcium-volume" type="range" min="10" max="90" step="5" value="40"></div>
    <div class="control"><label for="carbonate-volume">Sodium carbonate solution <output id="carbonate-value">60 mL</output></label>
      <input id="carbonate-volume" type="range" min="10" max="90" step="5" value="60"></div>
    <div class="control-rows"><button class="button primary" type="button" id="reagent-mix">Mix solutions</button>
      <button class="button" type="button" id="reagent-reset">Reset</button></div>
    <div class="control" id="reagent-timeline" hidden><label for="reagent-time">Inspect mixing and settling</label><input type="range" id="reagent-time" min="0" max="100" step="1" value="0"></div>
    <p class="hint">CaCl₂(aq) + Na₂CO₃(aq) → CaCO₃(s) + 2 NaCl(aq). Settling time is compressed.</p>
    <p class="feedback" id="reagent-result" role="status">Both solutions are 0.10 mol/L. Predict the limiting reagent before mixing.</p>`);
  const calcium = $('#calcium-volume');
  const carbonate = $('#carbonate-volume');
  const mix = $('#reagent-mix');
  const note = $('#reagent-result');
  let mixed=false,progress=0,frame=0;
  const timeline=$('#reagent-time');
  function stop(){cancelAnimationFrame(frame);frame=0;}
  function paint(){
    timeline.value=Math.round(progress*100);
    drawReagents(ctx,+calcium.value,+carbonate.value,mixed,progress);
  }
  function motionChange(){if(reducedMotion.matches&&frame){stop();progress=1;paint();}}
  reducedMotion.addEventListener('change',motionChange);
  timeline.addEventListener('input',()=>{stop();progress=+timeline.value/100;paint();});
  function render() {
    const result = reagentYield(+calcium.value, +carbonate.value);
    $('#calcium-value').textContent = `${calcium.value} mL`;
    $('#carbonate-value').textContent = `${carbonate.value} mL`;
    calcium.setAttribute('aria-valuetext', `${calcium.value} millilitres`);
    carbonate.setAttribute('aria-valuetext', `${carbonate.value} millilitres`);
    mix.textContent=mixed?'Replay mixing':'Mix solutions';
    $('#reagent-timeline').hidden=!mixed;
    writeMeasures([
      ['Calcium ions initially', `${result.calcium.toFixed(1)} mmol`],
      ['Carbonate ions initially', `${result.carbonate.toFixed(1)} mmol`],
      ['Limiting reagent', mixed ? result.limiting : '—'],
      ['Theoretical solid yield', mixed ? `${result.mass.toFixed(3)} g` : '—']
    ], {a: +calcium.value, b: +carbonate.value, mixed});
    paint();
    return result;
  }
  function prepare() {
    stop();progress=0;mixed=false;
    note.textContent = 'Both solutions are 0.10 mol/L. Predict the limiting reagent before mixing.';
    render();
  }
  calcium.addEventListener('input', prepare);
  carbonate.addEventListener('input', prepare);
  mix.addEventListener('click', () => {
    stop();mixed=true;progress=reducedMotion.matches?1:0;
    if(!reducedMotion.matches){
      const start=performance.now();
      const tick=now=>{progress=unitInterval((now-start)/5200);paint();frame=progress<1?requestAnimationFrame(tick):0;};
      frame=requestAnimationFrame(tick);
    }
    const result = render();
    note.textContent = result.limiting === 'Exact ratio'
      ? 'Both reactants are used up together at this 1:1 ratio.'
      : `${result.limiting} limits the yield. ${Math.abs(result.calcium - result.carbonate).toFixed(1)} mmol of the other reactant is left over.`;
  });
  $('#reagent-reset').addEventListener('click', () => {
    calcium.value = 40;
    carbonate.value = 60;
    prepare();
  });
  const removeArt = watchImages([labPhotos.glassware], render);
  render();
  return ()=>{stop();removeArt();reducedMotion.removeEventListener('change',motionChange);};
}
