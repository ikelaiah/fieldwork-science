function benchBalance(r,x,width){
  r.box(x,.11,0,width,.29,1.08,0x536869,{...r.plastic,bevel:.06});
  r.box(x,.26,0,width*.87,.058,.86,0xb5bfba,{...r.steel,bevel:.022});
  r.box(x,.13,.548,.66,.14,.015,0x263b3b,r.plastic);
}
function graduatedGlass(r,x,height,radius){
  const wall=r.mesh(new THREE.CylinderGeometry(radius,radius,height,48,1,true),0xc5e2e0,{...r.glass,side:THREE.DoubleSide});
  wall.position.set(x,height/2,0);wall.renderOrder=3;
  r.cyl(x,.04,0,radius*1.40,radius*1.4,.075,0x708a88,r.plastic);
  const lip=r.mesh(new THREE.TorusGeometry(radius,.016,8,48),0xcbd9d9,r.glass);
  lip.rotation.x=Math.PI/2;lip.position.set(x,height,0);
}
function unknownBalanceRig(ui){
  const r=rigTools(ui),dispose=setBenchEnvironment(ui,r,'chemistry-lab',0x817c70);
  const view=ui.select('density-view','Instrument view',['Whole bench','Eye-level meniscus']);
  const camera=benchOrbit(ui,r,'density',{target:[0,.79,0],radius:6.95,heading:3,minPitch:5,maxPitch:24,initialPitch:12});
  r.plinth(3.5,2.2);benchBalance(r,-.64,1.45);
  const cx=.86,unit=.023,base=.10,rr=.26;
  graduatedGlass(r,cx,1.88,rr);
  const liquid=r.cyl(cx,0,0,rr-.012,rr-.012,1,0x81b6c4,{transparent:true,opacity:.50,roughness:.14,depthWrite:false});
  const rim=r.mesh(new THREE.TorusGeometry(rr-.016,.012,8,48),0xb2d8df,{roughness:.12});rim.rotation.x=Math.PI/2;
  for(let v=0;v<=75;v++){
    const width=v%10===0?.12:v%5===0?.08:.039;
    r.box(cx+.06,base+unit*v,rr,width,.009,.009,0x365054);
  }
  const outline=[[.19,.06],[.11,.19],[-.10,.18],[-.21,.04],[-.15,-.14],[.02,-.21],[.18,-.12]].map(([x,y])=>new THREE.Vector2(x,y));
  // Size the specimen to displace exactly 20 divisions in this cylinder.
  const specimenHeight=20*unit*Math.PI*(rr-.012)**2/Math.abs(THREE.ShapeUtils.area(outline));
  const geometry=new THREE.ExtrudeGeometry(new THREE.Shape(outline),{depth:specimenHeight,bevelEnabled:false});
  geometry.rotateX(-Math.PI/2);
  const rock=r.mesh(geometry,0xa99f87,{roughness:.58,metalness:.32});
  return {dispose,pointer:camera.pointer,paint(ctx,s){
    const reading=densityReading(s),top=base+unit*reading.level,eye=view.value==='Eye-level meniscus';
    liquid.scale.y=top-base;liquid.position.y=(base+top)/2;rim.position.set(cx,top+.005,0);
    rock.scale.setScalar(Math.cbrt(reading.volume/20));
    rock.position.set(...[[-.45,-.043,.78],[-.64,.29,0],[cx,base,0]][s.place]);
    camera.enable(!eye);
    if(eye)r.aim([cx,top,2.05],[cx,top,0]);else camera.aim();
    r.draw(ctx);
    if(eye){for(const v of [reading.level-10,reading.level,reading.level+10])r.tag(ctx,[cx+.37,base+unit*v,0],v+' mL');}
    else r.tag(ctx,[-.64,.13,.57],reading.balance.toFixed(1)+' g');
  }};
}
function conservationBalance(ui){
  return classroomBench(ui,'chemistry-lab',{radius:6.3,target:[0,.94,0]},r=>{
    benchBalance(r,0,2.55);
    const flask=labBeaker(r);flask.position.set(-.60,.29,0);flask.scale.setScalar(.92);
    beakerWater(r,flask)(waterCapacity*.54);
    r.cyl(-.60,1.33,0,.47,.45,.085,0x434b48,r.rubber);
    r.tube([[-.60,1.36,0],[-.60,1.54,0],[.57,1.54,0],[.57,1.14,0]],.033,0xa6b3b1,r.steel);
    const bag=r.ell(.57,.78,0,.37,.49,.34,0xa0c7ba,{roughness:.38});
    const valve=r.box(.57,1.59,0,.30,.052,.074,0xbb7756,r.plastic);
    // The brass outline marks all apparatus carried by the balance.
    for(const z of [-.47,.47])r.rod([-1.21,.29,z],[1.21,.29,z],.014,0xb99f65,r.brass);
    for(const x of [-1.21,1.21])r.rod([x,.29,-.47],[x,.29,.47],.014,0xb99f65,r.brass);
    return s=>{
      const b=massBudget(s.closed,s.progress),height=.12+b.retained*.69;
      bag.scale.set(.17+b.retained*.33,height/2,.13+b.retained*.34);bag.position.y=1.14-height/2;
      valve.rotation.y=s.closed?Math.PI/2:0;
    };
  },(r,ctx,s)=>r.tag(ctx,[0,.13,.57],massBudget(s.closed,s.progress).balance.toFixed(1)+' g'));
}
function focusRailRig(ui){
  return classroomBench(ui,'workshop',{target:[0,.70,0],radius:8.5,heading:-16},r=>{
    const rail=p=>(p-40)*.041;
    r.box(0,.07,0,3.45,.15,.43,0x515e60,r.steel);
    for(let i=0;i<=80;i++)r.box(rail(i),.153,.15,.008,.012,i%10?.044:.12,0xb8bcad);
    function carriage(){
      const g=r.group();r.box(0,.20,0,.25,.12,.49,0x435050,r.rubber,g);
      r.rod([0,.25,0],[0,.80,0],.035,0xb9bfb5,r.steel,g);return g;
    }
    const lamp=carriage(),lens=carriage(),screen=carriage();
    r.box(0,.94,0,.07,.46,.28,0x565e5a,r.plastic,lamp);
    r.rod([.047,.80,0],[.047,1.04,0],.023,0xf7d488,{emissive:0x936024},lamp);
    const head=r.mesh(new THREE.ConeGeometry(.052,.09,12),0xffdc83,{emissive:0x82551d},lamp);head.position.set(.047,1.06,0);
    r.ell(0,.95,0,.079,.31,.31,0xc2e1e7,{...r.glass,opacity:.18},lens);
    const ring=r.mesh(new THREE.TorusGeometry(.31,.02,8,64),0x98a6a5,r.steel,lens);ring.rotation.y=Math.PI/2;ring.position.y=.95;
    r.box(0,.95,0,.035,.77,.66,0xdde0d3,{roughness:.91},screen);
    const tile=document.createElement('canvas');tile.width=tile.height=128;const pen=tile.getContext('2d');
    const map=new THREE.CanvasTexture(tile);map.colorSpace=THREE.SRGBColorSpace;
    const face=r.mesh(new THREE.PlaneGeometry(.64,.75),0xffffff,{map,roughness:1},screen);
    face.position.set(-.021,.95,0);face.rotation.y=-Math.PI/2;
    let previous='';
    return s=>{
      lamp.position.x=rail(s.object);lens.position.x=rail(s.lens);screen.position.x=rail(s.screen);
      const reading=railReading(s),signature=[s.object,s.lens,s.screen,s.focal].join(',');
      if(signature===previous)return;previous=signature;
      pen.fillStyle='#dce0d0';pen.fillRect(0,0,128,128);pen.save();
      pen.filter='blur('+Math.min(25,reading.blur*8)+'px)';
      if(reading.image>0 && Number.isFinite(reading.image))arrow(pen,64,30,64,30+Math.min(110,48*reading.screen/reading.object),'#6e5b31',5,8);
      pen.restore();map.needsUpdate=true;
    };
  });
}
function airSyringeRig(ui){
  return classroomBench(ui,'workshop',{target:[.43,.71,0],radius:8.65,heading:6},r=>{
    const start=-1.22,unit=.018,y=.71,rad=.23;
    const barrel=r.mesh(new THREE.CylinderGeometry(rad,rad,2.18,48,1,true),0xd4e9e5,{...r.glass,side:THREE.DoubleSide,opacity:.14});
    barrel.rotation.z=Math.PI/2;barrel.position.set(start+1.09,y,0);
    for(const x of [start,start+2.18])r.rod([x-.018,y,0],[x+.018,y,0],rad*1.12,0xa6afaa,r.steel);
    for(let v=0;v<=120;v+=2)r.box(start+v*unit,y+.024,rad,.012,v%10?.07:.13,.015,0x435152);
    for(const x of [-.86,.62])r.box(x,.22,0,.14,.51,.30,0x607575,r.steel);
    const piston=r.group();
    r.rod([0,y,0],[.08,y,0],rad*.96,0x454d49,r.rubber,piston);
    r.rod([.08,y,0],[1.56,y,0],.053,0xbac4c2,r.steel,piston);
    r.rod([1.54,y,0],[1.59,y,0],.19,0x788786,r.plastic,piston);
    r.rod([start,y,0],[start,1.22,0],.047,0xb99956,r.brass);
    r.rod([start,1.44,-.08],[start,1.44,.04],.31,0xc8c7b7,r.steel);
    r.rod([start,1.44,.041],[start,1.44,.051],.278,0xe6e4cf,{roughness:.84});
    const dial=r.group();dial.position.set(start,1.44,.06);
    r.rod([0,0,0],[0,.218,0],.012,0xad5141,{},dial);
    for(let i=0;i<=10;i++){
      const a=(135-27*i)*Math.PI/180;
      r.rod([start+.225*Math.sin(a),1.44+.225*Math.cos(a),.059],[start+.254*Math.sin(a),1.44+.254*Math.cos(a),.059],.007,0x444941);
    }
    return s=>{piston.position.x=start+s.volume*unit;dial.rotation.z=(135-airPressure(s.volume)*270/250)*Math.PI/180;};
  },(r,ctx,s)=>r.tag(ctx,[-1.22,1.86,0],fmt(airPressure(s.volume),1)+' kPa abs.'));
}
