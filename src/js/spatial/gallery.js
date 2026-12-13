// The original measurement view remains available for every spatial instrument.
let galleryView=null;
const galleryScenes={
  'friction-sled':[335,420,frictionSledRig,'Friction bench','Turn the bench to inspect the load, track and force meter.'],
  'erosion-trays':[335,420,erosionTrayRig,'Rainfall tray','Inspect the ground cover, slope and runoff jar.'],
  'flower-visit':[335,420,flowerSectionRig,'Flower cutaway','Rotate the open flower to inspect its pollen-bearing and pollen-receiving structures.'],
  'outcrop-events':[335,420,outcropBlockRig,'Rock exposure','Trace the marker bed across the fault. Use the section to inspect the intersection.'],
  'double-slit':[335,420,doubleSlitRig,'Optical rail','Inspect the slits and screen distance. Use the face-on ruler alongside to measure fringe spacing.'],
  'unknown-density':[335,420,unknownBalanceRig,'Density bench','Inspect the tray and cylinder, or select the eye-level meniscus view.'],
  'where-did-mass-go':[335,420,conservationBalance,'Reaction balance','Follow the tube to the gas collector. The brass outline marks the weighing boundary.'],
  'sydney-seasons':[335,420,seasonsGlobe,'Sun and Earth','Compare the fixed spin axis with incoming sunlight. Choose a globe close-up to inspect the sites.'],
  'plate-boundary-evidence':[335,420,seismicTransectRig,'Earthquake cutaway','Orbit the event cloud. The translucent plane marks the section shown alongside.'],
  'lens-image-bench':[335,420,focusRailRig,'Optical rail','Move the screen and compare the projected arrow with the side-on ray diagram.'],
  'trapped-air':[335,420,airSyringeRig,'Pressure bench','Inspect the gas-facing piston edge and compare the absolute pressure with the graph.'],
  'paper-chromatography':[335,420,inkChamber,'Developing chamber','Orbit the glass chamber and measure the three ink lanes on the scale.'],
  'balance-a-lever':[335,420,leverStand,'Lever stand','Inspect the pivot and hanging loads. Compare their turning moments.'],
  'springs-and-elastic-limits':[335,420,springStand,'Spring stand','Inspect the suspended spring while loading and unloading it.'],
  'sound-in-a-resonance-tube':[335,420,resonanceColumn,'Resonance tube','Inspect the water surface that closes the air column.'],
  'mix-hot-and-cold-water':[335,420,mixingBench,'Calorimetry bench','Inspect the starting samples and the receiving cup.'],
  'leaf-water-loss':[335,420,shootPotometer,'Potometer','Follow the bubble in the capillary and measure displacement on the adjacent scale.'],
  'school-shade-survey':[335,420,shadeSurveyRig,'Field survey','Inspect the two shadows from a limited range of viewpoints.'],
  'solar-panel-angle':[326,315,solarPanelRig,'Hinged solar panel','Drag the panel view or use the camera sliders to look around. The dashed line is perpendicular to the panel.',22,86],
  'float-or-sink':[360,304,buoyancyTank,'Density tank','Choose Orbit under Tank camera, then drag to turn the tank. Choose Eye level to compare the block with the waterline.',24,86],
  'motion-graphs-track':[680,112,motionTrack,'Trolley track','Choose Inspect track under Track view, then drag to orbit. Use Calibrated side to read the ruler.',20,81],
  'materials-test-bench':[393,295,materialsRig,'Specimen bench','Drag the bench view or use the camera sliders to see where the probe tips touch the sample or enter the liquid.',16,59],
  'pendulum-data-lab':[316,420,pendulumRig,'Pendulum stand','Drag the bob up or down to set the length. Drag elsewhere on the stand view to orbit, or use the camera sliders.'],
  'separate-a-mixture':[720,420,separationRig,'Filtration bench','Predict which solid the paper will retain. Drag to look around or choose a close-up. Compare the collected masses after evaporation.'],
  'seedling-light-trial':[720,420,nurseryRig,'Greenhouse bench','Drag to turn the bench or choose a plant close-up to inspect the leaves.'],
  'water-phase-window':[355,420,phaseBench,'Glass beaker','Inspect the beaker alongside the particle model as you change the energy.'],
  'reaction-rates':[325,420,reactionBeaker,'Reaction beaker','Drag to look around the beaker. Compare the bubbles with the slope of the gas-volume graph.'],
  'prism-table':[720,420,opticsBench,'Optical bench','Drag the prism to vary incidence, the screen to intercept the light, or the surrounding bench to look around.'],
  'circuits-lab':[720,420,electricBench,'Circuit bench','Tap a probe or its cable, then a brass terminal. Tap the switch to operate it. Drag to turn the bench.'],
  'circuit-service':[720,420,electricBench,'Service bench','Tap a load or fuse to measure voltage. Tap a lead to inspect it, or the switch to test the fuse. Drag to turn the bench.'],
  'projection-workshop':[376,420,blockStudio,'Construction table','Tap a block or tile to build. Drag to turn the model, then compare its top, front and side projections.'],
  'pond-watch':[720,420,pondInstrument,'Sampling station','Lower the sensor into the water and log a reading when it settles.'],
  'padding-drop':[720,420,impactRig,'Compression test','Tap to release the headform or drag to inspect the liner. Scrub the stopping interval to compare compression and speed.'],
  'shadow-alignment':[365,420,alignmentRig,'Orbital view','Drag the Moon to change alignment. Drag the sky to turn the view. Sizes and separations are exaggerated.'],
  'rock-cycle':[440,420,geologySection,'Landscape section','Follow the marked parcel as you apply a geological process. Rotate the section to inspect its position.'],
  'breathing-and-blood-flow':[334,420,airwayModel,'Airway model','Move the magnifier towards the marked air sac. Gas exchange is enlarged for inspection.'],
  'trolley-collisions':[720,420,collisionTrack,'Dynamics track','Run a collision and use Replay position to inspect the instant of contact.'],
  'acid-base-titration':[320,420,buretteStand,'Titration bench','Tap the stopcock to dispense. Use the eye-level view to read the lower meniscus.'],
  'tsunami-shoaling':[720,420,coastalShelf,'Shelf transect','Drag to turn the shelf. Tap a station to move gauge B and compare its readings with the reference gauge.']
};
function gallerySet(id,value){
  const el=document.getElementById(id);
  if(!el)return;
  el.value=value;el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));
}
function mountGalleryView(id,redraw){
  const spec=galleryScenes[id];if(!spec)return;
  const [w,h,build,title,hint,left=0,top=0]=spec;
  const model=id==='pond-watch'?null:openModel(w,h,id==='shadow-alignment'?0x101a2d:0x23343d,
    ['prism-table','circuits-lab','circuit-service','projection-workshop','padding-drop','acid-base-titration','trolley-collisions'].includes(id));
  if(!model && id!=='pond-watch')return;
  const controls=document.createElement('fieldset');controls.className='control gallery-tools';
  controls.innerHTML='<legend>Scene view</legend><label class="sr-only" for="gallery-mode">Scene view</label><select id="gallery-mode" aria-label="Scene view"><option value="spatial"></option><option value="original">Measurement diagram</option></select><div class="gallery-options"></div>';
  controls.querySelector('option').textContent=title;
  $('#controls-title').after(controls);
  const options=controls.lastElementChild, mode=controls.querySelector('select');
  const stage=$('.stage'),area=document.createElement('div'),note=document.createElement('p');
  area.className='gesture-area';area.style.cssText=`left:${left/720*100}%;top:${top/420*100}%;width:${w/720*100}%;height:${h/420*100}%;z-index:3`;area.title=hint;
  stage.append(area);note.className='scene-hint';note.textContent=hint;
  const oldHints=[...stage.parentElement.querySelectorAll('.scene-hint')];const oldAreas=[...stage.querySelectorAll('.gesture-area')].filter(el=>el!==area);stage.after(note);
  let state,frame=0,repaint=false,disposed=false;
  const ui={
    id,w,h,model,redraw,get state(){return state;},
    enablePointer(enabled){area.style.pointerEvents=enabled?'':'none';},
    range(key,label,min,max,value,step=1,changed=redraw){
      const wrap=document.createElement('label');wrap.className='gallery-range';wrap.textContent=label;
      const input=document.createElement('input');input.type='range';input.id='gallery-'+key;
      Object.assign(input,{min,max,value,step});wrap.append(input);options.append(wrap);input.oninput=changed;return input;
    },
    button(label,fn){const b=document.createElement('button');b.type='button';b.className='button';b.textContent=label;options.append(b);b.onclick=fn;return b;},
    select(key,label,items,fn=redraw){const l=document.createElement('label');l.className='gallery-range';l.textContent=label;const a=document.createElement('select');a.id='gallery-'+key;items.forEach(v=>a.add(new Option(v,v)));l.append(a);options.append(l);a.onchange=fn;return a;},
    animate(duration,update){
      cancelAnimationFrame(frame);
      const start=performance.now();
      const tick=t=>{if(disposed)return;const p=reducedMotion.matches?1:unitInterval((t-start)/duration);update(p);redraw();if(p<1)frame=requestAnimationFrame(tick);else frame=0;};tick(start);
    },
    stop(){cancelAnimationFrame(frame);frame=0;}
  };
  const instrument=build(ui);
  function show(){instrument.reset?.();const on=mode.value==='spatial';options.hidden=!on;area.hidden=!on;note.hidden=!on;for(const e of [...oldHints,...oldAreas])e.hidden=on;redraw();}
  mode.onchange=show;
  const glCanvas=model?labRenderer.domElement:null;
  const loseContext=()=>{mode.value='original';mode.options[0].disabled=true;show();};
  glCanvas?.addEventListener('webglcontextlost',loseContext);
  function pointer(e){const r=area.getBoundingClientRect();return [(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height];}
  let press=null;
  area.style.cursor=instrument.pointer?'grab':instrument.tap?'pointer':'auto';
  if(!instrument.pointer&&!instrument.tap)area.style.pointerEvents='none';
  area.onpointerdown=e=>{
    if(press||!e.isPrimary||e.button!==0)return;
    press={id:e.pointerId,x:e.clientX,y:e.clientY,dragged:false};
    area.setPointerCapture(e.pointerId);
    instrument.pointer?.(...pointer(e),true);
  };
  const moved=e=>Math.hypot(e.clientX-press.x,e.clientY-press.y)>5;
  area.onpointermove=e=>{
    if(press?.id!==e.pointerId||!area.hasPointerCapture(e.pointerId))return;
    press.dragged ||= moved(e);
    if(press.dragged||!instrument.tap)instrument.pointer?.(...pointer(e),false);
  };
  area.onpointerup=e=>{
    if(press?.id!==e.pointerId)return;
    if(!press.dragged&&!moved(e))instrument.tap?.(...pointer(e));
    press=null;
  };
  area.onpointercancel=area.onlostpointercapture=e=>{if(press?.id===e.pointerId)press=null;};
  galleryView={
    reset:instrument.reset,
    prepare(s){return mode.value==='spatial' && instrument.prepare ? instrument.prepare(s) : s;},
    paint(ctx,s){
    state=s;if(mode.value!=='spatial'||repaint)return;
    repaint=true;ctx.save();
    try {
      ctx.translate(left,top);
      if(left || top){ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();}
      instrument.paint(ctx,s);
    } finally {ctx.restore();repaint=false;}
  },
    dispose(){disposed=true;ui.stop();glCanvas?.removeEventListener('webglcontextlost',loseContext);instrument.dispose?.();model?.dispose();}};
  for(const e of [...oldHints,...oldAreas])e.hidden=true;
}

// The same panorama supplies the distant view and the PBR reflections.
// Load it only while its bench is open, including when entering from an offline deep link.
function scenePanorama(scene, panorama, redraw, {brightness=.85, blur=.045, onLoad}={}) {
  const image = loadImage('environments/' + panorama + '.webp');
  const environment = new THREE.Texture(image);
  environment.mapping = THREE.EquirectangularReflectionMapping;
  environment.colorSpace = THREE.SRGBColorSpace;
  function install() {
    environment.needsUpdate = true;
    scene.background = scene.environment = environment;
    scene.backgroundBlurriness = blur;
    scene.backgroundIntensity = brightness;
    onLoad?.(environment);
  }
  function loaded() { install(); redraw(); }
  if (hasImage(image)) install();
  else image.addEventListener('load', loaded, {once:true});

  return () => {
    image.removeEventListener('load', loaded);
    environment.dispose();
  };
}

function setBenchEnvironment(ui,r,panorama,surfaceColour,width=8.4,depth=4.2,options) {
  r.box(0,-.50,0,width,.18,depth,surfaceColour,{roughness:.76,bevel:.035});
  const contact=r.shadow(0,0,width*.9,depth*.95);
  contact.position.y=-.405;
  return scenePanorama(r.scene,panorama,ui.redraw,options);
}

// Keep the apparatus fixed while the camera moves around the point being inspected.
function benchOrbit(ui, r, key, {target, radius, heading, minPitch, maxPitch, initialPitch, limit=22}) {
  const orbit = ui.range(key+'-orbit', 'Camera orbit (°)', -limit, limit, 0);
  const height = ui.range(key+'-height', 'Camera elevation (°)', minPitch, maxPitch, initialPitch);
  const reset=ui.button('Reset camera', () => {
    orbit.value = 0;
    height.value = initialPitch;
    ui.redraw();
  });
  let drag;
  return {
    enable(enabled) { orbit.disabled=height.disabled=reset.disabled=!enabled; },
    aim(at=target, distance=radius, headingDegrees=heading, pitchOffset=0) {
      const yaw = (headingDegrees + Number(orbit.value))*degreesToRadians;
      const pitch = (Number(height.value)+pitchOffset)*degreesToRadians;
      const horizontal = distance*Math.cos(pitch);
      r.aim([at[0]+horizontal*Math.sin(yaw), at[1]+distance*Math.sin(pitch),
        at[2]+horizontal*Math.cos(yaw)], at);
    },
    pointer(x,y,start) {
      if(orbit.disabled)return;
      if(start){
        drag = {x,y,yaw:Number(orbit.value),pitch:Number(height.value)};
        return;
      }
      orbit.value = draggedCameraYaw(drag.yaw, x-drag.x, .19);
      height.value = drag.pitch + (y-drag.y)*.11;
      ui.redraw();
    }
  };
}

function rigTools(ui){
  const m=ui.model,{scene,camera,mesh,box,rod,point}=m;
  const {steel,rubber,plastic,brass,copper,glass}=m.finishes;
  function group(){const g=new THREE.Group();scene.add(g);return g;}
  function tube(points,r,c,opts={},parent=scene){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    return mesh(new THREE.TubeGeometry(curve,32,r,9,false),c,opts,parent);
  }
  function cyl(x,y,z,rt,rb,h,c,opts={},parent=scene){
    const o=mesh(new THREE.CylinderGeometry(rt,rb,h,48),c,opts,parent);o.position.set(x,y,z);return o;
  }
  function ell(x,y,z,sx,sy,sz,c,opts={},parent=scene){
    const o=mesh(new THREE.SphereGeometry(1,32,24),c,opts,parent);o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o;
  }
  function aim(pos,at){camera.position.set(...pos);camera.lookAt(...at);camera.updateMatrixWorld();}
  function project(p){const q=new THREE.Vector3(...p).project(camera);return [(q.x+1)*ui.w/2,(1-q.y)*ui.h/2];}
  function tag(ctx,p,words,colour='#f4f5ed'){
    const [x,y]=project(p);ctx.save();ctx.font='600 13px system-ui';const width=ctx.measureText(words).width+16;
    const left=Math.max(2,Math.min(ui.w-width-2,x-width/2));roundBox(ctx,left,y-11,width,22,6,'#122731e8');
    textAt(ctx,words,left+width/2,y,colour,13,'center');ctx.restore();
  }
  function pick(x,y,parts,viewCamera=camera){
    const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(2*x/ui.w-1,1-2*y/ui.h),viewCamera);
    return ray.intersectObjects(parts,false)[0]?.object;
  }
  let shadeTexture;
  function shadow(x,z,w,d,parent=scene){
    if(!shadeTexture){
      const tile=document.createElement('canvas');tile.width=tile.height=96;const pen=tile.getContext('2d');
      const radial=pen.createRadialGradient(48,48,1,48,48,46);radial.addColorStop(0,'#12191bc9');radial.addColorStop(.51,'#15202488');radial.addColorStop(1,'#18202400');
      pen.fillStyle=radial;pen.fillRect(0,0,96,96);shadeTexture=new THREE.CanvasTexture(tile);
    }
    const o=mesh(new THREE.PlaneGeometry(w,d),0x34424a,{map:shadeTexture,transparent:true,depthWrite:false,roughness:1},parent);
    o.rotation.x=-Math.PI/2;o.position.set(x,-.039,z);return o;
  }
  // All marks of a ruler share one material and one draw call.
  function scaleMarks(count, colour, place){
    const marks=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),
      new THREE.MeshStandardMaterial({color:colour,metalness:0,roughness:.82}),count);
    const transform=new THREE.Object3D();
    for(let i=0;i<count;i++){
      place(transform,i);transform.updateMatrix();marks.setMatrixAt(i,transform.matrix);
    }
    scene.add(marks);return marks;
  }
  function plinth(w=7,d=3,finish={}){
    const c=document.createElement('canvas');c.width=512;c.height=192;const g=c.getContext('2d');
    g.fillStyle='#5d7578';g.fillRect(0,0,512,192);
    let seed=38551;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<2700;i++){const x=random()*512,y=random()*192;g.fillStyle=i%2?'#d3d0b519':'#12333c18';g.fillRect(x,y,2+random()*22,.6);}
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
    box(0,-.25,0,w,.32,d,0x34434a,rubber);box(0,-.07,0,w,.045,d,0xb6c0b5,{map:tex,roughness:.67,metalness:.17,...finish});
    for(const x of [-w/2+.17,w/2-.17])for(const z of [-d/2+.14,d/2-.14]){
      cyl(x,-.037,z,.055,.055,.012,0x9ba4a2,steel);box(x,-.029,z,.066,.007,.01,0x444e51);
    }
  }
  return {...m,steel,rubber,plastic,brass,copper,glass,group,tube,cyl,ell,aim,project,tag,pick,plinth,shadow,scaleMarks};
}
