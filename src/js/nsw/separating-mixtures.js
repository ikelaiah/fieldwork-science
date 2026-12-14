function beaker(ctx, x, y, width, height, {waterLevel = 0, sand = false, salt = false, dissolved = false, tint = '#f4fafd'} = {}) {
  const left = x - width / 2;
  const right = x + width / 2;
  const top = y - height;
  ctx.beginPath();
  ctx.moveTo(left, top);
  ctx.lineTo(left, y - 11);
  ctx.quadraticCurveTo(left, y, left + 11, y);
  ctx.lineTo(right - 11, y);
  ctx.quadraticCurveTo(right, y, right, y - 11);
  ctx.lineTo(right, top);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  const glass = ctx.createLinearGradient(left, 0, right, 0);
  glass.addColorStop(0, '#c0d5dbc2');
  glass.addColorStop(.055, '#f5fcfdbb');
  glass.addColorStop(.17, '#d4e4e842');
  glass.addColorStop(.55, tint+'32');
  glass.addColorStop(.90, '#d6e7eb68');
  glass.addColorStop(1, '#96aebdc2');
  ctx.fillStyle = glass;
  ctx.fillRect(left, top, width, height);
  if (waterLevel > 0) {
    const horizon = y - height * waterLevel;
    const blue = ctx.createLinearGradient(0, horizon, 0, y);
    blue.addColorStop(0, '#9acfe0');
    blue.addColorStop(1, '#79b0ce');
    ctx.fillStyle = blue;
    ctx.fillRect(left, horizon, width, height);
    oval(ctx, x, horizon, width / 2, 4, 0, '#b5e0ea');
    if (dissolved) {
      for (let index = 0; index < 22; index++) {
        const sx = left + 10 + (index * 29 % 83) / 83 * (width - 20);
        const sy = horizon + 5 + (index * 17 % 37) / 37 * Math.max(1, y - horizon - 20);
        circle(ctx, sx, sy, 1.8, '#e1f4f7');
      }
    }
  }
  if (sand) {
    const bed = y - Math.min(height * .15, 15);
    ctx.fillStyle = '#cc9965';
    ctx.fillRect(left, bed, width, y - bed);
    for (let index = 0; index < 21; index++) {
      const sx = left + (index * 17 % 73) / 73 * width;
      circle(ctx, sx, bed + 2 + index * 7 % 10, 1.6, index % 3 ? '#a77148' : '#edc58a');
    }
  }
  if (salt) {
    for (let index = 0; index < 23; index++) {
      const sx = left + 5 + (index * 19 % 97) / 97 * (width - 10);
      const sy = y - 6 - index * 13 % 18;
      roundBox(ctx, sx, sy, 4, 3, .3, '#fffefa', '#507584', .75);
    }
  }
  line(ctx, left + width * .09, top + 5, left + width * .09, y - 10, '#ffffffaa', width * .025);
  line(ctx, right - width * .08, top + 5, right - width * .08, y - 11, '#ffffff61', width * .018);
  ctx.restore();
  oval(ctx, x, top, width / 2, Math.max(2, height * .022), 0, '#e9f5f8af', '#7998a6', 1.3);
  ctx.strokeStyle = '#3c687e';
  ctx.lineWidth = 2.7;
  ctx.beginPath();
  ctx.moveTo(left - 7, top);
  ctx.lineTo(left, top);
  ctx.lineTo(left, y - 11);
  ctx.quadraticCurveTo(left, y, left + 11, y);
  ctx.lineTo(right - 11, y);
  ctx.quadraticCurveTo(right, y, right, y - 11);
  ctx.lineTo(right, top);
  ctx.lineTo(right + 7, top);
  ctx.stroke();
  for (const fraction of [.24, .42, .60, .78]) {
    line(ctx, right - 13, top + height * fraction, right - 4, top + height * fraction, '#527e90', 1.5);
  }
}

const waterIncrement = 50;
const waterCapacity = 250;


// Coordinates follow the inside walls and bottom ellipses of the three vessels.
function settledSolid(ctx, glass, material, fraction=1) {
  if(fraction<=0)return;
  const salt=material==='salt';
  const {cx,radius,floor}=glass;
  const width=radius*(salt?.69:.86)*Math.cbrt(fraction);
  const height=(salt?8:11)*Math.sqrt(fraction);
  const x=cx+(salt?-.14:.05)*radius;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x-width,floor);
  ctx.bezierCurveTo(x-width*.55,floor-height*.26,x-width*.30,floor-height,x-width*.05,floor-height);
  ctx.bezierCurveTo(x+width*.25,floor-height*.96,x+width*.68,floor-height*.2,x+width,floor);
  ctx.bezierCurveTo(x+width*.6,floor+3,x-width*.65,floor+3,x-width,floor);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle=salt?'#dadcd4':'#bc9873';
  ctx.fillRect(x-width,floor-height,2*width,height+4);
  if(!salt && hasImage(labPhotos.sand)) {
    // Repeat a fine-grained image at millimetre scale inside the settled heap.
    for(let dx=-width;dx<width;dx+=32)ctx.drawImage(labPhotos.sand,x+dx,floor-height,32,height+4);
  }
  if(salt) {
    for(let i=0;i<240;i++){
      const sx=x-width+((i*157)%241)/241*2*width, sy=floor-height+((i*i+43*i)%251)/251*(height+3);
      ctx.fillStyle=['#a9b4b5','#f9fcf7','#c5cac5','#e9eee4'][i%4];
      ctx.fillRect(sx,sy,1+i%3,1.3);
    }
  }
  ctx.restore();
}

// Coordinates are relative to the pouring lip of a 250 mL beaker.
const beakerScale = .74;
const beakerInside = [[-141,-2],[-12,-2],[-15,137],[-139,137]];
const filterSteps = [
  'Tilt the mixture towards the filter paper.',
  'Sand grains collect on the paper. Water and dissolved salt pass through.',
  'The last drops of salt water drain into the receiving beaker.'
];


function beakerCorners(angle) {
  return beakerInside.map(([x,y])=>[x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle)]);
}
// Clip the liquid at a horizontal free surface, conserving its cross-sectional area.
function submergedArea(corners,level) {
  const wet=[];
  corners.forEach((a,i)=>{
    const b=corners[(i+1)%corners.length];
    if(a[1]>=level)wet.push(a);
    if((a[1]>=level)!==(b[1]>=level)){
      const t=(level-a[1])/(b[1]-a[1]);
      wet.push([a[0]+t*(b[0]-a[0]),level]);
    }
  });
  return Math.abs(wet.reduce((sum,a,i)=>{
    const b=wet[(i+1)%wet.length];return sum+a[0]*b[1]-a[1]*b[0];
  },0))/2;
}
const filledArea=submergedArea(beakerInside,7);
function pourAngle(volume) {
  let low=0,high=Math.PI/2;
  for(let i=0;i<14;i++){
    const mid=(low+high)/2;
    if(submergedArea(beakerCorners(mid),0)>filledArea*volume/waterCapacity)low=mid;
    else high=mid;
  }
  return (low+high)/2;
}
function waterSurface(corners,volume) {
  let low=Math.min(...corners.map(p=>p[1])),high=Math.max(...corners.map(p=>p[1]));
  for(let i=0;i<14;i++){
    const mid=(low+high)/2;
    if(submergedArea(corners,mid)>filledArea*volume/waterCapacity)low=mid;
    else high=mid;
  }
  return (low+high)/2;
}
function drawBenchBeaker(ctx,lipX,lipY,angle,volume,sand,salt,flow=0,elapsed=0) {
  ctx.save();ctx.translate(lipX,lipY);
  ctx.save();ctx.rotate(angle);ctx.scale(-beakerScale,beakerScale);ctx.translate(-80,-132);
  ctx.beginPath();ctx.moveTo(78,138);ctx.quadraticCurveTo(80,117,181,118);
  ctx.quadraticCurveTo(285,116,277,130);ctx.lineTo(272,143);ctx.lineTo(272,311);
  ctx.quadraticCurveTo(274,337,239,336);ctx.quadraticCurveTo(160,345,111,333);
  ctx.quadraticCurveTo(96,331,96,310);ctx.lineTo(97,156);ctx.quadraticCurveTo(94,141,78,138);
  ctx.closePath();ctx.clip();
  if(hasImage(labPhotos.glassware))ctx.drawImage(labPhotos.glassware,0,0,720,420);
  ctx.restore();
  const corners=beakerCorners(angle);
  const level=waterSurface(corners,volume);
  ctx.save();ctx.beginPath();corners.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();
  if(volume>0){
    const tint=ctx.createLinearGradient(0,level,0,level+140);
    tint.addColorStop(0,'#96d5e17a');tint.addColorStop(.35,'#569cab66');tint.addColorStop(1,'#19576b8c');
    ctx.fillStyle=tint;ctx.fillRect(-240,level,300,210);
    line(ctx,-240,level+1,28,level+1,'#d0ededbf',2);
  }
  if(sand>0 || salt>0){
    ctx.rotate(angle);
    const base={cx:-76+Math.sin(angle)*46,radius:62-25*Math.sin(angle),floor:136};
    if(flow>0 && sand>0){
      // Carry individual grains from the settled bed along the lower wall to the lip.
      for(let i=0;i<Math.ceil(48*Math.min(1,sand*5)*flow);i++){
        const travel=(elapsed*3.6+i*.618034)%1;
        const x=base.cx+(-14-base.cx)*Math.sqrt(travel);
        const y=134*(1-travel)+(i%5-2)*1.1;
        circle(ctx,x-2*Math.sin(i),y,1+(i%3)*.2,['#ceb48c','#947453','#d4ad77'][i%3]);
      }
    }
    settledSolid(ctx,base,'sand',sand);settledSolid(ctx,base,'salt',salt);
  }
  ctx.restore();ctx.restore();
  return lipY+level;
}
function drawFilterCone(ctx,x,y,sand,heldMl){
  ctx.save();ctx.translate(x,y);ctx.scale(1,.75);
  const glass=ctx.createLinearGradient(-58,0,58,0);
  glass.addColorStop(0,'#c6eff083');glass.addColorStop(.35,'#809c9e5c');glass.addColorStop(.62,'#f0ffffa6');glass.addColorStop(1,'#81a5ae75');
  ctx.beginPath();ctx.moveTo(-60,0);ctx.lineTo(-4,53);ctx.lineTo(-4,68);ctx.lineTo(4,65);ctx.lineTo(4,53);ctx.lineTo(60,0);ctx.closePath();
  ctx.fillStyle=glass;ctx.fill();ctx.strokeStyle='#cbe1df';ctx.lineWidth=1.6;ctx.stroke();
  oval(ctx,0,0,60,9,0,'#aec8c445','#e2f0ed',1.5);
  const paper=ctx.createLinearGradient(-51,-10,49,15);
  paper.addColorStop(0,'#bcb9a5');paper.addColorStop(.27,'#efe9d7');paper.addColorStop(.56,'#c1bda9');paper.addColorStop(.83,'#f1ead9');paper.addColorStop(1,'#aaa994');
  ctx.beginPath();ctx.moveTo(-54,-7);ctx.bezierCurveTo(-29,-19,30,-18,54,-7);ctx.lineTo(0,45);ctx.closePath();
  ctx.fillStyle=paper;ctx.fill();
  oval(ctx,0,-7,54,8,0,'#bdbba7','#f8f1db',1.2);
  line(ctx,-28,0,0,43,'#a8a692',1);
  settledSolid(ctx,{cx:0,radius:49,floor:-5},'sand',sand);
  if(heldMl>.1){
    const radius=42*Math.cbrt(Math.min(1,heldMl/32));
    oval(ctx,0,-7,radius,radius*.14,0,'#92b6ab88','#d3dfd5ac',1);
  }
  ctx.restore();
}
function mixtureContents(state, progress) {
  const {waterMl,sandCollected,saltCollected}=state;
  const active=progress!==null,elapsed=active?progress:0;
  const poured=sandCollected?1:smoothInterval((elapsed-.23)/.55);
  const drained=sandCollected?1:smoothInterval((elapsed-.27)/.60);
  return {poured, drained, sourceMl:waterMl*(saltCollected?1:1-poured), receivedMl:saltCollected?0:waterMl*drained};
}

function drawMixtureScene(ctx,state,progress,receiverAside) {
  const {waterMl,sandCollected,saltCollected}=state;
  const active=progress!==null,elapsed=active?progress:0;
  const {poured,drained,sourceMl,receivedMl}=mixtureContents(state,progress);
  const lift=smoothInterval(elapsed/.23)*(1-smoothInterval((elapsed-.78)/.22));
  const sourceX=244+158*lift,sourceY=185-60*lift;
  const angle=active?lift*pourAngle(waterMl*(1-poured)):0;
  const receiverX=497+142*receiverAside;
  scenePanel(ctx,'#374951');
  // Sample the unobstructed wall and bench between vessels for the work surface.
  if(hasImage(labPhotos.glassware)){
    const img=labPhotos.glassware,w=img.naturalWidth/720;
    ctx.drawImage(img,282*w,0,50*w,img.naturalHeight,0,0,720,420);
  }
  ctx.save();
  ctx.translate(360,334);ctx.scale(.87,.87);ctx.translate(-360,-334);
  for(const [cx,alpha] of [[168,1-lift*.8],[receiverX-77,1]]){
    oval(ctx,cx,334,78,8,0,'rgba(16,26,28,'+(.22*alpha)+')');
  }
  // A stationary retort stand supports the filter even when the receiver is moved.
  roundBox(ctx,280,319,66,12,4,'#3b484b');line(ctx,311,322,311,92,'#5b6d71',7);line(ctx,309,322,309,92,'#c1cdcb',2);
  line(ctx,312,166,388,166,'#c2ccc7',4);roundBox(ctx,303,158,16,15,3,'#657375');
  drawBenchBeaker(ctx,receiverX,185,0,receivedMl,0,saltCollected?1:sandCollected?Math.max(0,1-.09*waterMl):0);
  drawBenchBeaker(ctx,sourceX,sourceY,angle,sourceMl,1-poured,(!sandCollected&&!active)?Math.max(0,1-.09*waterMl):0,Math.sin(Math.PI*unitInterval((elapsed-.23)/.55)),elapsed);
  const funnelX=420,funnelY=156;
  drawFilterCone(ctx,funnelX,funnelY,poured,waterMl*(poured-drained));
  if(active && elapsed>.23 && elapsed<.78){
    const flow=Math.sin(Math.PI*(elapsed-.23)/.55);
    const stream=new Path2D();stream.moveTo(sourceX,sourceY+2);stream.quadraticCurveTo(sourceX+9,sourceY+8,funnelX-3,funnelY-7);
    ctx.strokeStyle='#91cbdcab';ctx.lineWidth=1+5*flow;ctx.stroke(stream);
    ctx.strokeStyle='#d8f1f1c9';ctx.lineWidth=1;ctx.stroke(stream);
    for(let i=0;i<6;i++){
      const f=(elapsed*12+i/6)%1;
      circle(ctx,sourceX+(funnelX-3-sourceX)*f,sourceY+2+(funnelY-9-sourceY)*f*f,.9,'#ae8960');
    }
  }
  if(active && elapsed>.27 && elapsed<.87){
    const fallTo=185+waterSurface(beakerInside,receivedMl);
    for(let i=0;i<3 && fallTo>208;i++){
      const f=(elapsed*9+i/3)%1;
      oval(ctx,funnelX,207+(fallTo-207)*f*f,1.8,2.8,0,'#c2e9ee');
    }
  }
  ctx.restore();
  const phase=elapsed<.23?0:elapsed<.78?1:2;
  const heading=active?['Pour the mixture','Filter the mixture','Drain the funnel'][phase]:sandCollected?'Sand on the filter paper':waterMl?'Sand and salt water':'Sand and salt crystals';
  const concentration=waterMl&&!saltCollected?Math.min(36,400/waterMl):0;
  const detail=active?['Tilt the beaker over the funnel','Sand stays on the paper','Salt water collects below'][phase]:
    sandCollected?'8 g of sand retained':waterMl?concentration.toFixed(1)+' g salt / 100 mL water':'Dry sand and salt';
  const labelX=active?456:19;
  roundBox(ctx,labelX,17,active?246:295,60,8,'#203135e8');textAt(ctx,heading,labelX+14,37,'#f9f4e9',17);textAt(ctx,detail,labelX+14,60,'#c3e5df',14);
  const leftTitle=saltCollected?(waterMl?'Added water':'Empty beaker'):sandCollected?'Empty beaker':'Mixture beaker';
  const rightTitle=saltCollected?'Salt crystals':sandCollected?'Filtrate · salt water':'Receiving beaker';
  for(const [x,title,value] of [[191,leftTitle,Math.round(sourceMl)+' mL water'],[360+(receiverX-77-360)*.87,rightTitle,saltCollected?'4 g recovered':Math.round(receivedMl)+' mL water']]){
    roundBox(ctx,x-94,350,188,55,7,'#203135e8');textAt(ctx,title,x,369,'#f9f4e9',16,'center');textAt(ctx,value,x,391,'#bfdfdf',14,'center');
  }
}

function setupMixture() {
  const ctx = sceneContext();
  $('#controls').innerHTML = `
    <h2 id="controls-title">Controls</h2>
    <p class="hint">Start with 8 g of sand and 4 g of dissolved salt in 100 mL of water. Pour the mixture through filter paper, then evaporate the liquid that passed through.</p>
    <div class="control-rows">
      <button class="button primary" type="button" id="mixture-filter">Filter</button>
      <button class="button primary" type="button" id="mixture-evaporate">Evaporate</button>
    </div>
    <div class="control-rows">
      <button class="button" type="button" id="mixture-water">Add ${waterIncrement} mL water</button>
      <button class="button" type="button" id="mixture-reset">Reset</button>
    </div>
    <p class="feedback" id="mixture-result" role="status">Choose a separation method to begin.</p>`;
  const filter = $('#mixture-filter');
  const evaporate = $('#mixture-evaporate');
  const addWater = $('#mixture-water');
  const feedback = $('#mixture-result');
  const initialState = {waterMl: 100, sandCollected: false, saltCollected: false};
  let state = {...initialState};
  let frame = 0;
  let heating = false;
  let mistPhase = 0;
  let filterProgress = null;
  let receiverAside = 0;

  function render(message) {
    if (message) feedback.textContent = message;
    filter.disabled = filterProgress !== null || heating || !state.waterMl || state.sandCollected;
    evaporate.disabled = filterProgress !== null || heating || !state.waterMl;
    addWater.disabled = filterProgress !== null || heating || state.waterMl >= waterCapacity;
    const contents = mixtureContents(state, filterProgress);
    const retained = 8 * contents.poured;
    writeMeasures([
      ['Water in apparatus', `${state.waterMl} mL`],
      ['Sand on filter paper', Number(retained.toFixed(1))+' g'],
      ['Salt collected', state.saltCollected ? '4 g' : '0 g']
    ], {...state, poured: contents.poured});
    drawMixtureScene(ctx, state, filterProgress, receiverAside);
    if (heating && mistPhase>0) {
      const hotBeakerX=state.sandCollected && !state.saltCollected ? 360+(60+142*receiverAside)*.87 : 191;
      // Water vapour is invisible. The visible mist represents condensed droplets.
      for(let i=0;i<22;i++) {
        const age=(mistPhase*1.75+i/22)%1;
        const x=hotBeakerX+Math.sin(i*4.4+age*5)* (15+age*18);
        const y=192-age*96, r=5+age*14;
        const cloud=ctx.createRadialGradient(x,y,0,x,y,r);
        cloud.addColorStop(0,'rgba(255,255,255,'+(.45*Math.sin(age*Math.PI))+')');
        cloud.addColorStop(1,'rgba(255,255,255,0)');
        circle(ctx,x,y,r,cloud);
      }
      ctx.save();
      for(let i=0;i<4;i++){
        ctx.beginPath();
        for(let j=0;j<30;j++){
          const t=j/29,x=hotBeakerX-31+i*20+Math.sin(t*7+mistPhase*12+i)*8*t;
          if(j)ctx.lineTo(x,186-t*59);else ctx.moveTo(x,138);
        }
        ctx.strokeStyle='#fff9e155';ctx.lineWidth=1.8;ctx.stroke();
      }
      ctx.restore();

    }
    galleryView?.paint(ctx, {...state, ...contents, progress: filterProgress, receiverAside, heating});
  }

  filter.addEventListener('click', () => {
    const start=performance.now();
    let step=-1;
    function advance(now) {
      filterProgress=reducedMotion.matches?1:unitInterval((now-start)/4600);
      if(filterProgress===1){
        frame=0;filterProgress=null;state.sandCollected=true;
        render('The filter paper holds 8 g of sand. The receiving beaker holds the water and all 4 g of dissolved salt.');
        return;
      }
      const nextStep=filterProgress<.23?0:filterProgress<.78?1:2;
      render(step!==nextStep?filterSteps[nextStep]:null);
      step=nextStep;
      frame=requestAnimationFrame(advance);
    }
    advance(start);
  });
  function finishEvaporation() {
    heating = false;
    frame = 0;
    state.waterMl = 0;
    if(state.sandCollected)receiverAside=1;
    if (state.saltCollected) {
      render('The added water evaporated. The collected sand and salt stayed separate.');
    } else if (state.sandCollected) {
      state.saltCollected = true;
      render('The water evaporated and salt crystals remained. You collected both solids separately.');
    } else {
      render('The water evaporated. Salt crystals and sand remained together. Add water to dissolve the salt again.');
    }
  }
  evaporate.addEventListener('click', () => {
    if (reducedMotion.matches) { finishEvaporation(); return; }
    heating = true;
    mistPhase=0;
    const moveReceiver=state.sandCollected && !state.saltCollected;
    const slideMs=moveReceiver?650:0;
    const initial=state.waterMl;
    const start=performance.now();
    render(moveReceiver?'Move the filtrate clear of the funnel and heat it to recover the salt.':'Heating the mixture. The water level falls. The visible mist is condensed water droplets.');
    function evaporateFrame(now) {
      if(moveReceiver)receiverAside=smoothInterval((now-start)/slideMs);
      mistPhase=unitInterval((now-start-slideMs)/2300);
      if (mistPhase>=1 || reducedMotion.matches) { finishEvaporation(); return; }
      state.waterMl=Math.max(1,Math.round(initial*(1-mistPhase)));
      render();
      frame=requestAnimationFrame(evaporateFrame);
    }
    frame=requestAnimationFrame(evaporateFrame);
  });
  addWater.addEventListener('click', () => {
    const wasDry = state.waterMl === 0;
    state.waterMl += waterIncrement;
    let result = wasDry && !state.saltCollected
      ? 'The salt dissolved again. Sand remained solid.'
      : state.saltCollected
        ? 'The collected sand and salt stayed separate.'
        : 'The same amount of salt is dissolved in more water.';
    if (state.waterMl === waterCapacity) result += ' The beaker is full.';
    const vessel=state.sandCollected && !state.saltCollected?'receiving':'mixture';
    render(`Added ${waterIncrement} mL. The ${vessel} beaker now holds ${state.waterMl} mL of water. ${result}`);
  });
  sceneGesture([70, 95, 600, 247], 'Tap the funnel to filter or the receiving beaker to evaporate. Use Add water to dilute the mixture or filtrate.', (x,y,start)=>{
    if(!start)return false;
    x=360+(x-360)/.87; y=334+(y-334)/.87;
    if(Math.abs(x-420)<66 && y>=140 && y<186)filter.click();
    else if(Math.abs(x-166)<76 && y>=180 && (!state.sandCollected || state.saltCollected))addWater.click();
    else if(Math.abs(x-(420+142*receiverAside))<76 && y>=186)evaporate.click();
    return false;
  });
  $('#mixture-reset').addEventListener('click', () => {
    cancelAnimationFrame(frame); heating=false; filterProgress=null; receiverAside=0; frame=0;
    state = {...initialState};
    render('Choose a separation method to begin.');
  });
  const redraw = () => render();
  mountGalleryView('separate-a-mixture', redraw);
  const releaseImages=watchImages([labPhotos.glassware,labPhotos.sand],redraw);
  render();
  return () => {cancelAnimationFrame(frame);releaseImages();};
}
