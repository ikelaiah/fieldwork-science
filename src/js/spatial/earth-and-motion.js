function buildTrolleyRail(r,{start=-3.5,step=.14,count=49}={}){
  r.plinth(7.8,1.4);
  for(const z of [-.39,.39])r.box(0,.06,z,7.75,.09,.10,0xbfc9c9,{...r.steel,roughness:.32,bevel:.011});
  r.box(0,.008,.58,7.65,.11,.20,0xbac1af,r.plastic);
  r.scaleMarks(count,0x202e36,(mark,i)=>{
    mark.position.set(start+i*step,.068,.58);mark.scale.set(.012,.012,i%10===0?.18:.08);
  });
}

function buildTrackTrolley(r,c){
    const g=r.group();r.box(0,.38,0,1.17,.24,.76,c,{...r.plastic,bevel:.044},g);
    r.box(0,.52,0,1,.045,.62,0xc2c8c6,{...r.steel,bevel:.012},g);
    for(const sign of [-1,1])r.box(sign*.589,.36,0,.022,.12,.45,0x2d383a,r.rubber,g);
    for(const x of [-.41,.41])for(const z of [-.37,.37]){
      const wheel=r.cyl(x,.22,z,.135,.135,.10,0x273139,r.rubber,g);wheel.rotation.x=Math.PI/2;
      const hub=r.cyl(x,.22,z+Math.sign(z)*.05,.055,.055,.025,0xbdc5c3,r.steel,g);hub.rotation.x=Math.PI/2;
    }
    r.shadow(0,0,1.42,1.13,g);return g;
}

function collisionTrack(ui){
  const r=rigTools(ui);
  const dispose=setBenchEnvironment(ui,r,'workshop',0x827d72,10,3.6);
  const orbit=benchOrbit(ui,r,'collision',{target:[0,.34,0],radius:8.1,heading:10,minPitch:8,maxPitch:30,initialPitch:20});
  buildTrolleyRail(r);
  const carts=[0xa94432,0x326e85].map(c => buildTrackTrolley(r,c));
  const cam=ui.select('camera','Track camera',['Angled','Fixed side']);
  return {dispose,pointer:orbit.pointer,paint(ctx,s){const timing=collisionTiming(s),p=collisionPositions(s,s.progress),after=s.progress*timing.end>=timing.impact;
    orbit.enable(cam.value==='Angled');
    if(cam.value==='Angled')orbit.aim();else r.aim([0,.73,7.6],[0,.34,0]);
    carts.forEach((g,i)=>{g.position.x=(p[i]-360)/100;});r.draw(ctx);
    for(let i=0;i<2;i++){const v=after?(i?timing.afterB:timing.afterA):(i?s.velocityB:s.velocityA);
      r.tag(ctx,[carts[i].position.x,i?.91:1.19,0],(i?'B  ':'A  ')+formatSigned(v,2)+' m/s');}
    for(let i=0;i<5;i++)r.tag(ctx,[-3.5+i*1.4,-.27,.62],i+' m');
    roundBox(ctx,14,363,290,36,6,'#192e36ed');
    textAt(ctx,(s.progress*timing.end).toFixed(3)+' s   ·   '+(after?'After impact':'Before impact'),27,381,'#e1eae7',18);
  }};
}
function geologySection(ui){
  const r=rigTools(ui),turn=ui.range('azimuth','Turn landscape',-44,44,18);
  const disposeRoom=scenePanorama(r.scene,'hillside',ui.redraw,{brightness:.7,blur:.075});
  let drag;
  const edges=[
    [-1.4,-1.4,-1.4,-1.4,-1.4,-1.4,-1.4],[-.96,-.83,-1.0,-1.03,-.87,-.93,-.83],
    [-.7,-.47,-.50,-.64,-.63,-.49,-.44],[-.34,-.04,-.12,-.22,-.32,-.15,-.11],
    [.15,.46,.30,.11,-.02,.12,.25],[.27,.68,.47,.17,.04,.20,.32],
    [.48,.99,.78,.26,.11,.29,.47]
  ];
  const colors=[0x934d3f,0x826b68,0xad8872,0xb0a08b,0xc49764,0x827e59];
  // Fine bedding and mineral flecks are baked once; the moving parcel stays separate.
  const layerTile=document.createElement('canvas');layerTile.width=192;layerTile.height=128;
  const ink=layerTile.getContext('2d');
  ink.fillStyle='#f4f0e6';ink.fillRect(0,0,192,128);
  let seed=913;
  const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<2400;i++){
    ink.fillStyle=i%4?'#38332718':'#fffdf38a';
    ink.fillRect(noise()*192,noise()*128,.5+noise()*2,.5+noise()*1.3);
  }
  for(let i=0;i<21;i++){
    const y=noise()*128,amp=noise()*2;
    ink.beginPath();for(let x=0;x<=192;x+=4){
      const h=y+amp*Math.sin(x*Math.PI/96)+.8*Math.sin(x*Math.PI/32);
      if(x)ink.lineTo(x,h);else ink.moveTo(x,h);
    }
    ink.lineWidth=.3+noise();ink.strokeStyle='#46372e2b';ink.stroke();
  }
  const beds=new THREE.CanvasTexture(layerTile);beds.colorSpace=THREE.SRGBColorSpace;
  beds.wrapS=beds.wrapT=THREE.RepeatWrapping;beds.repeat.set(.9,1.35);
  for(let k=0;k<colors.length;k++){
    const sh=new THREE.Shape();for(let i=0;i<7;i++){const x=-2.5+i*5/6;i?sh.lineTo(x,edges[k][i]):sh.moveTo(x,edges[k][i]);}
    for(let i=6;i>=0;i--)sh.lineTo(-2.5+i*5/6,edges[k+1][i]);sh.closePath();
    const rock=r.mesh(new THREE.ExtrudeGeometry(sh,{depth:1.65,bevelEnabled:false}),colors[k],k>=2 && k<=4?{map:beds,roughness:.96}:r.finishes.porous);rock.position.z=-.825;
  }
  for(let i=0;i<16;i++){
    const t=(i*.618034)%1,j=Math.floor(5.99*t),f=5.99*t-j,y=edges[6][j]*(1-f)+edges[6][j+1]*f;
    const o=r.mesh(new THREE.DodecahedronGeometry(.065+.065*((i*.417)%1)),i%2?0x887e6f:0x9b9180,{flatShading:true,roughness:1});
    o.position.set(-2.5+5*t,y+.04,((i*.713)%1)*1.5-.75);o.scale.set(1.45,.62,1);o.rotation.y=i*1.6;
  }
  const grainCount=88;
  const grains=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),
    new THREE.MeshStandardMaterial({roughness:.96,flatShading:true}),grainCount);
  const grain=new THREE.Object3D();r.scene.add(grains);
  for(let i=0;i<grainCount;i++){
    const f=(i*.61803399)%1,k=i%6,t=f*5.99,j=Math.floor(t),mix=t-j;
    const top=edges[k+1][j]*(1-mix)+edges[k+1][j+1]*mix;
    const low=edges[k][j]*(1-mix)+edges[k][j+1]*mix;
    const y=low+(top-low)*(.2+.55*((i*.417)%1));
    grain.position.set(-2.5+5*f,y,.83);
    grain.scale.set(.018+(i%4)*.009,.009,.011);grain.rotation.set(i*.31,i*.66,.15*Math.sin(i));grain.updateMatrix();
    grains.setMatrixAt(i,grain.matrix);grains.setColorAt(i,new THREE.Color(colors[k]-0x191918));
  }
  const marker=r.ell(0,0,.90,.12,.12,.12,0xffdd87,{emissive:0xb56e19,emissiveIntensity:.42});
  const locations={igneous:[-1.65,.98],sediment:[.80,.12],sedimentary:[.24,-.13],metamorphic:[.04,-.77],magma:[-1.11,-1.19]};
  let current,from,to,anim=0,start=0,manual=false;
  const scrub=ui.range('parcel','Replay parcel movement',0,100,100,1,()=>{manual=true;ui.redraw();});
  return {paint(ctx,s){
    const place=s.last?.id==='uplift'?'outcrop':s.state;
    if(current!==place){
      to=place==='outcrop'?[-1.65,.98]:locations[place];
      from=current?[marker.position.x,marker.position.y]:to;current=place;manual=false;start=performance.now();
    }
    const f=manual?+scrub.value/100:reducedMotion.matches?1:smoothInterval((performance.now()-start)/1350);
    if(!manual)scrub.value=Math.round(f*100);
    marker.position.set(from[0]+(to[0]-from[0])*f,from[1]+(to[1]-from[1])*f,.91);
    if(!manual&&f<1&&!anim)anim=requestAnimationFrame(()=>{anim=0;ui.redraw();});
    const a=+turn.value*Math.PI/180;r.aim([8.8*Math.sin(a),3.05,8.8*Math.cos(a)],[0,-.15,0]);r.draw(ctx);
    r.tag(ctx,[marker.position.x,marker.position.y+.34,.91],'Tracked parcel','#ffe1a4');
    ctx.fillStyle='#203039';ctx.fillRect(440,0,280,420);const rock=rockStates[s.state];
    const img=rock.image?expansionAssets[rock.image]:s.state==='magma'?labPhotos.melt:labPhotos.sand;
    ctx.save();ctx.beginPath();ctx.rect(454,64,252,220);ctx.clip();fitImage(ctx,img,580-126*s.zoom,174-110*s.zoom,252*s.zoom,220*s.zoom);ctx.restore();
    textAt(ctx,'Hand lens',457,39,'#f4e4bd',18);textAt(ctx,rock.name,456,315,'#eff2e8',18);
    textAt(ctx,s.last?s.last.name:'Starting specimen',456,347,'#c4d4cd',15);
    const position={igneous:'Exposed outcrop',sediment:'Surface deposit',sedimentary:'Buried sediment beds',metamorphic:'Deeper crust',magma:'Melt within the crust'};
    roundBox(ctx,9,378,215,31,6,'#22383dee');
    textAt(ctx,place==='outcrop'?'Exposed outcrop':position[s.state],18,394,'#d6e4dc',16);
  },pointer(x,y,start){
    if(start){drag={x,angle:+turn.value};return;}
    turn.value=draggedCameraYaw(drag.angle, x-drag.x, .22);ui.redraw();
  },dispose(){cancelAnimationFrame(anim);disposeRoom();}};
}

function coastalShelf(ui){
  const r=rigTools(ui),gauge=ui.select('gauge','Reference gauge depth',coastDepths.map(n=>n+' m'));
  gauge.value='300 m';
  const clock=ui.range('wave-time','Time since offshore crest (min)',0,180,14,1);
  // Eight 50 km segments; travel time integrates 1/sqrt(g h) over linear depth.
  ui.button('Follow a crest',()=>{const start=+clock.value;ui.animate(6500,p=>{clock.value=(start+90*p)%181;});});
  const hr=coastDepths,arrival=[0];
  for(let i=1;i<hr.length;i++)arrival.push(arrival[i-1]+100000/(Math.sqrt(9.81)*(Math.sqrt(hr[i-1])+Math.sqrt(hr[i])))/60);
  const sky=document.createElement('canvas');sky.width=640;sky.height=320;
  const pen=sky.getContext('2d'),light=pen.createLinearGradient(0,0,0,320);
  light.addColorStop(0,'#668ea9');light.addColorStop(.47,'#c9dbe0');light.addColorStop(.59,'#a7c6cc');light.addColorStop(1,'#486a76');pen.fillStyle=light;pen.fillRect(0,0,640,320);
  for(let ridge=0;ridge<3;ridge++){
    pen.beginPath();pen.moveTo(190,180);
    for(let x=190;x<=640;x+=3){const t=(x-190)/450;
      pen.lineTo(x,177-t*t*(65+ridge*2+17*Math.sin(t*6+ridge)+11*Math.sin(t*14-ridge))+ridge*4);}
    pen.lineTo(640,190+ridge*2);pen.lineTo(190,183);pen.closePath();pen.fillStyle=['#a6bdc2','#97b1b1','#87a4a2'][ridge];pen.fill();
  }
  const skyTex=new THREE.CanvasTexture(sky);skyTex.colorSpace=THREE.SRGBColorSpace;r.scene.background=skyTex;r.scene.environment=null;
  const strata=document.createElement('canvas');strata.width=256;strata.height=128;
  const ink=strata.getContext('2d');ink.fillStyle='#958067';ink.fillRect(0,0,256,128);
  let seed=532;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let k=0;k<34;k++){const y=random()*128;ink.beginPath();for(let x=0;x<=256;x+=4){const sy=y+3*Math.sin(x*Math.PI/128+y*.06)+1.2*Math.cos(x*Math.PI/32);if(x)ink.lineTo(x,sy);else ink.moveTo(x,sy);}ink.strokeStyle=k%3?'#63554167':'#ecdabc82';ink.lineWidth=1+random()*2;ink.stroke();}
  for(let i=0;i<1300;i++){ink.fillStyle=i%3?'#282b2528':'#fff6da55';ink.fillRect(random()*256,random()*128,1.5,1);}
  const rockTex=new THREE.CanvasTexture(strata);rockTex.colorSpace=THREE.SRGBColorSpace;rockTex.wrapS=rockTex.wrapT=THREE.RepeatWrapping;rockTex.repeat.set(.50,1);
  const floorAt=u=>{const j=Math.min(7,Math.floor(u)),f=u-j;return -.31-1.15*Math.sqrt((hr[j]*(1-f)+hr[j+1]*f)/4000);};
  const bedShape=new THREE.Shape();bedShape.moveTo(-4,-1.70);
  for(let i=0;i<=80;i++)bedShape.lineTo(i/10-4,floorAt(i/10));bedShape.lineTo(4,-1.70);bedShape.closePath();
  const bed=r.mesh(new THREE.ExtrudeGeometry(bedShape,{depth:2.10,bevelEnabled:false}),0xf1d1a4,{map:rockTex,roughness:.96});bed.position.z=-1.05;
  const segments=256,geometry=new THREE.PlaneGeometry(8,2.10,segments,1);geometry.rotateX(-Math.PI/2);
  const water=r.mesh(geometry,0x367d90,{roughness:.48});
  water.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 shelfPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshelfPosition=position;');
    shader.fragmentShader='varying vec3 shelfPosition;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float shoal=smoothstep(-2.5,4.,shelfPosition.x);
      float glint=.5+.5*sin(45.*shelfPosition.z+7.*sin(shelfPosition.x*2.+shelfPosition.z*4.));
      diffuseColor.rgb=mix(vec3(.014,.125,.18),vec3(.045,.35,.31),shoal)+.032*glint;`)
      .replace('#include <opaque_fragment>',`
        vec3 n=normalize(normal+vec3(.048*sin(shelfPosition.z*58.+shelfPosition.x*3.),.037*sin(shelfPosition.x*33.+shelfPosition.z*22.),0.));
        vec3 eye=normalize(vViewPosition);
        float grazing=pow(1.-max(dot(n,eye),0.),3.);
        float sheen=pow(max(dot(reflect(-eye,n),normalize(vec3(.30,.78,.54))),0.),24.);
        outgoingLight=mix(outgoingLight,vec3(.42,.58,.64),.43*grazing)+vec3(.54,.50,.35)*sheen;
        #include <opaque_fragment>`);
  };
  const faceGeo=new THREE.PlaneGeometry(8,1,segments,1);
  const cols=[];for(let row=0;row<2;row++)for(let i=0;i<=segments;i++){
    const c=new THREE.Color(row?0x204858:0x5aafba).lerp(new THREE.Color(row?0x407d7b:0x99d7c6),i/segments);cols.push(c.r,c.g,c.b);
  }
  faceGeo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
  const face=r.mesh(faceGeo,0xffffff,{vertexColors:true,roughness:.9});face.position.z=1.05;
  // A short shore beyond the last gauge provides a visual endpoint for the model.
  const bank=new THREE.Shape();bank.moveTo(4,-1.70);bank.lineTo(4,floorAt(8));
  bank.bezierCurveTo(4.11,-.32,4.16,-.05,4.31,.035);
  bank.lineTo(4.46,.12);bank.lineTo(4.67,.16);bank.lineTo(4.67,-1.70);bank.closePath();
  const shore=r.mesh(new THREE.ExtrudeGeometry(bank,{depth:2.10,bevelEnabled:false}),0xd9bf90,{map:rockTex,roughness:.96});shore.position.z=-1.05;
  const buoys=[0xe9ae38,0xc5493e].map(col=>{
    const g=r.group();r.cyl(0,.052,0,.068,.102,.105,col,{roughness:.44},g);
    r.cyl(0,.12,0,.043,.065,.045,0xf3e8d3,{roughness:.5},g);
    r.cyl(0,.193,0,.012,.014,.116,0x393f3f,r.steel,g);return g;
  });
  const turn=ui.range('shelf-turn','Camera orbit (°)',-20,20,0);
  const heading=Math.atan2(.24,9.75),radius=Math.hypot(.24,9.75);
  function surface(u,minutes){
    const i=Math.min(7,Math.floor(u)),f=u-i,depth=hr[i]+(hr[i+1]-hr[i])*f;
    const time=arrival[i]+100000*f/(Math.sqrt(9.81)*(Math.sqrt(hr[i])+Math.sqrt(depth)))/60;
    return shoalingReadings(depth,minutes).height*.077*Math.cos(2*Math.PI*(+clock.value-time)/minutes);
  }
  return {paint(ctx,s){
    const yaw=heading+Number(turn.value)*degreesToRadians;
    r.aim([.24+radius*Math.sin(yaw),3.15,radius*Math.cos(yaw)],[.24,-.42,0]);
    const v=water.geometry.attributes.position;
    const wall=faceGeo.attributes.position;
    for(let i=0;i<=segments;i++){
      const u=8*i/segments,y=surface(u,s.minutes),j=i+segments+1;
      v.setY(i,y);v.setY(j,y);wall.setY(i,y);wall.setY(j,floorAt(u));
    }
    v.needsUpdate=true;wall.needsUpdate=true;water.geometry.computeVertexNormals();
    const a=hr.indexOf(parseInt(gauge.value)),b=hr.indexOf(s.depth);
    [a,b].forEach((n,i)=>buoys[i].position.set(n-4,surface(n,s.minutes),i?.32:-.26));r.draw(ctx);
    const pa=r.project(buoys[0].position.toArray()),pb=r.project(buoys[1].position.toArray());
    const tooClose=Math.abs(pa[0]-pb[0])<40;
    for(const [idx,[px,py],word] of [[0,pa,'A'],[1,pb,'B']]){
      const cy=Math.max(37,py-14-(tooClose?idx*20:0));roundBox(ctx,px-10,cy-10,20,19,4,'#1c3038dc');textAt(ctx,word,px,cy,idx?'#ffbb9e':'#ffdf94',13,'center');
    }
    roundBox(ctx,12,9,380,26,6,'#193944e8');textAt(ctx,'Wave height exaggerated · 50 km between stations',24,22,'#eef5ed',13);
    const A=shoalingReadings(hr[a],s.minutes),B=shoalingReadings(hr[b],s.minutes);
    roundBox(ctx,16,367,687,46,5,'#243d48');textAt(ctx,'A  '+A.height.toFixed(2)+' m   ·   '+A.wavelength.toFixed(0)+' km',28,382,'#ffe3ab',13);
    textAt(ctx,'B  '+B.height.toFixed(2)+' m   ·   '+B.wavelength.toFixed(0)+' km',28,400,'#d9f1f1',13);
    textAt(ctx,'Arrival difference  '+(arrival[b]-arrival[a]).toFixed(1)+' min',686,390,'#e3eae7',15,'right');
  },pointer:horizontalOrbitDrag(turn, .19, ui.redraw),tap(x,y){
    let nearest=0,distance=Infinity;
    for(let i=0;i<hr.length;i++){const [gx,gy]=r.project([i-4,surface(i,ui.state.minutes),.32]);const d=Math.hypot(x-gx,y-gy);if(d<distance){distance=d;nearest=i;}}
    if(distance<60)gallerySet('shoal-depth',hr[nearest]);
  },dispose(){skyTex.dispose();}};
}
