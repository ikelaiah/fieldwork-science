// Unit beaker with a rolled rim and an outward pouring lip along +x.
function labBeaker(r, finish=r.glass) {
  const group = r.group();
  const profile = [[.002,.025],[.48,.025],[.51,.06],[.51,1.09],[.53,1.105],[.53,1.13],[.49,1.13],[.485,1.10],[.485,.08],[.002,.08]];
  const geometry = new THREE.LatheGeometry(profile.map(([x,y]) => new THREE.Vector2(x,y)), 48);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    if (positions.getY(i) > 1.08 && positions.getX(i) > .44) {
      const lip = Math.max(0, 1 - Math.abs(positions.getZ(i))/.20);
      positions.setX(i, positions.getX(i) + .10*lip);
    }
  }
  geometry.computeVertexNormals();
  r.mesh(geometry, 0xd3e9e5, {...finish, side:THREE.DoubleSide}, group).renderOrder = 3;
  for (let i = 1; i <= 5; i++) r.box(-.14,.08+i*.183,.49,.13,.013,.012,0x354f55,{},group);
  return group;
}

// Equal-width slices allow a horizontal free surface in a rotating cylindrical beaker.
function beakerWater(r, parent) {
  const count = 32, radius = .48, capacityHeight = .915, floor = .08;
  const vertices = new THREE.BufferAttribute(new Float32Array((count+1)*12),3);
  const indices = [], widths = [];
  for (let i=0; i<=count; i++) {
    const x = radius*(2*i/count-1);
    const width = Math.sqrt(Math.max(0,radius**2-x**2));
    widths.push(width);
    for (let k=0;k<4;k++) vertices.setXYZ(i*4+k,x,floor,k===0 || k===3 ? -width : width);
    if (i===count) continue;
    for(let k=0;k<4;k++){
      const a=i*4+k,b=i*4+(k+1)%4;
      indices.push(a,b+4,b,a,a+4,b+4);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', vertices);
  geometry.setIndex(indices);
  const water = r.mesh(geometry,0x8ec4cf,{transparent:true,opacity:.43,roughness:.18,flatShading:true,side:THREE.DoubleSide,depthWrite:false},parent);
  water.renderOrder=1;
  const totalWidth=widths.reduce((a,b)=>a+b,0);
  let previousMl,previousTilt;
  return (ml, tilt=0) => {
    if(ml===previousMl && tilt===previousTilt)return;
    previousMl=ml;previousTilt=tilt;
    water.visible=ml>0;
    if(!water.visible)return;
    const slope=Math.tan(tilt), target=capacityHeight*ml/waterCapacity;
    const depth=(level,x)=>Math.max(0,Math.min(1.025,level-x*slope));
    let low=-Math.abs(radius*slope),high=1.025-low;
    for(let pass=0;pass<16;pass++){
      const level=(low+high)/2;
      const volume=widths.reduce((sum,w,i)=>sum+w*depth(level,vertices.getX(i*4)),0);
      if(volume<target*totalWidth)low=level;else high=level;
    }
    for(let i=0;i<=count;i++){
      const y=floor+depth((low+high)/2,vertices.getX(i*4));
      vertices.setY(i*4+2,y);vertices.setY(i*4+3,y);
    }
    vertices.needsUpdate=true;
    geometry.computeVertexNormals();geometry.computeBoundingSphere();
  };
}

function reactionBeaker(ui) {
  const r = rigTools(ui);
  const dispose = scenePanorama(r.scene, 'chemistry-lab', ui.redraw, {brightness:.72});
  const orbit = benchOrbit(ui, r, 'reaction', {
    target:[0,.59,0], radius:2.87, heading:14, minPitch:10, maxPitch:28, initialPitch:16
  });
  r.box(0,-.12,0,4.2,.18,2.7,0x92887a,{roughness:.72,bevel:.025});
  r.cyl(0,-.003,0,.69,.69,.055,0x465e5e,r.rubber);
  const vessel = labBeaker(r, {...r.glass,roughness:.045,envMapIntensity:1.65});
  const floor = .08, surface = .79;
  // The raised meniscus catches the room light where water meets the glass.
  const waterProfile = [[0,floor],[.478,floor],[.483,surface+.012],[.472,surface],[0,surface]];
  const section = points => new THREE.LatheGeometry(points.map(([x,y]) => new THREE.Vector2(x,y)),48);
  const water = r.mesh(section(waterProfile),0xa1cfda,
    {transparent:true,opacity:.28,roughness:.12,side:THREE.DoubleSide,depthWrite:false},vessel);
  water.renderOrder = 1;

  const tablet = r.mesh(section([[0,0],[.15,0],[.174,.013],[.174,.062],[.155,.078],[0,.078]]),
    0xf2ead5,r.finishes.porous,vessel);
  tablet.position.y = floor;
  const fragments = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),tablet.material,20);
  fragments.position.y = floor;
  vessel.add(fragments);
  const piece = new THREE.Object3D();
  for(let i=0;i<fragments.count;i++){
    const angle=i*2.4, radius=.27*Math.sqrt((i+.5)/fragments.count), size=.048+.016*(i%3);
    piece.scale.set(size,.50*size,.78*size);
    piece.rotation.y=angle;
    piece.position.set(radius*Math.cos(angle),size*.425,radius*Math.sin(angle));
    piece.updateMatrix();
    fragments.setMatrixAt(i,piece.matrix);
  }

  const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),
    new THREE.MeshStandardMaterial({color:0xd0ebef,roughness:.08,transparent:true,opacity:.67,depthWrite:false}),48);
  bubbles.renderOrder=2;
  bubbles.frustumCulled=false;
  vessel.add(bubbles);
  const bubble = new THREE.Object3D();
  return {dispose,pointer:orbit.pointer,paint(ctx,{crushed,rate,elapsed}){
    orbit.aim();
    const remaining=1-gasVolume(rate,elapsed)/reactionLimit;
    const scale=Math.cbrt(remaining);
    tablet.visible=!crushed;
    tablet.scale.setScalar(scale);
    fragments.visible=crushed;
    fragments.scale.setScalar(scale);
    // Visible bubbles follow the instantaneous gas production rate. Their
    // positions depend only on trial time, so camera redraws never advance them.
    bubbles.count=elapsed>0?Math.min(48,Math.round(220*rate*remaining)):0;
    const start=floor+(crushed?.06:.08)*scale;
    for(let i=0;i<bubbles.count;i++){
      const rise=(elapsed*(.43+.037*(i%7))+i*.618)%1, angle=i*2.4;
      const radius=(crushed?.26:.16)*scale*Math.sqrt((i*.7549+.31)%1)+.042*rise;
      const size=(.009+.003*(i%4))*(.65+.55*rise);
      bubble.position.set(radius*Math.cos(angle)+.014*Math.sin(8*rise+angle),
        start+(surface-start-size)*rise,radius*Math.sin(angle));
      bubble.scale.set(size,size*1.12,size);
      bubble.updateMatrix();
      bubbles.setMatrixAt(i,bubble.matrix);
    }
    bubbles.instanceMatrix.needsUpdate=true;
    r.draw(ctx);
  }};
}

function grainPile(r, parent, colour, extent, size) {
  const grains=new THREE.InstancedMesh(new THREE.BoxGeometry(size,size,size),
    new THREE.MeshStandardMaterial({color:colour,roughness:.82}),80);
  const transform=new THREE.Object3D();
  for(let i=0;i<grains.count;i++){
    const radius=extent*Math.sqrt((i+.5)/grains.count), angle=i*2.4;
    transform.position.set(radius*Math.cos(angle),size*(.4+1.7*(1-radius/extent)),radius*Math.sin(angle));
    transform.rotation.set(i*.7,i*.51,i*.19);
    transform.updateMatrix();grains.setMatrixAt(i,transform.matrix);
  }
  parent.add(grains);
  return grains;
}

function materialsRig(ui) {
  const r=rigTools(ui);
  const dispose=setBenchEnvironment(ui,r,'workshop',0x847e72,6,3.8);
  const camera=benchOrbit(ui,r,'materials',{
    target:[-.18,.72,0], radius:4.2, heading:20, minPitch:8, maxPitch:30, initialPitch:18
  });
  r.plinth(3.7,2.35);
  r.cyl(0,.035,0,.86,.79,.12,0xdfded5,r.plastic);
  const glass=labBeaker(r,{...r.glass,roughness:.035,envMapIntensity:1.8});
  glass.position.y=.10;
  const setWater=beakerWater(r,glass);
  setWater(165);
  const copper=r.box(0,.13,0,.78,.07,.34,0xd58b65,{...r.copper,roughness:.22,envMapIntensity:1.6,bevel:.022});
  const plastic=r.box(0,.14,0,.78,.09,.30,0xe3d5af,{...r.plastic,roughness:.67,bevel:.03});
  const salt=grainPile(r,r.scene,0xf1e8d5,.41,.082);
  salt.position.y=.11;
  const probes=r.group();
  const meter=r.group();
  meter.position.set(-1.10,0,-.40);
  r.box(0,.16,0,.66,.40,.53,0x344950,{...r.plastic,bevel:.045},meter);
  const indicator=r.ell(0,.36,.04,.064,.025,.064,0x697173,r.plastic,meter);
  const leads=[];
  const tipFinish={...r.steel,roughness:.18,envMapIntensity:1.65};
  for(const sign of [-1,1]){
    const x=sign*.30;
    r.cyl(x,.05,0,.025,.007,.10,0xcbd2d3,tipFinish,probes);
    r.rod([x,.10,0],[x,.43,0],.025,0xcbd2d3,tipFinish,probes);
    r.rod([x,.40,0],[x,.81,0],.062,sign<0?0xb34439:0x263339,r.rubber,probes);
    r.cyl(sign*.20,.36,0,.05,.05,.035,sign<0?0xb34439:0x263339,r.rubber,meter);
    leads.push(r.mesh(new THREE.BufferGeometry(),sign<0?0xa23830:0x344248,r.rubber));
  }
  let lastPose='';
  return {paint(ctx,s){
    const dry=s.test==='dry';
    glass.visible=!dry;
    copper.visible=s.material==='copper';plastic.visible=s.material==='plastic';
    salt.visible=dry && s.material==='salt';
    copper.position.y=dry?.14:.218;
    plastic.position.y=dry?.15:.79;
    probes.visible=meter.visible=s.test!=='mix';
    probes.position.set(0,dry?(s.material==='salt'?.17:s.material==='plastic'?.19:.173):.52,dry?0:.22);
    const pose=probes.position.toArray().join(',');
    leads.forEach((lead,i)=>{
      lead.visible=probes.visible;
      if(pose===lastPose)return;
      const sign=i?1:-1, x=sign*.30, {y,z}=probes.position;
      const jackX=meter.position.x+sign*.20, jackZ=meter.position.z;
      const path=new THREE.CubicBezierCurve3(new THREE.Vector3(x,y+.81,z),
        new THREE.Vector3(x,y+1.48,z-.18),new THREE.Vector3(jackX,.99,jackZ-.22),
        new THREE.Vector3(jackX,.38,jackZ));
      lead.geometry.dispose();
      lead.geometry=new THREE.TubeGeometry(path,32,.023,8,false);
    });
    lastPose=pose;
    indicator.material.color.set(s.result==='Conducts'?0x7fdb89:0x697173);
    camera.aim();
    r.draw(ctx);
    ctx.font='600 14px system-ui';
    roundBox(ctx,9,ui.h-33,ctx.measureText(s.result).width+20,25,5,'#183239eb');
    textAt(ctx,s.result,19,ui.h-20,'#f5f3dc',14);
  },pointer:camera.pointer,dispose};
}

function separationRig(ui) {
  const r=rigTools(ui), camera=ui.select('filter-camera','Inspect',['Full apparatus','Filter paper','Receiving beaker']);
  const dispose=setBenchEnvironment(ui,r,'chemistry-lab',0x847e72,7.2,3.8);
  const orbit=benchOrbit(ui,r,'filtration',{target:[0,1.22,0],radius:6.65,heading:14,minPitch:15,maxPitch:32,initialPitch:20});
  const glass={...r.glass,roughness:.035,envMapIntensity:1.8};
  const steel={...r.steel,roughness:.26,envMapIntensity:1.55};
  r.plinth(5.4,2.5);
  const source=labBeaker(r,glass),receiver=labBeaker(r,glass);
  const sourceWater=beakerWater(r,source),receiverWater=beakerWater(r,receiver);
  const sourceSand=grainPile(r,source,0xb08c52,.38,.065);
  const sourceSalt=grainPile(r,source,0xe9e6cf,.32,.052);
  const crystals=grainPile(r,receiver,0xfff0d9,.35,.067);
  sourceSand.position.y=sourceSalt.position.y=crystals.position.y=.09;
  const fx=.63;
  r.box(-.14,.06,-.48,.69,.18,.87,0x47545a,r.steel);
  r.rod([-.14,.15,-.48],[-.14,2.25,-.48],.045,0xbac6c7,steel);
  r.cyl(-.14,1.72,-.48,.078,.078,.14,0x919fa2,steel);
  r.rod([-.14,1.72,-.48],[fx,1.72,-.33],.035,0xafb8b5,steel);
  function funnelPart(profile,colour,material) {
    const shape=r.mesh(new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),48),colour,{...material,side:THREE.DoubleSide});
    shape.position.x=fx;
    return shape;
  }
  const funnel=funnelPart([[.055,1.02],[.055,1.41],[.51,1.97],[.54,1.985],[.54,2],[.51,1.993]],0xd0e6df,glass);
  funnel.renderOrder=3;
  const paper=funnelPart([[.03,1.43],[.50,1.98]],0xeee5ca,{roughness:.99});
  const ring=r.mesh(new THREE.TorusGeometry(.32,.025,8,48),0xb3bab8,steel);
  ring.rotation.x=Math.PI/2;ring.position.set(fx,1.73,0);
  const sand=grainPile(r,r.scene,0xad824a,.26,.067);
  const retained=r.cyl(fx,1.43,0,.26,.02,1,0xb18b55,{roughness:.98});
  const filterSurface=r.cyl(fx,1.43,0,1,1,.008,0x86b9c7,{roughness:.2,transparent:true,opacity:.62,depthWrite:false});
  const pour=r.rod([0,0,0],[0,1,0],.025,0x8bc2d0,{transparent:true,opacity:.75});
  const drip=r.ell(fx,1.0,0,.025,.045,.025,0x91cbd5,{roughness:.16});
  const lip=new THREE.Vector3(.62,1.12,0), outlet=new THREE.Vector3(fx,1.96,0);
  return {paint(ctx,s){
    const progress=s.progress??0;
    const lift=smoothInterval(progress/.23)*(1-smoothInterval((progress-.78)/.22));
    const tilt=-lift*Math.min(1.53,pourAngle(s.sourceMl));
    source.rotation.z=tilt;
    const localLip=lip.clone().applyQuaternion(source.quaternion);
    const lipPosition=new THREE.Vector3(-1.14+.62+lift*.97,1.12+lift*1.07,0);
    source.position.copy(lipPosition).sub(localLip);
    receiver.position.set(fx+s.receiverAside*.97,0,0);
    sourceWater(s.sourceMl,tilt);receiverWater(s.receivedMl);
    sourceSand.visible=s.poured<1;sourceSand.scale.setScalar(Math.cbrt(1-s.poured));
    sourceSalt.visible=!s.sandCollected && s.waterMl<12;
    sourceSalt.scale.setScalar(Math.cbrt(Math.max(0,1-.09*s.waterMl)));
    crystals.visible=s.saltCollected || (s.sandCollected && s.waterMl<12);
    crystals.scale.setScalar(s.saltCollected?1:Math.cbrt(Math.max(0,1-.09*s.waterMl)));
    sand.visible=s.poured>0;
    const settled=Math.cbrt(s.poured);
    sand.scale.setScalar(settled);sand.position.set(fx,1.45+.32*settled,0);
    retained.visible=sand.visible;
    retained.scale.set(settled,.32*settled,settled);
    retained.position.y=1.45+.16*settled;
    const heldMl=s.waterMl*(s.poured-s.drained);
    filterSurface.visible=heldMl>.01;
    if(filterSurface.visible){
      // Cone volume increases with the cube of depth. The full paper cone holds about 54 mL.
      const depth=Math.cbrt(heldMl/54+(.32*settled/.55)**3);
      filterSurface.scale.set(.48*depth,1,.48*depth);
      filterSurface.position.y=1.45+.55*depth;
    }
    pour.visible=progress>.23 && progress<.78;
    if(pour.visible){
      const delta=outlet.clone().sub(lipPosition);
      pour.position.copy(lipPosition).lerp(outlet,.5);
      pour.scale.y=delta.length();
      pour.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
    }
    drip.visible=progress>.27 && progress<.87;
    drip.position.y=1.02-(progress*22%1)*(.92-.915*s.receivedMl/waterCapacity);
    if(camera.value==='Filter paper')orbit.aim([fx,1.7,0],3.05,35,16);
    else if(camera.value==='Receiving beaker')orbit.aim([receiver.position.x,.64,0],2.8,14,6);
    else orbit.aim();
    r.draw(ctx);
    const note=camera.value==='Filter paper'?fmt(s.poured*8,1)+' g sand retained':
      s.heating?'Evaporating water':s.saltCollected?'4 g salt recovered':Math.round(s.receivedMl)+' mL in receiver';
    roundBox(ctx,14,14,218,32,6,'#193439eb');
    textAt(ctx,note,25,30,'#fff3dc',16);
  },pointer:orbit.pointer,dispose,tap(x,y){
    const hit=r.pick(x,y,[funnel,paper,source.children[0],receiver.children[0]]);
    if(hit===source.children[0]){
      if(!ui.state.sandCollected || ui.state.saltCollected)$('#mixture-water').click();
    }
    else if(hit===receiver.children[0])$('#mixture-evaporate').click();
    else if(hit)$('#mixture-filter').click();
  }};
}
