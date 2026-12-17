const breathSteps = [
  ['Lungs → heart', 'Oxygen enters the blood in the lungs. Blood rich in oxygen returns to the heart.'],
  ['Heart → muscles', 'The heart pumps oxygen-rich blood to the muscles, where oxygen moves into the tissues.'],
  ['Muscles → heart', 'Blood carrying less oxygen and more carbon dioxide returns to the heart.'],
  ['Heart → lungs', 'The heart pumps the blood to the lungs, where carbon dioxide can be breathed out.']
];
function drawBreathing(ctx, step, exercise, progress, inflation, inhaling) {
  scenePanel(ctx,'#182831');
  const top=65, size=303;
  ctx.save();
  ctx.beginPath();ctx.rect(8,top,322,255);ctx.clip();
  const w=size*(1+.065*inflation), h=240*(1+.09*inflation);
  fitImage(ctx,expansionAssets.lungs,170-w/2,top,w,h);
  ctx.restore();
  roundBox(ctx,8,10,322,42,7,'#263e49');
  textAt(ctx,inhaling ? 'Inhale · air moves in' : 'Exhale · air moves out',24,32,'#f4faf8',18);
  const dir=inhaling ? 1 : -1;
  // Keep the flow visible against the pale windpipe and follow the two bronchi.
  arrow(ctx,170,132-23*dir,170,132+23*dir,'#143849',3,8);
  for (const side of [-1,1]) {
    const branch = 171 + 7 * inflation;
    arrow(ctx,170+side*(23-15*dir),branch-10*dir,170+side*(23+15*dir),branch+10*dir,'#143849',3,7);
  }
  const diaphragm=288+inflation*19;
  ctx.beginPath();ctx.moveTo(92,310);ctx.quadraticCurveTo(128,diaphragm-31*(1-inflation),170,diaphragm);
  ctx.quadraticCurveTo(220,diaphragm-31*(1-inflation),248,310);
  ctx.strokeStyle='#ffdb98';ctx.lineWidth=2.5;ctx.stroke();
  textAt(ctx,'Diaphragm',20,341,'#ffdb98',16);
  textAt(ctx,inhaling?'Contracts and moves down':'Relaxes and rises',20,368,'#f0f3ef',16);

  const views=[labPhotos.airSac,labPhotos.muscle,labPhotos.heart,labPhotos.airSac];
  const headings=['At an air sac','At a working muscle','Returning to the heart','Back at the lungs'];
  const captions=[
    ['Oxygen crosses into the blood.','Oxygen-rich blood flows to the left heart.'],
    ['Oxygen leaves the blood for muscle cells.','Carbon dioxide passes back into the blood.'],
    ['Blood returns from the muscles','to the right side of the heart.'],
    ['Carbon dioxide crosses into the air sac.','Exhalation carries it out of the body.']
  ];
  fitImage(ctx,views[step],343,60,369,249);
  roundBox(ctx,343,10,369,42,7,'#263e49');
  textAt(ctx,headings[step],359,32,'#f4faf8',18);
  // Exchange at the boundary is magnified. Gas molecules and blood cells use separate tracks.
  if(step===0 || step===3) {
    const outward=step===0;
    const air=[505,159], blood=[599,242];
    const a=outward?air:blood, b=outward?blood:air;
    arrow(ctx,...a,...b,'#fff4c7',2.8,9);
    const x=a[0]+(b[0]-a[0])*progress,y=a[1]+(b[1]-a[1])*progress;
    circle(ctx,x,y,13,'#153e49','#fff4c7',1.4);
    textAt(ctx,outward?'O₂':'CO₂',x,y,'#fff',11,'center');
  }
  textAt(ctx,captions[step][0],352,338,'#f5f8f8',15);
  textAt(ctx,captions[step][1],352,368,'#c8d8dc',14);
}

function setupBreathing() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label for="activity-level">Activity level</label><select id="activity-level">
      <option value="rest">At rest</option><option value="exercise">During exercise</option></select></div>
    <div class="control-rows">
      <button class="button" type="button" id="breath-toggle">Exhale</button>
      <button class="button primary" type="button" id="blood-next">Next step</button>
      <button class="button" type="button" id="blood-play">Play flow</button>
    </div>
    <p class="feedback" id="blood-step" role="status"></p>
    <p class="hint">The rates are examples in breaths and heartbeats per minute.</p>`);
  const level = $('#activity-level');
  const flowButton = $('#blood-play');
  const feedback = $('#blood-step');
  let step = 0;
  let progress = .26;
  let frame = 0;
  let lastTime;
  const isActive = () => level.value === 'exercise';
  let inflation=1, inhaling=true, breathClock=.5;
  function draw() {
    drawBreathing(ctx,step,isActive(),progress,inflation,inhaling);
    galleryView?.paint(ctx,{step,progress,inflation,inhaling});
    $('#breath-toggle').textContent=inhaling?'Exhale':'Inhale';
  }
  $('#breath-toggle').addEventListener('click',()=>{
    pause();
    inhaling=!inhaling;
    inflation=inhaling?1:0;
    breathClock=inhaling?.5:0;
    draw();
  });

  function render(announce = true) {
    writeMeasures([
      ['Breathing rate', `${isActive() ? 28 : 12} breaths/min`],
      ['Heart rate', `${isActive() ? 130 : 70} beats/min`],
      ['Flow step', breathSteps[step][0]]
    ], {exercise: isActive()});
    if (announce) feedback.textContent = breathSteps[step][1];
    draw();
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = undefined;
    flowButton.textContent = 'Play flow';
  }
  function animate(time) {
    if (lastTime !== undefined) {
      const delta=Math.min(time-lastTime,100);
      progress+=delta/(isActive()?1300:2300);
      breathClock=(breathClock+delta*(isActive()?28:12)/60000)%1;
      inflation=(1-Math.cos(2*Math.PI*breathClock))/2;
      inhaling=breathClock<.5;
    }
    lastTime = time;
    if (progress >= 1) {
      step = (step + 1) % breathSteps.length;
      progress %= 1;
      render(false);
      feedback.textContent = breathSteps[step][1];
    } else draw();
    frame = requestAnimationFrame(animate);
  }
  function updateMotion() {
    if (reducedMotion.matches) pause();
    flowButton.hidden = reducedMotion.matches;
  }
  $('#blood-next').addEventListener('click', () => {
    pause();
    step = (step + 1) % breathSteps.length;
    progress = .26;
    render();
  });
  flowButton.addEventListener('click', () => {
    if (frame) pause();
    else {
      flowButton.textContent = 'Pause flow';
      frame = requestAnimationFrame(animate);
    }
  });
  level.addEventListener('change', () => render());
  reducedMotion.addEventListener('change', updateMotion);
  mountGalleryView('breathing-and-blood-flow',draw);
  const removeArt = watchImages([expansionAssets.lungs,labPhotos.airSac,labPhotos.muscle,labPhotos.heart],draw);
  updateMotion();
  render();
  return () => {
    pause();
    removeArt();
    reducedMotion.removeEventListener('change', updateMotion);
  };
}
