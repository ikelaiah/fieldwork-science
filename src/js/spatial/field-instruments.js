function blockStudio(ui){
  const r=rigTools(ui);r.plinth(3.55,3.55);const blocks=[],tiles=[];
  const dispose=setBenchEnvironment(ui,r,'workshop',0x86776a,5.5,5.4);
  for(let row=0;row<3;row++)for(let col=0;col<3;col++){
    const index=row*3+col,tile=r.box(col-1,-.012,row-1,.97,.05,.97,0x455e68,{roughness:.64,bevel:.009});tile.userData.index=index;tiles.push(tile);
    for(let k=0;k<4;k++){const b=r.box(col-1,.50+k,row-1,.95,.95,.95,0x499c91,{roughness:.7,bevel:.022});b.userData.index=index;blocks.push(b);}
  }
  const view=ui.select('direction','Viewpoint',['Orbit','Top','Front','Side']);
  const turn=ui.range('orbit','Turn table',-180,180,32);
  const ortho=new THREE.OrthographicCamera(-2.25,2.25,2.25*ui.h/ui.w,-2.25*ui.h/ui.w,.05,40);
  let viewCamera=r.camera;
  ui.button('Reset camera',()=>{view.value='Orbit';turn.value=32;ui.redraw();});
  return {paint(ctx,s){const a=+turn.value*Math.PI/180;
    turn.disabled=view.value!=='Orbit';
    const centre=view.value==='Orbit'?Math.max(1.15,Math.max(...s.h)/2):1.85;
    const positions={Top:[0,9,.001],Front:[0,centre,9],Side:[-9,centre,0],Orbit:[8.2*Math.sin(a),centre+4,8.2*Math.cos(a)]};
    r.aim(positions[view.value],[0,centre,0]);
    viewCamera=view.value==='Orbit'?r.camera:ortho;
    if(viewCamera===ortho){ortho.position.copy(r.camera.position);ortho.quaternion.copy(r.camera.quaternion);ortho.updateMatrixWorld();}
    blocks.forEach((b,i)=>{const n=b.userData.index;b.visible=i%4<s.h[n];b.material.color.set(n===s.row*3+s.col?0xe3a24e:0x47998a);});
    tiles.forEach((o,i)=>o.material.color.set(i===s.row*3+s.col?0xd1954b:0x455e68));r.draw(ctx,0,0,viewCamera);
    const n=s.h[s.row*3+s.col],marks=[[s.col,s.row],[s.col,4-n],[s.row,4-n]];
    marks.forEach(([x,y],i)=>{if(y>3)return;const left=391+i*102+x*23;ctx.strokeStyle='#ffcb70';ctx.lineWidth=2;ctx.strokeRect(left,170+y*23,22,22);});
  },dispose,pointer:horizontalOrbitDrag(turn, .32, ui.redraw),tap(x,y){const hit=r.pick(x,y,[...tiles,...blocks.filter(o=>o.visible)],viewCamera);if(!hit)return;const s=ui.state,n=hit.userData.index;s.row=Math.floor(n/3);s.col=n%3;blockEdit(s,1);ui.redraw();}};
}
function pondInstrument(ui){
  let immersion=0,settling=0,lastState,history=[];
  const log=$('[data-action="0"]');
  function lower(andLog){
    const from=immersion,s=ui.state,at={hour:s.hour,oxygen:pondAt(s,s.hour).oxygen};
    ui.animate(1300,p=>{
      immersion=from+(1-from)*Math.min(1,p*1.7);settling=p;
      if(p===1&&andLog && ui.state===s && s.hour===at.hour && Math.abs(pondAt(s,s.hour).oxygen-at.oxygen)<1e-8){history.push(at);s.record=at.hour+' h · '+at.oxygen.toFixed(1)+' mg/L';}
    });
  }
  const intercept=e=>{if($('#gallery-mode').value!=='spatial')return;e.stopImmediatePropagation();lower(true);};
  log.addEventListener('click',intercept,true);
  ui.button('Lower probe',()=>lower(false));ui.button('Lift probe',()=>{ui.stop();immersion=0;settling=0;ui.redraw();});
  return {paint(ctx,s){
    if(lastState!==s){if(lastState){ui.stop();history=[];immersion=0;settling=0;}lastState=s;}
    fitImage(ctx,stemPhotos.pond,0,0,720,420);
    const dusk=(1-Math.cos((s.hour-13)/24*2*Math.PI))*.24;ctx.fillStyle='rgba(18,28,55,'+dusk+')';ctx.fillRect(0,0,720,420);
    const py=99+immersion*134;
    ctx.beginPath();ctx.moveTo(0,21);ctx.bezierCurveTo(90,8,141,-13,157,py);ctx.lineWidth=4;ctx.strokeStyle='#283437';ctx.stroke();
    const steel=ctx.createLinearGradient(145,0,170,0);steel.addColorStop(0,'#4f656a');steel.addColorStop(.38,'#e8ece6');steel.addColorStop(1,'#708c91');
    roundBox(ctx,146,py-12,24,66,8,steel);roundBox(ctx,145,py-19,26,18,5,'#35434a');
    for(let i=0;i<4;i++)line(ctx,150,py+31+4*i,163,py+31+4*i,'#384e54',1.7);
    if(immersion>.7){for(let i=0;i<3;i++)oval(ctx,158,py+15,21+14*i,3+i*2,0,'#a2c2bf16','#b5ceca7d',1);}
    const {oxygen,t}=pondAt(s,s.hour);
    roundBox(ctx,411,16,285,193,17,'#242f32');roundBox(ctx,419,24,269,177,13,'#d29a56');roundBox(ctx,434,45,238,115,8,'#c6d2b5');
    textAt(ctx,'Dissolved oxygen',453,66,'#304b45',16);textAt(ctx,settling===1?oxygen.toFixed(1)+' mg/L':immersion?'Settling…':'Probe raised',450,104,'#172e2b',24);
    textAt(ctx,t.toFixed(1)+' °C  ·  '+String(s.hour).padStart(2,'0')+':00',451,138,'#36534b',15);
    textAt(ctx,'FIELD OXYGEN METER',553,181,'#352e23',13,'center');
    roundBox(ctx,18,291,684,112,8,'#182d36ed');textAt(ctx,'Daily oxygen (mg/L)',34,309,'#dff0e7',14);
    const X=h=>46+625*h/23,Y=v=>380-4.6*v;
    for(let h=1;h<24;h++)line(ctx,X(h-1),Y(pondAt(s,h-1).oxygen),X(h),Y(pondAt(s,h).oxygen),'#f8cf8b',2);
    for(const a of history)circle(ctx,X(a.hour),Y(a.oxygen),5,'#74d4c5','#f5f0d1',1);
    circle(ctx,X(s.hour),Y(oxygen),4,'#fff4d8');for(const h of [0,6,12,18,23])textAt(ctx,h+' h',X(h),390,'#d2dedf',12,'center');
  },pointer(x,y,start){if(start && x<350)lower(false);},dispose(){log.removeEventListener('click',intercept,true);}};
}
function impactRig(ui){
  const r=rigTools(ui);r.plinth(4.9,2.6);
  const dispose=setBenchEnvironment(ui,r,'workshop',0x807d73,7.1,3.9);
  const orbit=benchOrbit(ui,r,'impact',{target:[0,1.13,0],radius:7.2,heading:33,minPitch:10,maxPitch:26,initialPitch:14});
  for(const x of [-1.2,1.2]){r.rod([x,.05,-.4],[x,2.69,-.4],.053,0xacbbc0,r.steel);r.cyl(x,.12,-.4,.16,.19,.18,0x52626b);}
  r.box(0,2.72,-.4,2.7,.18,.34,0x3e535e);
  const carriage=r.group();r.box(0,.7,-.4,2.53,.19,.3,0x5b727a,r.steel,carriage);
  r.ell(0,.73,.03,.52,.65,.49,0x9caca7,r.steel,carriage);r.ell(0,.55,.32,.15,.20,.20,0xa0ada6,r.steel,carriage);
  const pad=r.group();for(let i=0;i<8;i++)r.box(0,(i+.5)/8,.09,1.43,.118,1.18,i%2?0xb37f49:0xc4a079,{...r.finishes.porous,bevel:.022},pad);
  r.box(0,.07,0,2,.14,1.6,0x909da1,r.steel);
  let gap=0;
  function release(){
    ui.animate(1900,p=>{
      const approach=unitInterval(p/.3);gap=.63*(1-approach*approach);
      ui.state.t=Math.round(100*unitInterval((p-.3)/.7));
    });
  }
  ui.button('Run slow-motion drop',release);
  return {paint(ctx,s){const t=s.t/100,compressed=s.d*(2*t-t*t),h=.19+(s.d-compressed)*.018;
    orbit.aim();pad.scale.y=h;pad.position.y=.14;carriage.position.y=.14+h-.08+gap;
    r.draw(ctx);r.tag(ctx,[0,2.95,0],gap>0?'Approaching liner':'Guided headform');r.tag(ctx,[1.55,.68,.5],compressed.toFixed(1)+' mm compressed');
    roundBox(ctx,21,338,678,58,7,'#172a34e8');textAt(ctx,'Average stopping force',37,367,'#d5dedb',16);textAt(ctx,(.5*s.m*s.v*s.v/s.d).toFixed(2)+' kN',309,367,'#ffd294',22,'center');
    textAt(ctx,gap>0?'Release above liner':'Speed  '+(s.v*(1-t)).toFixed(2)+' m/s',661,367,'#e7f0ed',17,'right');
  },pointer:orbit.pointer,dispose,tap:release};
}
function alignmentRig(ui){
  const r=rigTools(ui),space=planetaryScene(r,ui.redraw);
  r.keyLight.position.set(-10,0,0);
  const sun=space.sun(.56),earth=space.earth(),moon=space.moon();
  sun.position.x=-2.15;earth.position.x=.88;earth.scale.setScalar(.63);earth.rotation.y=-2.1;
  // Evaluate the shadow after the surface, clouds and atmosphere. With parallel
  // light along +x the shadow position is measured in the world's yz plane.
  const centre={value:new THREE.Vector2()},radius={value:.07},enabled={value:1};
  function eclipseShade(body,code){
    const surface=body.material.onBeforeCompile;
    body.material.customProgramCacheKey=()=>code;
    body.material.onBeforeCompile=shader=>{
      surface(shader);
      Object.assign(shader.uniforms,{shadowCentre:centre,shadowRadius:radius,solarMode:enabled});
      shader.vertexShader='varying vec3 sunlitPoint;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nsunlitPoint=(modelMatrix*vec4(transformed,1.)).xyz;');
      shader.fragmentShader='varying vec3 sunlitPoint;uniform vec2 shadowCentre;uniform float shadowRadius,solarMode;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',code+'\n#include <opaque_fragment>');
    };
  }
  eclipseShade(earth,`
    float dist=length(sunlitPoint.yz-shadowCentre);
    float obscured=(1.-smoothstep(shadowRadius*.34,shadowRadius*1.9,dist))*solarMode*step(sunlitPoint.x,.88);
    outgoingLight*=1.-.94*obscured;
  `);
  eclipseShade(moon,`
    float dist=length(sunlitPoint.yz)/.19;
    float umbra=(1.-smoothstep(${umbraToMoon-.18},${umbraToMoon+.18},dist))*(1.-solarMode);
    outgoingLight*=mix(vec3(1.),vec3(.54,.105,.042),umbra);
  `);
  const guideFinish={emissive:0xb3cbdf,transparent:true,opacity:.10,depthWrite:false,side:THREE.DoubleSide};
  const solarCone=r.mesh(new THREE.ConeGeometry(1,1,40,1,true),0x000000,guideFinish);
  // Terminate the truncated cone at the lunar plane, at the observer's umbra radius.
  const lunarDistance=2.32-earth.position.x;
  const lunarCone=r.mesh(new THREE.CylinderGeometry(.19*umbraToMoon,.63,lunarDistance,40,1,true),0x000000,guideFinish);
  lunarCone.position.x=earth.position.x+lunarDistance/2;
  solarCone.rotation.z=lunarCone.rotation.z=-Math.PI/2;
  const cam=ui.range('orbit','Viewing angle',-50,55,18);
  const guide=ui.select('shadow-guide','Shadow cone',['Visible','Hidden']);
  const orbitDrag=horizontalOrbitDrag(cam, .19, ui.redraw);
  let sx,sy,off,miss,dragMoon;
  return {paint(ctx,s){
    ctx.save();ctx.beginPath();ctx.rect(365,0,355,420);ctx.clip();
    ctx.fillStyle='#0b1420';ctx.fillRect(365,0,355,420);
    // Frame the two centres together, including a Moon clear of the umbra.
    const radiusPx=Math.min(64,335/(Math.abs(s.offset)+2.12));
    eclipseObserver(ctx,542-s.offset*radiusPx/2,234-s.miss*radiusPx/2,radiusPx,s);ctx.restore();
    const a=(+cam.value-41)*Math.PI/180;
    const distance=s.mode?10.7:9.3;
    // Lift the camera near a lengthwise view to keep the Moon accessible.
    const lift=Math.max(0,(-a-.60)/.99)*.72;
    const reach=distance*Math.cos(lift)-3.35*Math.sin(lift);
    const height=3.35*Math.cos(lift)+distance*Math.sin(lift);
    r.aim([reach*Math.sin(a),height,reach*Math.cos(a)],[s.mode?0:-.54,0,0]);
    const unit=s.mode ? .19 : .37;
    moon.position.set(s.mode?2.32:-.66,-s.miss*unit,s.offset*unit);
    centre.value.set(moon.position.y,moon.position.z);radius.value=.11*s.size;enabled.value=s.mode?0:1;
    moon.scale.setScalar(.19*(s.mode?1:s.size));
    solarCone.visible=!s.mode && guide.selectedIndex===0;
    lunarCone.visible=!!s.mode && guide.selectedIndex===0;
    // For centred discs the umbra just reaches the facing surface at
    // equal apparent radii. A smaller Moon leaves an annular view.
    const length=(earth.position.x-.63-moon.position.x)*s.size;
    solarCone.position.copy(moon.position);solarCone.position.x+=length/2;
    solarCone.scale.set(.19*s.size,length,.19*s.size);
    r.draw(ctx);
    // Offset labels across the apparent line of the eclipse as the camera turns.
    const [sx,sy]=r.project(sun.position.toArray()),[ex,ey]=r.project(earth.position.toArray());
    const span=Math.hypot(ex-sx,ey-sy),dx=(ey-sy)/span,dy=(sx-ex)/span;
    function label(body,words,gap){
      const [x,y]=r.project(body.position.toArray()),w=words==='Sun'?42:53;
      const left=Math.max(4,Math.min(ui.w-w-4,x+gap*dx-w/2));
      const top=Math.max(4,Math.min(ui.h-52,y+gap*dy-11));
      roundBox(ctx,left,top,w,22,6,'#102332ed');
      textAt(ctx,words,left+w/2,top+11,'#f4f5ed',13,'center');
    }
    label(sun,'Sun',s.mode?64:70);label(earth,'Earth',-68);
    label(moon,'Moon',34+10*Math.abs(dx));
    ctx.fillStyle='#182737';ctx.fillRect(365,0,355,51);textAt(ctx,'Observer view',383,28,'#eff4f0',18);
    textAt(ctx,'Positions and sizes illustrative',15,397,'#dbe4e5',13);
  },pointer(x,y,start){
    if(start){
      const [mx,my]=r.project(moon.position.toArray());
      dragMoon=Boolean(r.pick(x,y,[moon])) || Math.hypot(x-mx,y-my)<14;
      sx=x;sy=y;off=ui.state.offset;miss=ui.state.miss;
    }
    if(!dragMoon){orbitDrag(x,y,start);return;}
    if(start)return;
    gallerySet('stem-offset',(off+(x-sx)/57).toFixed(2));
    gallerySet('stem-miss',(miss+(y-sy)/67).toFixed(2));
  },
  dispose:space.dispose};
}
