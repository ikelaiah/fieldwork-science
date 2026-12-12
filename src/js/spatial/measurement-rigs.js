function solarCellFinish() {
  const cell = document.createElement('canvas');
  cell.width = cell.height = 128;
  const ink = cell.getContext('2d');
  ink.fillStyle = '#183658';
  ink.fillRect(0,0,128,128);
  ink.fillStyle = '#677e95';
  for(let x=3; x<128; x+=7) ink.fillRect(x,0,1,128);
  ink.fillStyle = '#b3bdc4';
  for(const y of [32,96]) ink.fillRect(0,y,128,2);
  const map = new THREE.CanvasTexture(cell);
  map.colorSpace = THREE.SRGBColorSpace;
  return {map, roughness:.13, metalness:.39, envMapIntensity:1.45};
}

function solarPanelRig(ui) {
  const r = rigTools(ui);
  const dispose = setBenchEnvironment(ui, r, 'hillside', 0x958369);
  const camera = benchOrbit(ui, r, 'solar', {
    target:[0,1.23,0], radius:6.25, heading:-31, minPitch:6, maxPitch:24, initialPitch:10
  });
  r.plinth(3.6, 2.6);
  r.box(0, .06, 0, 1.65, .16, 1.2, 0x707c79, r.steel);
  for (const z of [-.55, .55]) {
    r.rod([0, .13, z], [0, 1.32, z], .085, 0xc4cdd0, r.steel);
  }
  const panel = r.group();
  panel.position.y = 1.32;
  r.rod([0, 1.32, -.76], [0, 1.32, .76], .105, 0xa48a5f, r.brass);
  r.box(0, .08, 0, 2.25, .13, 1.36, 0xb5c0c5, {...r.steel, bevel: .03}, panel);
  const cellFinish = solarCellFinish();
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      r.box((col - 2.5) * .36, .155, (row - 1) * .43, .347, .025, .414,
        0xffffff, cellFinish, panel);
    }
  }
  return {paint(ctx, s) {
    camera.aim();
    panel.rotation.z = s.tilt * degreesToRadians;
    panel.updateMatrixWorld();
    const sunAngle = s.elevation * degreesToRadians;
    const towardSun = new THREE.Vector3(-Math.cos(sunAngle), Math.sin(sunAngle), 0);
    r.keyLight.position.copy(towardSun).multiplyScalar(6);
    r.keyLight.intensity = 2.5 * s.irradiance / 1000;
    r.draw(ctx);
    ctx.save();
    ctx.shadowColor='#18282d';
    ctx.shadowBlur=3;
    for (const offset of [-.74, 0, .74]) {
      const end = panel.localToWorld(new THREE.Vector3(offset, .18, 0));
      const start = end.clone().addScaledVector(towardSun, .88);
      arrow(ctx, ...r.project(start.toArray()), ...r.project(end.toArray()), '#ffce75', 2, 6);
    }
    const normalEnd = panel.localToWorld(new THREE.Vector3(0, 1.35, 0));
    const centre = panel.localToWorld(new THREE.Vector3(0, .18, 0));
    ctx.setLineDash([4, 4]);
    line(ctx, ...r.project(centre.toArray()), ...r.project(normalEnd.toArray()), '#d2fff0', 1.8);
    ctx.restore();
  }, pointer:camera.pointer, dispose};
}

function buoyancyTank(ui) {
  const r = rigTools(ui);
  const dispose = setBenchEnvironment(ui, r, 'workshop', 0x7f8882);
  const view = ui.select('tank-camera', 'Tank camera', ['Eye level', 'Orbit'], () => {
    ui.enablePointer(view.value === 'Orbit');
    ui.redraw();
  });
  ui.enablePointer(false);
  const turn = ui.range('tank-turn', 'Orbit angle (°)', -35, 35, 15);
  const waterY = 1.62, side = .78;
  r.plinth(3.6, 2.35);
  r.box(0, .025, 0, 2.84, .12, 1.72, 0x68797a, r.steel);
  for (const z of [-.81, .81]) r.box(0, 1.18, z, 2.8, 2.22, .025, 0xd4edec, r.glass);
  for (const x of [-1.4, 1.4]) {
    r.box(x, 1.18, 0, .025, 2.22, 1.64, 0xd4edec, r.glass);
    for (const z of [-.81, .81]) r.rod([x, .08, z], [x, 2.29, z], .014, 0xaccccb, r.steel);
  }
  r.box(0, (.09 + waterY)/2, 0, 2.77, waterY - .09, 1.59, 0x418fae,
    {transparent: true, opacity: .39, depthWrite: false, roughness: .15});
  const surface = r.mesh(new THREE.PlaneGeometry(2.77,1.59),0xaed5dd,
    {...r.glass, roughness:.09, opacity:.07});
  surface.rotation.x = -Math.PI/2;
  surface.position.y = waterY + .001;
  r.rod([-1.38, waterY, .8], [1.38, waterY, .8], .009, 0xaddfe4);
  const specimen = r.box(0, 0, 0, side, side, side, 0xc69357, {...r.plastic, bevel: .012});
  return {paint(ctx, s) {
    const {submerged, outcome} = buoyancyState(s.block, s.liquid);
    specimen.position.y = outcome === 'Floating' ? waterY + side * (.5 - submerged)
      : outcome === 'Suspended' ? waterY - .65 : .55;
    const orbit = view.value === 'Orbit';
    turn.disabled = !orbit;
    const angle = orbit ? Number(turn.value) * Math.PI / 180 : 0;
    r.aim([5.5*Math.sin(angle), orbit ? 2.95 : waterY, 5.5*Math.cos(angle)], [0, 1.18, 0]);
    r.draw(ctx);
    r.tag(ctx, [0, .19, .82], fmt(submerged * 100, 1) + '% submerged');
  }, pointer:horizontalOrbitDrag(turn, .19, ui.redraw), dispose};
}

function motionTrack(ui) {
  const r = rigTools(ui);
  const halfTrack = 3.25;
  const dispose=setBenchEnvironment(ui,r,'workshop',0x807c71,9.5,3.4,{brightness:.62});
  const view=ui.select('track-view','Track view',['Calibrated side','Inspect track']);
  const orbit=benchOrbit(ui,r,'track',{target:[0,.18,0],radius:6,heading:0,minPitch:8,maxPitch:17,initialPitch:12,limit:10});
  buildTrolleyRail(r, {start: -halfTrack, step: halfTrack/20, count: 41});
  const cart = buildTrackTrolley(r, 0x358785);
  // Parallel projection keeps a cart's centre aligned with the ruler at the front of the rail.
  const halfHeight = 4.0 * ui.h/ui.w;
  const camera = new THREE.OrthographicCamera(-4,4,halfHeight,-halfHeight,.05,20);
  return {dispose,pointer:orbit.pointer,paint(ctx, s) {
    const inspect=view.value==='Inspect track';
    orbit.enable(inspect);
    if(inspect){orbit.aim();camera.position.copy(r.camera.position);camera.quaternion.copy(r.camera.quaternion);}
    else {camera.position.set(0,1.25,4);camera.lookAt(0,.18,0);}
    camera.updateMatrixWorld();
    const limit = motionTrackLimit(s);
    cart.position.x = motionAt(s, s.time).position / limit * halfTrack;
    r.draw(ctx,0,0,camera);
    const marker=new THREE.Vector3(cart.position.x,.08,.58).project(camera);
    const mx=(1+marker.x)*ui.w/2,my=(1-marker.y)*ui.h/2;
    line(ctx,mx,my-5,mx,my+4,'#fff1be',3);
    for (const fraction of [-1, -.5, 0, .5, 1]) {
      const mark = new THREE.Vector3(fraction * halfTrack, -.06, .73).project(camera);
      const x=(1+mark.x)*ui.w/2,y=Math.min(ui.h-9,(1-mark.y)*ui.h/2+10);
      const label=fmt(fraction*limit)+' m',width=label.length*8+10;
      roundBox(ctx,x-width/2,y-9,width,18,3,'#203137eb');textAt(ctx,label,x,y,'#fff7df',13,'center');
    }
  }};
}

function buildPendulumStand(r) {
  const steel = {...r.steel, roughness:.29, envMapIntensity:1.45};
  const brass = {...r.brass, roughness:.17, envMapIntensity:1.7};
  const pivot = [0, 3.12, .22];
  const unitsPerMetre = 2.12;
  r.plinth(2.35, 1.6);
  r.box(-.63, .065, 0, .78, .225, 1.18, 0x42565a, {...steel, bevel:.035});
  r.rod([-.65, .16, 0], [-.65, 3.3, 0], .055, 0xb5bfc4, steel);
  r.rod([-.7, 3.12, 0], [0, 3.12, 0], .045, 0xb8c1c5, steel);
  r.cyl(-.65,3.12,0,.095,.095,.19,0x9ca7aa,steel);
  r.rod([-.65,3.12,.06],[-.65,3.12,.15],.045,0xc1a16a,brass);
  r.rod([0, 3.12, 0], pivot, .055, 0xb89659, brass);
  r.cyl(-.65,.21,0,.10,.115,.12,0x727c7f,steel);
  for (const z of [-.44,.44]) r.cyl(-.44,.19,z,.043,.043,.024,0xbfc5c6,steel);
  r.rod([-.65,3.02,.16],[-.65,3.22,.16],.018,0xc6ccd1,steel);

  const hanger = r.group();
  hanger.position.set(...pivot);
  const bobRadius = .15;
  const bobAssembly = new THREE.Group();
  hanger.add(bobAssembly);
  r.ell(0,0,0,bobRadius,bobRadius,bobRadius,0xd6a246,brass,bobAssembly);
  r.cyl(0,.15,0,.043,.057,.048,0xbc904d,brass,bobAssembly);
  const eye = r.mesh(new THREE.TorusGeometry(.033,.009,12,32),0xc8a76e,brass,bobAssembly);
  eye.position.y = .197;
  const cord = r.cyl(0,0,0,.008,.008,1,0xe2d2af,{roughness:.95},hanger);
  r.box(0, .018, .22, .022, .04, .52, 0xe0c895);
  function positionAtAngle(length, angle) {
    const reach = length * unitsPerMetre;
    return [pivot[0]+reach*Math.sin(angle),pivot[1]-reach*Math.cos(angle),pivot[2]];
  }
  function bobPoint(length, elapsed) {
    return positionAtAngle(length,pendulumAngle(length,elapsed));
  }
  function drawPath(ctx, length) {
    drawPendulumPath(ctx, angle => r.project(positionAtAngle(length,angle)));
  }
  function swing(length, elapsed) {
    const reach = length * unitsPerMetre;
    hanger.rotation.z = pendulumAngle(length,elapsed);
    bobAssembly.position.y = -reach;
    cord.scale.y = reach - .23;
    cord.position.y = -cord.scale.y / 2;
  }
  return {pivot,bobPoint,swing,drawPath};
}

function pendulumRig(ui) {
  const r = rigTools(ui);
  const dispose = setBenchEnvironment(ui, r, 'workshop', 0x837e72, 5.6, 3.3);
  const stand = buildPendulumStand(r);
  const orbit = ui.range('pendulum-orbit', 'Camera orbit (°)', -25, 25, 0);
  const elevation = ui.range('pendulum-elevation', 'Camera elevation (°)', 0, 12, 0);
  ui.button('Return to side-on', () => {
    orbit.value = elevation.value = 0;
    ui.redraw();
  });
  let cameraDrag, grabOffsetY;
  function restingBobY(length) {
    return r.project(stand.bobPoint(length,0))[1];
  }
  return {paint(ctx, {length, elapsed}) {
    const yaw = Number(orbit.value)*degreesToRadians, pitch = Number(elevation.value)*degreesToRadians;
    const radius = 6.65, horizontal = radius*Math.cos(pitch), targetY = 1.54;
    r.aim([horizontal*Math.sin(yaw),targetY+radius*Math.sin(pitch),horizontal*Math.cos(yaw)],[0,targetY,0]);
    stand.swing(length,elapsed);
    r.draw(ctx);
    stand.drawPath(ctx,length);
    const bob = stand.bobPoint(length,elapsed);
    const [px,py] = r.project(stand.pivot), [bx,by] = r.project(bob);
    const offset = 22;
    ctx.save();ctx.shadowColor='#29343b';ctx.shadowBlur=3;
    line(ctx,px+offset,py,bx+offset,by,'#f8d888',1.3);
    for (const [x,y] of [[px,py],[bx,by]]) line(ctx,x+offset-4,y,x+offset+4,y,'#f8d888',1.5);
    ctx.restore();
    r.tag(ctx, [bob[0]+.48,(bob[1]+stand.pivot[1])/2,.22], length.toFixed(2)+' m');
    roundBox(ctx,9,12,80,26,5,'#183039ed');
    textAt(ctx, elapsed.toFixed(2)+' s', 18, 25, '#fff7dd', 17);
  },pointer(x,y,start){
    if(start){
      const [bx,by] = r.project(stand.bobPoint(ui.state.length,ui.state.elapsed));
      if(Math.hypot(x-bx,y-by) <= 22){
        cameraDrag = null;
        grabOffsetY = y-restingBobY(ui.state.length);
      }else{
        cameraDrag = {x,y,yaw:Number(orbit.value),pitch:Number(elevation.value)};
      }
      return;
    }
    if(cameraDrag){
      orbit.value = draggedCameraYaw(cameraDrag.yaw, x-cameraDrag.x, .20);
      elevation.value = cameraDrag.pitch+(y-cameraDrag.y)*.12;
      ui.redraw();
      return;
    }
    if($('#pendulum-length').disabled)return;
    let low=.25,high=1.25;
    for(let i=0;i<8;i++){
      const mid=(low+high)/2;
      if(restingBobY(mid)<y-grabOffsetY)low=mid;else high=mid;
    }
    gallerySet('pendulum-length',Math.round((low+high)*10)/20);
  },dispose};
}
