// A fixed-width apparatus view leaves the independent measurement scale visible on the right.
function classroomBench(ui,room,{target=[0,.95,0],radius=5,heading=12}={},assemble,annotate){
  const r=rigTools(ui);
  const dispose=setBenchEnvironment(ui,r,room,room==='chemistry-lab'?0x837e72:0x7d857f);
  r.plinth(3.5,2.2);
  const camera=benchOrbit(ui,r,'bench',{target,radius,heading,minPitch:5,maxPitch:24,initialPitch:12});
  const update=assemble(r);
  return {dispose,pointer:camera.pointer,paint(ctx,s){camera.aim();update(s);r.draw(ctx);annotate?.(r,ctx,s);}};
}

function inkChamber(ui){
  return classroomBench(ui,'chemistry-lab',{radius:4.8,heading:12},r=>{
    const jar=labBeaker(r);jar.scale.set(1.65,1.7,1.65);
    beakerWater(r,jar)(waterCapacity*.10);
    r.rod([-.84,1.96,0],[.84,1.96,0],.033,0xb6a078,r.brass);
    r.box(0,1.08,0,.99,1.68,.02,0xf3e7ca,{roughness:.97});
    r.box(0,1.90,0,.12,.18,.05,0x77827d,r.steel);
    const origin=.40, scale=.16;
    r.box(0,origin,.018,.93,.012,.009,0x786d5e);
    const front=r.box(0,origin,.019,.93,.012,.009,0x4e8787);
    const spots=[[0,0],[1,1],[2,0],[2,1]].map(([lane,dye])=>({
      dye,spot:r.ell((lane-1)*.29,0,.025,.067,.027,.008,dye?0x397aaf:0xbc476a)
    }));
    return s=>{
      front.position.y=origin+s.front*scale;
      for(const {dye,spot} of spots)spot.position.y=origin+s.front*inkBands(s.solvent)[dye]*scale;
    };
  });
}

function leverStand(ui){
  return classroomBench(ui,'workshop',{target:[0,.54,0],radius:7.1,heading:6},r=>{
    r.box(0,.01,0,1.10,.13,.81,0x464f4d,r.rubber);
    for(const z of [-.22,.22])r.rod([0,.03,z],[0,.92,z],.09,0xb1bdb8,r.steel);
    r.rod([0,.91,-.33],[0,.91,.33],.085,0xbd9959,r.brass);
    const beam=r.group();beam.position.y=.91;
    r.box(0,0,0,3.18,.115,.26,0xc6a574,{roughness:.53,bevel:.012},beam);
    for(let i=-8;i<=8;i++)r.box(i*.18,.033,.134,.012,i%2?.04:.07,.008,0x342f29,{},beam);
    const weights=[-1,1].map(side=>{
      const hanger=r.group();beam.add(hanger);
      r.rod([0,0,0],[0,-.28,0],.017,0xa8b5b5,r.steel,hanger);
      const weight=r.cyl(0,-.32,0,.12,.12,.09,0xaf874b,r.brass,hanger);
      return {side,hanger,weight};
    });
    return s=>{
      beam.rotation.z=leverTrial(s).tilt*.09;
      for(const {side,hanger,weight} of weights){
        const load=side<0?s.leftForce:s.rightForce;
        hanger.position.x=side*(side<0?s.leftArm:s.rightArm)*.036;
        hanger.rotation.z=-beam.rotation.z;
        weight.scale.y=.5+load*.52;weight.position.y=-.28-.045*weight.scale.y;
      }
    };
  });
}

function springStand(ui){
  return classroomBench(ui,'workshop',{target:[0,1.26,0],radius:5.8},r=>{
    r.box(-.21,.04,0,1.65,.17,1.03,0x445754,r.rubber);
    r.rod([-.66,.12,0],[-.66,2.48,0],.048,0xb8c4bd,r.steel);
    r.rod([-.66,2.42,0],[.33,2.42,0],.041,0xbc995b,r.brass);
    const points=[];
    for(let i=0;i<=180;i++){
      const a=i*Math.PI/10;
      points.push(new THREE.Vector3(.116*Math.cos(a),-i/180,.116*Math.sin(a)));
    }
    const coil=r.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),200,.018,8,false),0xc7c8b9,r.steel);
    coil.position.set(.18,2.39,0);
    const load=r.cyl(.18,0,0,.17,.17,.21,0xb99150,r.brass);
    r.box(.67,1.41,-.08,.17,1.96,.05,0xdcc89d);
    for(let i=0;i<=18;i++)r.box(.64,.54+i*.1,-.047,i%5?.055:.11,.011,.011,0x463e36);
    return s=>{coil.scale.y=.64+springTrial(s).extension*4;load.position.y=2.39-coil.scale.y-.105;load.visible=s.force>0;};
  });
}

function resonanceColumn(ui){
  return classroomBench(ui,'workshop',{target:[0,1.32,0],radius:6.1},r=>{
    r.box(0,.04,0,1.34,.16,.9,0x3f514e,r.rubber);
    r.rod([-.42,.1,0],[-.42,2.34,0],.034,0xc2c7c2,r.steel);
    for(const h of [.37,1.90])r.rod([-.42,h,0],[.12,h,0],.032,0xb39c64,r.brass);
    const glass=r.mesh(new THREE.CylinderGeometry(.19,.19,2.16,48,1,true),0xd5f2ec,{...r.glass,side:THREE.DoubleSide});
    glass.position.set(.15,1.19,0);glass.renderOrder=3;
    const water=r.cyl(.15,0,0,.177,.177,1,0x68acbd,{transparent:true,opacity:.71,roughness:.13});
    for(let i=0;i<=12;i++)r.box(.255,2.27-i*.16,.14,.074,.012,.015,0x637a7c);
    // Tuning fork held above the open mouth.
    r.rod([-.42,2.32,0],[.53,2.32,0],.022,0xb39c64,r.brass);
    r.rod([.53,2.25,0],[.53,2.39,0],.026,0xa9b6b5,r.steel);
    r.rod([.41,2.39,0],[.65,2.39,0],.029,0xa9b6b5,r.steel);
    for(const x of [.41,.65])r.rod([x,2.39,0],[x,2.68,0],.025,0xa9b6b5,r.steel);
    return s=>{const h=2.16-s.length*.016;water.scale.y=h;water.position.y=.11+h/2;};
  });
}

function mixingBench(ui){
  return classroomBench(ui,'chemistry-lab',{radius:6.8,target:[0,.66,0],heading:7},r=>{
    const cups=[-1.03,0,1.03].map((x,i)=>{
      const cup=labBeaker(r);cup.position.set(x,0,i===1?.25:-.13);
      cup.scale.setScalar(i===1?1.08:.85);
      return beakerWater(r,cup);
    });
    r.rod([0,.13,.25],[0,1.64,.25],.037,0xbac9c4,r.steel);
    r.box(0,1.63,.25,.29,.21,.10,0x414e50,{...r.plastic,bevel:.018});
    return s=>{
      cups[0](s.mixed?0:waterCapacity*s.coldMass/205);cups[2](s.mixed?0:waterCapacity*s.hotMass/205);
      cups[1](s.mixed?waterCapacity*(s.coldMass+s.hotMass)/410:0);
    };
  });
}

function shootPotometer(ui){
  return classroomBench(ui,'chemistry-lab',{target:[0,.89,0],radius:6.2,heading:6},r=>{
    const jar=labBeaker(r);jar.position.x=-.81;jar.scale.setScalar(.90);
    beakerWater(r,jar)(waterCapacity*.9);
    r.cyl(-.81,.99,0,.47,.43,.09,0x474c49,r.rubber);
    r.rod([-.81,.48,0],[-.72,2.13,0],.029,0x61774b);
    for(let i=0;i<7;i++){
      const side=i%2?1:-1,leaf=r.ell(-.76+side*.15,1.25+i*.12,0,.24,.083,.052,i%2?0x54784c:0x6c8950);
      leaf.rotation.z=side*.47;
    }
    const path=[[-.56,.54,0],[-.56,1.08,0],[-.45,1.11,0],[-.28,.39,0],[-.10,.31,0],[1.38,.31,0]];
    r.tube(path,.058,0xc4e2df,{...r.glass,opacity:.26});
    r.tube(path,.031,0x6ea8b0,{roughness:.22});
    r.box(.58,.17,0,1.66,.12,.27,0xd7c8a6);
    for(let i=0;i<=12;i++)r.box(-.1+i*.12,.238,.02,.013,.013,i%2?.09:.16,0x514c44);
    const bubble=r.ell(0,.31,.003,.055,.039,.039,0xe3ebe6,{roughness:.12});
    return s=>{bubble.position.x=1.34-potometerTrial(s).distance*.12;};
  });
}

function shadeSurveyRig(ui){
  const r=rigTools(ui);
  const dispose=scenePanorama(r.scene,'hillside',ui.redraw);
  const orbit=benchOrbit(ui,r,'survey',{target:[1.4,1.1,0],radius:11.8,heading:10,minPitch:9,maxPitch:33,initialPitch:19});
  r.box(1,-.08,0,30,.16,18,0x899677,{roughness:.97});
  const post=r.cyl(-1.40,0,.69,.07,.07,1,0xb29874,{roughness:.69});
  r.rod([-.5,0,-1],[-.5,2.8,-1],.045,0xb1bfbc,r.steel);
  r.box(-.19,2.58,-1,.60,.32,.013,0xbb6f54,{roughness:.94});
  const shadows=[[-1.4,.69],[-.5,-1]].map(([x,z])=>r.box(x,.009,z,1,.008,.095,0x4c5947,{roughness:1}));
  return {dispose,pointer:orbit.pointer,paint(ctx,s){
    const sun=s.sun*Math.PI/180;
    const span=.9+.7*shadeLength(4,s.sun);
    orbit.aim([-1.4+span/2,1.10,0],Math.max(9.3,(span+1.6)*2.3));
    r.keyLight.position.set(-6*Math.cos(sun),6*Math.sin(sun),0);
    post.scale.y=.7*s.post;post.position.y=post.scale.y/2;
    for(const [i,object] of shadows.entries()){
      const length=.7*shadeLength(i?4:s.post,s.sun);object.scale.x=length;
      object.position.x=(i?-.5:-1.4)+length/2;
    }
    r.draw(ctx);
  }};
}
