const generatorArea = .02;

function generatorReadings(turns, field, rotation, angle) {
  const phase = angle * Math.PI / 180;
  const peak = turns * field * generatorArea * 2 * Math.PI * rotation;
  return {
    flux: field * generatorArea * Math.cos(phase),
    emf: peak * Math.sin(phase),
    peak
  };
}

function metalsGradient(ctx, startX, endX, colours) {
  const gradient = ctx.createLinearGradient(startX, 0, endX, 0);
  colours.forEach((colour, index) => gradient.addColorStop(index / (colours.length - 1), colour));
  return gradient;
}

function drawGenerator(ctx, current, generator, view) {
  const {angle, turns, field, rotation} = current;
  const {emf} = generatorReadings(turns, field, rotation, angle);
  scenePanel(ctx, '#293c49');
  fitImage(ctx, expansionAssets.bench, 0, 0, 720, 420);
  roundBox(ctx, 16, 16, 339, 388, 13, '#ebe7e1ec', '#9d8d96');
  roundBox(ctx, 368, 16, 336, 388, 13, '#fcf8f1', '#ab98a8');
  textAt(ctx, 'Alternating-current generator', 32, 46, '#3e2e44', 20);
  if(generator) {
    generator.paint(ctx,current,view);
    roundBox(ctx,16,14,335,40,7,'#24343c');
    textAt(ctx,'Rotating coil between magnetic poles',25,34,'#f1f6f5',16);
    roundBox(ctx,18,351,326,41,6,'#23323a');
    textAt(ctx,'N · red     S · blue',28,372,'#f1f5f3',13);
    textAt(ctx,formatSigned(emf)+' V',327,372,'#ffd69b',18,'right');
  } else {
  const north = metalsGradient(ctx, 40, 102, ['#733b44', '#cc7b74', '#65313f']);
  const south = metalsGradient(ctx, 265, 325, ['#355371', '#80a5bf', '#344764']);
  roundBox(ctx, 43, 136, 53, 128, 8, north, '#573743', 1.7);
  roundBox(ctx, 271, 136, 53, 128, 8, south, '#32475e', 1.7);
  textAt(ctx, 'N', 69, 199, '#ffefe8', 23, 'center', 800);
  textAt(ctx, 'S', 298, 199, '#eef9fc', 23, 'center', 800);
  for (const y of [146, 177, 209, 241]) arrow(ctx, 106, y, 260, y, '#4a798d84', 1.6, 7);
  line(ctx, 183, 112, 183, 299, '#62596f', 4);
  line(ctx, 185, 112, 185, 299, '#e7e1e0', 1.4);
  const width = 12 + 101 * Math.abs(Math.sin(angle * Math.PI / 180));
  const copper = metalsGradient(ctx, 184 - width / 2, 184 + width / 2, ['#8b482e', '#e2a070', '#a05b3c']);
  for (let i = 0; i < 4; i++) {
    roundBox(ctx, 184 - width / 2 + i * 2, 136 + i * 2, Math.max(3, width - i * 4), 126 - i * 4, 6, null, copper, 3);
  }
  const rings = ['#ae693c', '#bb835f'];
  rings.forEach((colour, index) => oval(ctx, 183, 285 + index * 11, 12, 4.2, 0, colour, '#614050', 1.3));
  textAt(ctx, `Coil normal to field: ${Math.round(angle)}°`, 34, 327, '#514259', 15);
  textAt(ctx, `Induced emf: ${formatSigned(emf)} V`, 34, 365, '#70482f', 20);

  }
  textAt(ctx, 'Flux and induced emf', 389, 46, '#49384c', 20);
  const x = a => 404 + a / 360 * 274;
  const y = relative => 202 - relative * 81;
  for (const degree of [0, 90, 180, 270, 360]) {
    line(ctx, x(degree), 116, x(degree), 286, '#c7b8c9a5');
    textAt(ctx, degree + '°', x(degree), 307, '#5c4a62', 13, 'center');
  }
  line(ctx, x(0), y(0), x(360), y(0), '#927c95', 1.5);
  const points = Array.from({length: 121}, (_, i) => i * 3);
  tracePoints(ctx, points.map(a => [a, Math.cos(a * Math.PI / 180)]), x, y, '#537f92', 2.6);
  tracePoints(ctx, points.map(a => [a, Math.sin(a * Math.PI / 180)]), x, y, '#ac6844', 2.6);
  line(ctx, x(angle), 108, x(angle), 288, '#684970', 1.15);
  circle(ctx, x(angle), y(Math.cos(angle * Math.PI / 180)), 4.8, '#537f92', '#fffcf1');
  circle(ctx, x(angle), y(Math.sin(angle * Math.PI / 180)), 4.8, '#ac6844', '#fffcf1');
  textAt(ctx, 'Relative signal levels', 393, 82, '#5d4e61', 14);
  circle(ctx, 407, 368, 4, '#537f92');
  textAt(ctx, 'Flux', 419, 368, '#53445b', 14);
  circle(ctx, 502, 368, 4, '#ac6844');
  textAt(ctx, 'Induced emf', 514, 368, '#53445b', 14);
}

function setupGenerator() {
  const ctx = sceneContext();
  simulationControls(`
    <div id="generator-camera" class="control"><label for="generator-view">View around the coil</label><input type="range" id="generator-view" min="-65" max="65" value="23"></div>
    <div class="control"><label for="generator-turns">Coil turns <output id="generator-turns-out"></output></label><input id="generator-turns" type="range" min="20" max="200" step="20" value="100"></div>
    <div class="control"><label for="generator-field">Field strength <output id="generator-field-out"></output></label><input id="generator-field" type="range" min=".1" max=".6" step=".1" value=".4"></div>
    <div class="control"><label for="generator-rate">Rotation rate <output id="generator-rate-out"></output></label><input id="generator-rate" type="range" min="1" max="8" value="2"></div>
    <div class="control"><label for="generator-angle">Angle of coil normal <output id="generator-angle-out"></output></label><input id="generator-angle" type="range" min="0" max="360" step="1" value="45"></div>
    <div class="control-rows"><button type="button" class="button primary" id="generator-play">Rotate coil</button><button type="button" class="button" id="generator-reset">Reset</button></div>`);
  const generator=makeGenerator(render),view=$('#generator-view');
  $('#generator-camera').hidden=!generator;
  view.addEventListener('input',render);
  const turns = $('#generator-turns');
  const field = $('#generator-field');
  const rotation = $('#generator-rate');
  const angle = $('#generator-angle');
  const play = $('#generator-play');
  let frame = 0;
  let last;
  let phase = +angle.value;
  const settings = () => ({turns: +turns.value, field: +field.value, rotation: +rotation.value, angle: phase});

  function render() {
    angle.value = Math.round(phase);
    const state = settings();
    const {flux, emf, peak} = generatorReadings(state.turns, state.field, state.rotation, state.angle);
    $('#generator-turns-out').textContent = state.turns;
    $('#generator-field-out').textContent = `${state.field.toFixed(1)} T`;
    $('#generator-rate-out').textContent = `${state.rotation} rev/s`;
    $('#generator-angle-out').textContent = `${Math.round(phase)}°`;
    $('#generator-rate').setAttribute('aria-valuetext', state.rotation + ' revolutions per second');
    field.setAttribute('aria-valuetext', `${state.field.toFixed(1)} tesla`);
    angle.setAttribute('aria-valuetext', `${Math.round(phase)} degrees`);
    writeMeasures([
      ['Flux per turn', `${formatSigned(flux * 1000)} mWb`],
      ['Induced emf', `${formatSigned(emf)} V`], ['Peak emf', `${peak.toFixed(2)} V`],
      ['Signal frequency', `${state.rotation} Hz`]
    ], state);
    drawGenerator(ctx, state, generator, +view.value);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = undefined;
    play.textContent = reducedMotion.matches ? 'Step 90°' : 'Rotate coil';
  }
  function animate(time) {
    if (last !== undefined) phase = (phase + (Math.min(time - last, 70) / 1000) * 360 * +rotation.value / 8) % 360;
    last = time;
    render();
    frame = requestAnimationFrame(animate);
  }
  play.addEventListener('click', () => {
    if (reducedMotion.matches) {
      phase = (phase + 90) % 360;
      render();
    } else if (frame) stop();
    else {
      play.textContent = 'Pause coil';
      frame = requestAnimationFrame(animate);
    }
  });
  for (const control of [turns, field, rotation]) control.addEventListener('input', render);
  angle.addEventListener('input', () => {
    stop();
    phase = +angle.value;
    render();
  });
  $('#generator-reset').addEventListener('click', () => {
    stop();
    view.value = view.defaultValue;
    turns.value = 100;
    field.value = .4;
    rotation.value = 2;
    phase = 45;
    render();
  });
  reducedMotion.addEventListener('change', stop);
  const orbitDrag=horizontalOrbitDrag(view, .19, render);
  let dragX, originalAngle, turningCoil;
  const hint=generator ? 'Drag the coil to turn it by hand. Drag the surrounding bench to turn the view.' : 'Drag the coil to turn it by hand. The graph tracks the same angle.';
  sceneGesture([8,55,352,318],hint,(x,y,start)=>{
    if(start)turningCoil=!generator || generator.overRotor(x-8,y-55);
    if(!turningCoil){orbitDrag(x,y,start);return;}
    if(start){stop();dragX=x;originalAngle=phase;}
    phase=(originalAngle+(x-dragX)*1.6+720)%360;
    render();
  });
  const remove = watchImages([expansionAssets.bench], render);
  stop();
  render();
  return () => {
    stop();
    remove(); generator?.dispose();
    reducedMotion.removeEventListener('change', stop);
  };
}


function makeGenerator(redraw) {
  const model=openModel(352,318,0x25343c,true);
  if(!model) return null;
  const {scene,camera,mesh,box,rod}=model;
  const disposeRoom=scenePanorama(scene,'workshop',redraw,{brightness:.7});
  box(0,-1.70,0,6,.19,4.7,0x827c70,{roughness:.72,bevel:.03});
  const rotor=new THREE.Group();
  scene.add(rotor);
  const {steel,plastic,copper,brass,rubber}=model.finishes;
  box(0,-1.52,0,3.75,.17,2.36,0x56636a,{...steel,bevel:.037});
  for(const side of [-1,1]) {
    box(side*1.35,-.12,0,.46,1.92,1,side<0?0xb64b40:0x396c96,{...plastic,bevel:.045});
    const label=document.createElement('canvas');label.width=label.height=96;
    const ink=label.getContext('2d');ink.fillStyle=side<0?'#9d3f30':'#305f85';
    ink.fillRect(0,0,96,96);ink.font='bold 67px sans-serif';ink.textAlign='center';
    ink.fillStyle='#fff3df';ink.fillText(side<0?'N':'S',48,72);
    const decal=new THREE.CanvasTexture(label);decal.colorSpace=THREE.SRGBColorSpace;
    const plate=mesh(new THREE.PlaneGeometry(.36,.36),0xffffff,{map:decal,metalness:0});
    plate.position.set(side*1.35,.06,.506);
    box(side*1.11,-.12,0,.09,1.48,.93,0xbac3c5,steel);
    box(side*1.35,-1.19,0,.35,.5,.72,0x707a80,steel);
    for(const z of [-.8,.8]) rod([side*1.5,-1.44,z],[side*1.5,-1.35,z],.075,0xc9d5d6,steel);
  }
  rod([0,-1.41,0],[0,1.25,0],.072,0xb9c5c6,steel);
  // A coil in the yz plane has its normal along the field (+x) at zero degrees.
  for(let i=0;i<7;i++) {
    const x=(i-3)*.036, z=.76, top=.79, bottom=-.71;
    const winding=[[x,top,-z],[x,top,z],[x,bottom,z],[x,bottom,-z],[x,top,-z]];
    for(let j=1;j<winding.length;j++) rod(winding[j-1],winding[j],.028,0xe79564,{...copper,roughness:.24},rotor);
  }
  for(const y of [-.94,-1.17]) {
    rod([0,y-.055,0],[0,y+.055,0],.19,0xe1b474,brass);
    box(.34,y,0,.33,.094,.135,0x353536);
  }
  rod([.55,-.94,0],[.82,-.94,.73],.027,0xd56b52,plastic);
  rod([.55,-1.17,0],[.9,-1.17,1],.027,0x5ba1c2,plastic);
  rod([0,1.23,0],[.54,1.23,0],.055,0xc9c3b8,steel,rotor);
  rod([.54,1.2,0],[.54,1.47,0],.077,0x363738,rubber,rotor);
  const fieldArrows=[];
  for (const z of [-.68,.68]) {
    const arrow=new THREE.ArrowHelper(new THREE.Vector3(1,0,0),new THREE.Vector3(-1.03,-.02,z),2.06,0x99d7e0,.13,.09);
    scene.add(arrow);
    fieldArrows.push(arrow);
  }
  const ray=new THREE.Raycaster(),rotorBounds=new THREE.Box3();
  return {...model,overRotor(x,y){
    ray.setFromCamera(new THREE.Vector2(2*x/352-1,1-2*y/318),camera);
    // Include the space inside the windings so the coil is easy to grab with a finger.
    return ray.ray.intersectsBox(rotorBounds.setFromObject(rotor).expandByScalar(.10));
  },dispose(){disposeRoom();model.dispose();},paint(ctx,state,view) {
    rotor.rotation.y=state.angle*Math.PI/180;
    const angle=view*Math.PI/180;
    camera.position.set(5.55*Math.sin(angle),2.1,5.55*Math.cos(angle));
    camera.lookAt(0,-.05,0);
    for(const a of fieldArrows) a.visible=state.field>0;
    model.draw(ctx,8,55);
  }};
}
