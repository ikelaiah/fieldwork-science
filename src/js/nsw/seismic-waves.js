const mantleTravel = [[10, 2.4, 4.3], [30, 6.2, 11.2], [60, 10.1, 18.4], [90, 13, 23.8], [103, 14, 25.8]];

function seismicArrivals(degrees) {
  if (degrees > 103 && degrees < 142) return {p: null, s: null, phase: 'shadow'};
  if (degrees >= 142) return {p: 19.6 + (degrees - 142) * .014, s: null, phase: 'core'};
  const index = Math.max(1, mantleTravel.findIndex(([at]) => at >= degrees));
  const [lo, pLo, sLo] = mantleTravel[index - 1];
  const [hi, pHi, sHi] = mantleTravel[index];
  const part = (degrees - lo) / (hi - lo);
  return {p: pLo + part * (pHi - pLo), s: sLo + part * (sHi - sLo), phase: 'mantle'};
}

function drawSeismic(ctx, degrees) {
  const {p, s, phase} = seismicArrivals(degrees);
  scenePanel(ctx, '#29283e', '#bcabc231');
  const cx = 212, cy = 208, radius = 149;
  textAt(ctx, 'Earth in cross-section', 24, 32, '#fff1ee', 20);
  const earthLayer = ctx.createRadialGradient(cx, cy, 30, cx, cy, radius);
  earthLayer.addColorStop(0, '#c1735d');
  earthLayer.addColorStop(1, '#745170');
  circle(ctx, cx, cy, radius, earthLayer, '#a4d0dc', 2.6);
  circle(ctx, cx, cy, radius * .546, '#cc8067', '#f0aa82', 1.8);
  ctx.drawImage(earthSectionArt(),cx-radius,cy-radius,radius*2,radius*2);

  const radians = degrees * Math.PI / 180;
  function ray(depth, color, shift = 0) {
    ctx.beginPath();
    for (let step = 0; step <= 80; step++) {
      const t = step / 80;
      const angle = -Math.PI / 2 + t * radians;
      const reach = radius * (1 - depth * Math.sin(Math.PI * t)) + shift * Math.sin(Math.PI * t);
      ctx.lineTo(cx + Math.cos(angle) * reach, cy + Math.sin(angle) * reach);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.1;
    ctx.stroke();
  }
  const depth = .45 * (degrees / 103) ** 1.28;
  if (p !== null) ray(phase === 'core' ? .52 + .40 * (degrees - 142) / 38 : depth, '#ffe6a1');
  if (s !== null) {
    ctx.setLineDash([5, 4]);
    ray(depth, '#b5e4ea', 7);
    ctx.setLineDash([]);
  }
  circle(ctx, cx, cy - radius, 6, '#f1a18a', '#fff0e5', 1.6);
  const stX = cx + Math.sin(radians) * radius;
  const stY = cy - Math.cos(radians) * radius;
  circle(ctx, stX, stY, 5.8, '#dcf3ef', '#324354', 1.5);
  textAt(ctx, 'Quake', cx - 17, cy - radius - 12, '#f4c3b8', 13, 'right');
  const labelSide = stX > 321 ? 'right' : 'left';
  textAt(ctx, 'Station', stX + (labelSide === 'left' ? 9 : -9), stY + 15, '#def4f2', 13, labelSide);
  for (const [x, label, colour] of [[28, 'Mantle', '#93637e'], [125, 'Liquid outer core', '#d99377'], [273, 'Solid inner core', '#f4bd87']]) {
    circle(ctx, x, 389, 4, colour);
    textAt(ctx, label, x + 9, 389, '#f2e4eb', 13);
  }

  roundBox(ctx, 388, 18, 314, 385, 12, '#fbf4ea', '#a794a8');
  textAt(ctx, 'Station arrivals', 406, 47, '#533c58', 21);
  textAt(ctx, `${degrees}° from the earthquake`, 407, 76, '#5d4b60', 15);
  const x = time => 413 + time / 28 * 264;
  const baseY = 202;
  line(ctx, x(0), baseY, x(28), baseY, '#9b8a9d', 1.4);
  ctx.beginPath();
  for(let i=0;i<=264;i++){
    const time=i*28/264;
    const packet=(arrival,amplitude,frequency)=>{
      if(arrival===null||time<arrival)return 0;
      const age=time-arrival;return amplitude*Math.exp(-age*1.22)*Math.sin(age*frequency)*(1-Math.exp(-age*8));
    };
    const y=baseY+packet(p,18,20)+packet(s,29,13);
    if(i)ctx.lineTo(413+i,y);else ctx.moveTo(413,y);
  }
  ctx.strokeStyle='#47626c';ctx.lineWidth=1.6;ctx.stroke();
  textAt(ctx,'Illustrative station trace',408,115,'#71616b',13);
  for (const time of [0, 7, 14, 21, 28]) {
    line(ctx, x(time), baseY - 5, x(time), baseY + 5, '#876f8c', 1.1);
    textAt(ctx, String(time), x(time), baseY + 18, '#55445c', 13, 'center');
  }
  for (const [time, label, color, above] of [[p, phase === 'core' ? 'Core P' : 'P', '#9c6630', true], [s, 'S', '#3b7482', false]]) {
    if (time === null) continue;
    line(ctx, x(time), baseY, x(time), baseY + (above ? -43 : 44), color, 2.6);
    textAt(ctx, label, x(time), baseY + (above ? -56 : 59), color, 14, 'center');
  }
  textAt(ctx, 'Travel time (min)', 544, 293, '#5d4b60', 15, 'center');
  const phrase = phase === 'shadow' ? 'Direct P and S shadow zone' : phase === 'core' ? 'Core P arrival modelled' : 'Direct mantle arrivals';
  textAt(ctx, phrase, 544, 355, '#6e4a62', 16, 'center');
}

function setupSeismic() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control" id="earth-view-control"><label for="earth-view">Earth view</label><select id="earth-view"><option value="3d">Rotating cutaway</option><option value="whole">Whole globe</option><option value="section">Cross-section and station placement</option></select></div>
    <div class="control" id="earth-turn-control"><label for="earth-turn">Rotate globe</label><input id="earth-turn" type="range" min="-180" max="180" value="30"><button class="button" type="button" id="earth-face">Face-on cutaway</button></div>
    <div class="control"><label for="seismic-angle">Station angle <output id="seismic-angle-value">60°</output></label>
      <input id="seismic-angle" type="range" min="10" max="180" value="60"></div>
    <div class="control-rows"><button class="button" type="button" data-station="60">60°</button>
      <button class="button" type="button" data-station="120">120°</button>
      <button class="button" type="button" data-station="155">155°</button></div>
    <p class="feedback" id="seismic-note" role="status"></p>
    <p class="hint">The angle is measured at Earth’s centre, between the earthquake and the station.</p>`);
  const station = $('#seismic-angle');
  const earth=makeEarthCutaway(),view=$('#earth-view'), turn=$('#earth-turn');
  if(!earth){view.value='section';$('#earth-view-control').hidden=true;}
  let dragX,dragAngle;
  view.addEventListener('change',render);
  turn.addEventListener('input',render);
  $('#earth-face').addEventListener('click',()=>{turn.value=0;view.value='3d';render();});
  function render() {
    const degrees = +station.value;
    const {p, s, phase} = seismicArrivals(degrees);
    $('#seismic-angle-value').textContent = `${degrees}°`;
    station.setAttribute('aria-valuetext', `${degrees} degrees`);
    writeMeasures([
      ['Station angle', `${degrees}°`], [phase === 'core' ? 'Core P arrival' : 'Direct P arrival', p === null ? 'In shadow' : `~${p.toFixed(1)} min`],
      ['Direct S arrival', s === null ? 'In shadow' : `~${s.toFixed(1)} min`]
    ]);
    $('#seismic-note').textContent = phase === 'shadow'
      ? 'This station lies in both shadow zones for the arrivals shown.'
      : phase === 'core' ? 'At this distance, P waves refracted through the core can arrive. Direct S waves are blocked by the liquid outer core.'
        : 'Both direct arrivals travel through the mantle. The faster P wave arrives first.';
    drawSeismic(ctx, degrees);
    const spatial=earth && view.value!=='section';
    $('#earth-turn-control').hidden=!spatial;
    if(spatial) {
      earth.paint(ctx,degrees,+turn.value,view.value==='whole');
      roundBox(ctx,0,0,385,36,0,'#1a2937');
      textAt(ctx,view.value==='whole'?'Whole Earth':'Earth cutaway',16,19,'#f4f5f6',17);
      textAt(ctx,'Quake',174,19,'#ffae96',13);
      textAt(ctx,'Station',235,19,'#78e6e9',13);
      ctx.fillStyle='#1a2937';ctx.fillRect(0,381,385,39);
      if(view.value==='whole'){textAt(ctx,'Rotate to inspect both hemispheres',18,397,'#c0dbe8',14);return;}
      textAt(ctx,'Mantle',18,397,'#efb592',13);
      textAt(ctx,'Liquid outer core',103,397,'#fac477',13);
      textAt(ctx,'Solid inner core',244,397,'#ffe8a3',13);
    }
  }
  sceneGesture([14, 38, 362, 338], 'Drag the cutaway to rotate Earth. In cross-section view, drag the station along the right-hand rim.', (x, y, start) => {
    if(earth && view.value!=='section') {
      if(start){dragX=x;dragAngle=+turn.value;}
      turn.value=dragAngle+(x-dragX)*.85;
      render();return;
    }
    if (start && Math.abs(Math.hypot(x - 212, y - 208) - 149) > 32) return false;
    station.value = Math.round(Math.atan2(Math.max(0, x - 212), 208 - y) * 180 / Math.PI);
    render();
  });
  station.addEventListener('input', render);
  for (const button of $('#controls').querySelectorAll('[data-station]')) {
    button.addEventListener('click', () => {
      station.value = button.dataset.station;
      render();
    });
  }
  const releaseMap=watchImages([labPhotos.earthMap],render);
  render();
  return ()=>{releaseMap();earth?.dispose();};
}


// These colours identify the layers in a model section. They are illustrative.
let cachedSection;
function earthSectionArt(){
  if(cachedSection)return cachedSection;
  const tile=document.createElement('canvas');tile.width=tile.height=384;
  const g=tile.getContext('2d'),im=g.createImageData(384,384);
  let seed=81;
  for(let y=0;y<384;y++)for(let x=0;x<384;x++){
    const dx=(x-191.5)/191.5,dy=(y-191.5)/191.5,r=Math.hypot(dx,dy);
    if(r>1)continue;
    const a=Math.atan2(dy,dx),noise=((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)-.5;
    let shade,base;
    if(r<.19){base=[252,207,127];shade=1.10-r*.6+.025*Math.sin(dx*130+dy*26);}
    else if(r<.546){base=[237,151,70];shade=1.12-.42*r+.034*Math.sin(23*r+2*Math.sin(4*a+r*12));}
    else if(r<.981){base=[178,103,74];shade=1.52-.67*r+.061*Math.sin(dy*19+2.7*Math.sin(dx*7)+a*.6)+.037*Math.sin(dx*28-dy*16);}
    else {base=[123,108,86];shade=.95+.1*Math.sin(a*24);}
    shade+=noise*.059+Math.exp(-Math.abs(r-.546)*160)*.21+Math.exp(-Math.abs(r-.19)*155)*.18-.048*dx;
    const i=4*(384*y+x);for(let j=0;j<3;j++)im.data[i+j]=base[j]*shade;im.data[i+3]=255;
  }
  g.putImageData(im,0,0);cachedSection=tile;return tile;
}
function eclipseObserver(ctx,x,y,r,s){
  const dx=s.offset*r,dy=s.miss*r,R=s.mode?r*umbraToMoon:r*s.size,mx=x+dx,my=y+dy;
  ctx.save();
  if(s.mode){
    moonDisc(ctx,mx,my,r,Math.PI);
    ctx.beginPath();ctx.arc(mx,my,r,0,2*Math.PI);ctx.clip();
    const shade=ctx.createRadialGradient(x,y,0,x,y,R*1.22);
    shade.addColorStop(0,'#501f1bbe');shade.addColorStop(.59,'#7e382ac2');
    shade.addColorStop(.8,'#ad5a3bc4');shade.addColorStop(.83,'#632c2963');shade.addColorStop(1,'#25263500');
    ctx.fillStyle=shade;ctx.fillRect(mx-r,my-r,2*r,2*r);
  }else{
    const fraction=discOverlap(r,R,Math.hypot(dx,dy))/(Math.PI*r*r);
    if(fraction>.86){
      const cor=ctx.createRadialGradient(x,y,.96*r,x,y,2.25*r);
      cor.addColorStop(0,'#fff9e7');cor.addColorStop(.10,'#cedbe5aa');cor.addColorStop(.42,'#8bacc439');cor.addColorStop(1,'#8298b200');
      ctx.save();ctx.globalAlpha=smoothInterval((fraction-.86)/.14);ctx.translate(x,y);ctx.scale(1.2,.93);ctx.translate(-x,-y);
      circle(ctx,x,y,2.25*r,cor);ctx.restore();
    }
    ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.clip();sunDisc(ctx,x,y,r);ctx.restore();
    // The foreground Moon is detectable as a silhouette across the Sun or corona.
    circle(ctx,mx,my,R,'#0b1420');
  }
  ctx.restore();
}

function makeEarthCutaway() {
  const model=openModel(380,356,0x1a2937);
  if(!model) return null;
  const {mesh,point,camera,scene}=model;
  const sky=document.createElement('canvas');sky.width=380;sky.height=356;
  const ink=sky.getContext('2d'),shade=ink.createRadialGradient(143,130,25,168,171,250);
  shade.addColorStop(0,'#233846');shade.addColorStop(1,'#091421');ink.fillStyle=shade;ink.fillRect(0,0,380,356);
  stars(ink,380,356,94);
  const backdrop=new THREE.CanvasTexture(sky);backdrop.colorSpace=THREE.SRGBColorSpace;scene.background=backdrop;
  const globe=new THREE.Group();
  scene.add(globe);
  const worldTexture=new THREE.Texture(labPhotos.earthMap);
  worldTexture.colorSpace=THREE.SRGBColorSpace;
  if(hasImage(labPhotos.earthMap)) worldTexture.needsUpdate=true;
  const loaded=()=>{worldTexture.needsUpdate=true;};
  labPhotos.earthMap.addEventListener('load',loaded);
  // Keep full-globe longitude coordinates on the retained half of the surface.
  const shell=new THREE.SphereGeometry(1,80,56,Math.PI,Math.PI);
  const uv=shell.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,.5+uv.getX(i)*.5);
  mesh(shell,0xffffff,{map:worldTexture,roughness:.83},globe);
  const cover=mesh(new THREE.SphereGeometry(1,80,56,0,Math.PI),0xffffff,{map:worldTexture,roughness:.83},globe);
  const frontUV=cover.geometry.attributes.uv;
  for(let i=0;i<frontUV.count;i++)frontUV.setX(i,frontUV.getX(i)*.5);
  const cutTexture=new THREE.CanvasTexture(earthSectionArt());cutTexture.colorSpace=THREE.SRGBColorSpace;
  const face=mesh(new THREE.CircleGeometry(1,128),0xffffff,{map:cutTexture,roughness:.86},globe);face.position.z=.002;
  const magnet=point(0,1,.022,.034,0xfd8266);
  const receiver=point(0,1,.025,.036,0x5ccddd);
  globe.add(magnet,receiver);
  const rays=[];
  let priorAngle;
  function paths(degrees) {
    for(const ray of rays) {globe.remove(ray); ray.geometry.dispose();ray.material.dispose();}
    rays.length=0;
    const {p,s,phase}=seismicArrivals(degrees), rad=degrees*Math.PI/180;
    receiver.position.set(Math.sin(rad),Math.cos(rad),.025);
    const depth=phase==='core'?.52+.40*(degrees-142)/38:.45*(degrees/103)**1.28;
    for(const [time,colour,offset] of [[p,0xfff1ac,0],[s,0x77efff,.044]]) {
      if(time===null)continue;
      const points=[];
      for(let i=0;i<=48;i++) {
        const t=i/48,r=1-(depth-offset)*Math.sin(Math.PI*t);
        points.push(new THREE.Vector3(r*Math.sin(rad*t),r*Math.cos(rad*t),.018));
      }
      rays.push(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),48,.009,6,false),colour,{emissive:colour,emissiveIntensity:.28},globe));
    }
  }
  camera.position.set(0,.01,3.65);
  camera.lookAt(0,0,0);
  return {...model,paint(ctx,degrees,rotation,whole) {
    cover.visible=whole;
    if(priorAngle!==degrees){paths(degrees);priorAngle=degrees;}
    globe.rotation.y=rotation*Math.PI/180;
    model.draw(ctx,4,34);
  }, dispose() {backdrop.dispose();labPhotos.earthMap.removeEventListener('load',loaded);model.dispose();}};
}
