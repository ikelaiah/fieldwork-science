// The same panorama supplies the distant view and the PBR reflections.
// Load it only while its bench is open, including when entering from an offline deep link.
function setBenchEnvironment(ui, r, panorama, surfaceColour) {
  const image = loadImage('environments/' + panorama + '.webp');
  const environment = new THREE.Texture(image);
  environment.mapping = THREE.EquirectangularReflectionMapping;
  environment.colorSpace = THREE.SRGBColorSpace;
  function install() {
    environment.needsUpdate = true;
    r.scene.background = r.scene.environment = environment;
    r.scene.backgroundBlurriness = .045;
    r.scene.backgroundIntensity = .85;
  }
  function loaded() { install(); ui.redraw(); }
  if (hasImage(image)) install();
  else image.addEventListener('load', loaded, {once:true});

  r.box(0, -.50, 0, 8.4, .18, 4.2, surfaceColour, {roughness:.76, bevel:.035});
  const contact = r.shadow(0, 0, 5.4, 3.65);
  contact.position.y = -.405;
  return () => {
    image.removeEventListener('load', loaded);
    environment.dispose();
  };
}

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
  const orbit = ui.range('solar-orbit', 'Camera orbit (°)', -22, 22, 0);
  const height = ui.range('solar-height', 'Camera elevation (°)', 6, 24, 10);
  ui.button('Reset camera', () => {
    orbit.value = 0;
    height.value = 10;
    ui.redraw();
  });
  let drag;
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
    const yaw = (-31 + Number(orbit.value)) * degreesToRadians;
    const pitch = Number(height.value) * degreesToRadians;
    const radius = 6.25, horizontal = radius * Math.cos(pitch);
    r.aim([horizontal*Math.sin(yaw), 1.23+radius*Math.sin(pitch), horizontal*Math.cos(yaw)], [0,1.23,0]);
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
  }, pointer(x,y,start) {
    if(start){drag={x,y,yaw:Number(orbit.value),pitch:Number(height.value)};return;}
    orbit.value = drag.yaw - (x-drag.x)*.19;
    height.value = drag.pitch + (y-drag.y)*.11;
    ui.redraw();
  }, dispose};
}

function buoyancyTank(ui) {
  const r = rigTools(ui);
  const dispose = setBenchEnvironment(ui, r, 'workshop', 0x7f8882);
  const view = ui.select('tank-camera', 'Tank camera', ['Eye level', 'Orbit']);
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
  }, dispose};
}

function motionTrack(ui) {
  const r = rigTools(ui);
  const halfTrack = 3.25;
  buildTrolleyRail(r, {start: -halfTrack, step: halfTrack/20, count: 41});
  const cart = buildTrackTrolley(r, 0x358785);
  // Parallel projection keeps a cart's centre aligned with the ruler at the front of the rail.
  const halfHeight = 4.0 * ui.h/ui.w;
  const camera = new THREE.OrthographicCamera(-4,4,halfHeight,-halfHeight,.05,20);
  camera.position.set(0,1.25,4);
  camera.lookAt(0,.18,0);
  camera.updateMatrixWorld();
  return {paint(ctx, s) {
    const limit = motionTrackLimit(s);
    cart.position.x = motionAt(s, s.time).position / limit * halfTrack;
    r.draw(ctx,0,0,camera);
    for (const fraction of [-1, -.5, 0, .5, 1]) {
      const mark = new THREE.Vector3(fraction * halfTrack, -.06, .73).project(camera);
      textAt(ctx, fmt(fraction * limit) + ' m', (1+mark.x)*ui.w/2, (1-mark.y)*ui.h/2+10, '#fff7df', 14, 'center');
    }
  }};
}

function pendulumRig(ui) {
  const r = rigTools(ui);
  const view = ui.select('pendulum-camera', 'Stand camera', ['Side-on', 'Angled']);
  const pivot = [0, 3.12, .22];
  r.plinth(2.35, 1.6);
  r.box(-.63, .07, 0, .78, .2, 1.18, 0x42565a, r.steel);
  r.rod([-.65, .16, 0], [-.65, 3.3, 0], .055, 0xb5bfc4, r.steel);
  r.rod([-.7, 3.12, 0], [0, 3.12, 0], .045, 0xb8c1c5, r.steel);
  r.rod([0, 3.12, 0], pivot, .055, 0xb89659, r.brass);
  const cord = r.rod([0,0,0], [0,1,0], .009, 0xf3e6ce);
  const bob = r.ell(0,0,0,.125,.125,.125,0xac8c50,r.brass);
  r.box(0, .018, .22, .022, .04, .52, 0xe0c895);
  let dragging=false;
  return {paint(ctx, {length, elapsed}) {
    r.aim(view.value === 'Side-on' ? [0,1.65,6.1] : [2.2,2.2,5.7], [0,1.65,0]);
    const angle = pendulumAngle(length, elapsed), reach = length * 2.12;
    bob.position.set(reach*Math.sin(angle), pivot[1]-reach*Math.cos(angle), pivot[2]);
    cord.position.set(bob.position.x/2, (pivot[1]+bob.position.y)/2, pivot[2]);
    cord.rotation.z = angle;
    cord.scale.y = reach;
    r.draw(ctx);
    const [px,py] = r.project(pivot), [bx,by] = r.project(bob.position.toArray());
    const offset = 22;
    line(ctx,px+offset,py,bx+offset,by,'#f8d888',1.3);
    for (const [x,y] of [[px,py],[bx,by]]) line(ctx,x+offset-4,y,x+offset+4,y,'#f8d888',1.5);
    r.tag(ctx, [bob.position.x+.48,(bob.position.y+pivot[1])/2,.22], length.toFixed(2)+' m');
    textAt(ctx, elapsed.toFixed(2)+' s', 18, 25, '#fff7dd', 17);
  },pointer(x,y,start){
    if(start)dragging=Boolean(r.pick(x,y,[bob]));
    if(!dragging || $('#pendulum-length').disabled)return;
    const angle=pendulumAngle(1,0);
    const projectedY=length=>r.project([pivot[0]+2.12*length*Math.sin(angle),
      pivot[1]-2.12*length*Math.cos(angle),pivot[2]])[1];
    let low=.25,high=1.25;
    for(let i=0;i<8;i++){
      const mid=(low+high)/2;
      if(projectedY(mid)<y)low=mid;else high=mid;
    }
    gallerySet('pendulum-length',Math.round((low+high)*10)/20);
  }};
}
