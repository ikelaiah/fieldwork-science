function specimenTexture(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  let seed=7371;const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  draw(c.getContext('2d'),w,h,rand);
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
function greenhouseLeaf(){
  const points=[],uv=[],indices=[],rows=14,cols=6;
  for(let i=0;i<=rows;i++){
    const u=i/rows;
    for(let j=0;j<=cols;j++){
      const v=2*j/cols-1;
      const width=.35*Math.pow(Math.sin(Math.PI*u),.85)*(1.15-.28*u);
      const camber=.13*Math.sin(Math.PI*u)-.16*u*u-.070*v*v*Math.sin(Math.PI*u);
      points.push(u,camber+.018*v*Math.sin(2*Math.PI*u),v*width);
      uv.push(u,(v+1)/2);
      if(i&&j){const a=i*(cols+1)+j;indices.push(a-cols-2,a-cols-1,a,a-cols-2,a,a-1);}
    }
  }
  const g=new THREE.BufferGeometry();g.setIndex(indices);g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
function nurseryRig(ui){
  const r=rigTools(ui);
  const back=specimenTexture(640,256,(g,w,h)=>{
    g.fillStyle='#bac8ae';g.fillRect(0,0,w,h);
  });
  function updateWindow(){
    if(!hasImage(stemPhotos.seedling))return;
    const im=stemPhotos.seedling,g=back.image.getContext('2d');
    g.filter='blur(2px)';g.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*.30,-4,-4,648,264);g.filter='none';back.needsUpdate=true;
  }
  updateWindow();const refresh=()=>{updateWindow();if(ui.state)ui.redraw();};
  stemPhotos.seedling.addEventListener('load',refresh);r.scene.background=back;
  const bench=specimenTexture(256,96,(g,w,h,noise)=>{
    g.fillStyle='#a89a7f';g.fillRect(0,0,w,h);
    for(let i=0;i<330;i++){const y=noise()*h;g.strokeStyle=i%4?'#4d3c2d24':'#f2e6b83d';g.lineWidth=.4+noise()*1.2;
      g.beginPath();g.moveTo(0,y);g.bezierCurveTo(82,y+3,164,y-4,256,y+noise()*2);g.stroke();}
  });
  bench.wrapS=bench.wrapT=THREE.RepeatWrapping;bench.repeat.set(3,3);
  r.box(0,-.14,0,10,.18,4.9,0xe0d1b4,{map:bench,roughness:.86,bevel:.035});
  const clay=specimenTexture(160,128,(g,w,h,noise)=>{
    g.fillStyle='#c28364';g.fillRect(0,0,w,h);
    for(let i=0;i<6000;i++){g.fillStyle=i%3?'#6c35272b':'#fce3ae42';g.fillRect(noise()*w,noise()*h,1+noise()*1.2,1);}
    for(let i=0;i<38;i++){g.fillStyle='#5c443114';g.fillRect(0,noise()*h,w,.8);}
    for(let i=0;i<16;i++){const x=noise()*w;const fade=g.createLinearGradient(0,0,0,90);fade.addColorStop(0,'#f5e5c648');fade.addColorStop(1,'#f5e5c600');g.fillStyle=fade;g.fillRect(x,0,1+noise()*5,55+noise()*48);}
  });
  const soil=specimenTexture(192,192,(g,w,h,noise)=>{
    g.fillStyle='#443027';g.fillRect(0,0,w,h);
    for(let i=0;i<3200;i++){const x=noise()*w,y=noise()*h,r=.5+noise()*2.7;
      g.fillStyle=['#382c23','#554535','#8c714f','#30251f','#b9ac85'][i%11<8?i%4:4];
      g.beginPath();g.ellipse(x,y,r,r*.62,noise()*3,0,2*Math.PI);g.fill();}
  });
  const leaf=specimenTexture(192,112,(g,w,h,noise)=>{
    const wash=g.createLinearGradient(0,0,w,h);wash.addColorStop(0,'#6d9649');wash.addColorStop(.58,'#699048');wash.addColorStop(1,'#94ad58');g.fillStyle=wash;g.fillRect(0,0,w,h);
    for(let i=0;i<2000;i++){g.fillStyle=i%2?'#e8e7a918':'#344e3417';g.fillRect(noise()*w,noise()*h,2,1);}
    for(let side of [-1,1])for(let i=0;i<9;i++){
      const x=7+i*21,y=h/2;g.lineWidth=1;g.strokeStyle='#c5d88996';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+7,y+side*14,x+32,y+side*53);g.stroke();
      for(let k=1;k<=3;k++){const a=x+k*6,b=y+k*side*10;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+8,b+side*2,a+17,b+side*11);g.strokeStyle='#c5d87553';g.lineWidth=.65;g.stroke();}
    }
    g.strokeStyle='#c7d99f';g.lineWidth=2;g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();
  });
  const leafGeo=greenhouseLeaf(),stemGeo=new THREE.CylinderGeometry(.018,.026,1,9);
  const profile=[[.31,0],[.40,.015],[.55,.71],[.572,.725],[.58,.822],[.57,.84],[.518,.84],[.513,.79],[.48,.70]];
  const potGeo=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),48);
  const makePlant=x=>{
    const plant=r.group();plant.position.set(x,.78,0);
    const pot=r.mesh(potGeo,0xffffff,{map:clay,bumpMap:clay,bumpScale:.011,roughness:.9,side:THREE.DoubleSide});pot.position.set(x,-.025,0);
    r.cyl(x,.746,0,.511,.49,.06,0xf5dfc1,{map:soil,bumpMap:soil,bumpScale:.028,roughness:1});
    const foot=r.shadow(x,0,1.44,1.05);foot.position.y=-.043;
    const stem=r.mesh(stemGeo,0x79904a,{roughness:.7},plant);
    const blades=[];
    for(let i=0;i<8;i++){
      const group=new THREE.Group();plant.add(group);
      group.rotation.y=.25+i*2.42;
      const petiole=r.rod([0,0,0],[.115,.074,0],.011,0x839750,{roughness:.72},group);
      const blade=r.mesh(leafGeo,0xffffff,{map:leaf,bumpMap:leaf,bumpScale:.006,roughness:.56,side:THREE.DoubleSide},group);
      blade.position.set(.11,.071,0);blade.rotation.x=.07*Math.sin(i*2);blade.rotation.z=.14+.19*Math.sin(i);
      blades.push({group,blade,petiole});
    }
    return {pot,plant,stem,blades};
  };
  const xs=[-1.16,1.16],pots=xs.map(makePlant);
  const cloth=specimenTexture(96,96,(g,w,h)=>{
    g.clearRect(0,0,w,h);
    for(let k=0;k<w;k+=12){g.fillStyle='#46584cf0';g.fillRect(k,0,5,h);g.fillStyle='#617064';g.fillRect(0,k,w,5);g.fillStyle='#919b8270';g.fillRect(k,0,1,h);}
  });
  cloth.wrapS=cloth.wrapT=THREE.RepeatWrapping;cloth.repeat.set(5,3);
  const screen=r.mesh(new THREE.PlaneGeometry(2.12,1.65),0xd8e0d2,{map:cloth,transparent:true,depthWrite:false,roughness:1,side:THREE.DoubleSide});
  screen.position.set(xs[1],1.77,-.76);
  r.box(xs[1],2.60,-.76,2.21,.05,.055,0x6d756b,r.steel);
  const turn=ui.range('nursery-angle','View angle',-15,15,0);
  const view=ui.select('nursery-view','Plant view',['Both plants','Reference close-up','Test close-up']);
  let dragX,initialAngle;
  return {paint(ctx,s){
    const f=[.25,.5,1][s.shade],areas=[leafAreaAt(s.day,1),leafAreaAt(s.day,f)];
    screen.visible=f<1;screen.material.opacity=f===.25?.90:.53;
    for(let j=0;j<2;j++){
      const growth=Math.sqrt(areas[j]/12),h=.69+(growth-1)*.69,{stem,blades}=pots[j],brightness=j?(.72+.28*f):1;
      stem.scale.y=h;stem.position.y=h/2;
      blades.forEach(({group,blade},i)=>{
        group.position.set(0,h*(.23+i*.105),0);
        const size=[.56,.57,.60,.58,.51,.47,.35,.29][i]*growth;
        blade.scale.set(size,size,size);
        blade.material.color.setRGB(brightness*(i>5?1.06:.93),brightness*(i>5?1.03:.98),brightness*.89);
      });
    }
    const j=view.selectedIndex-1,close=j>=0,angle=+turn.value*Math.PI/180,d=close?3.15:5.19;
    const x=close?xs[j]:0,y=close?1.31+.15*s.day/10:1.0;
    r.aim([x+d*Math.sin(angle),y+(close?1.05:1.28),d*Math.cos(angle)],[x,y,0]);r.draw(ctx);
    if(close){fieldTag(ctx,17,351,265,j?'Test plant':'Reference plant',Math.round(100*(j?f:1))+'% light · '+areas[j].toFixed(1)+' cm²');}
    else for(let i=0;i<2;i++){
      const [px]=r.project([xs[i],.1,0]);fieldTag(ctx,Math.max(10,Math.min(507,px-101)),355,202,i?'Test plant':'Reference plant',Math.round(100*(i?f:1))+'% light · '+areas[i].toFixed(1)+' cm²');
    }
    roundBox(ctx,17,14,101,29,6,'#223c35e8');textAt(ctx,'Day '+s.day+' of 10',29,28,'#f7eed6',14);
  },pointer(x,y,start){if(start){dragX=x;initialAngle=+turn.value;}turn.value=initialAngle+(x-dragX)*.11;ui.redraw();},
  dispose(){stemPhotos.seedling.removeEventListener('load',refresh);back.dispose();}};
}

function phaseBench(ui){
  const r=rigTools(ui);
  const tile=specimenTexture(256,180,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#58666a');grad.addColorStop(.68,'#98a6a4');grad.addColorStop(1,'#71827e');g.fillStyle=grad;g.fillRect(0,0,w,h);
    const sun=g.createRadialGradient(20,35,0,20,35,170);sun.addColorStop(0,'#f3f0c987');sun.addColorStop(1,'#f3f0c900');g.fillStyle=sun;g.fillRect(0,0,w,h);
  });r.scene.background=tile;
  r.box(0,-.26,0,7,.13,6,0x66726d,{roughness:.77});
  r.box(0,-.08,0,2.15,.24,1.71,0x435d64,{...r.plastic,bevel:.065});
  r.box(0,.062,0,1.82,.07,1.50,0xe1dfd3,{roughness:.35,bevel:.033});
  const shadow=r.shadow(0,0,1.65,1.43);shadow.position.y=.10;
  const glassBase=.11,floor=.167;
  const glass=r.mesh(new THREE.LatheGeometry([
    [0,0],[.655,0],[.695,.015],[.714,.042],[.716,.12],[.716,1.35],
    [.735,1.36],[.741,1.375],[.731,1.389],[.713,1.39],[.694,1.374],
    [.689,1.33],[.689,.10],[.674,.061],[0,.057]
  ].map(p=>new THREE.Vector2(...p)),64),0xd8e9e8,{...r.glass,opacity:.085});glass.position.y=glassBase;glass.renderOrder=5;
  const print=specimenTexture(176,256,(g,w,h)=>{
    g.clearRect(0,0,w,h);g.fillStyle='#e7eddf';g.font='bold 17px sans-serif';g.fillText('mL',115,23);
    for(let ml=25;ml<=250;ml+=25){
      const yy=h-ml/260*h;g.fillRect(12,yy,ml%50?25:51,2.4);if(ml%50===0)g.fillText(String(ml),71,yy+6);
    }
  });
  const markings=r.mesh(new THREE.CylinderGeometry(.719,.719,1.301,18,1,true,.05,.96),0xffffff,
    {map:print,transparent:true,depthWrite:false,roughness:.76});
  markings.position.y=floor+.65;markings.renderOrder=6;
  const liquid=r.cyl(0,0,0,.685,.672,1,0xb7d7dc,{transparent:true,opacity:.19,depthWrite:false,roughness:.12,envMapIntensity:1.25});liquid.renderOrder=2;
  const meniscus=r.mesh(new THREE.LatheGeometry([[.001,0],[.56,0],[.65,.003],[.675,.009],[.688,.020]].map(p=>new THREE.Vector2(...p)),64),
    0xc7e2e3,{transparent:true,opacity:.34,roughness:.09,envMapIntensity:1.42,side:THREE.DoubleSide,depthWrite:false});meniscus.renderOrder=3;
  const cracks=specimenTexture(160,160,(g,w,h,noise)=>{
    const cloud=g.createRadialGradient(65,107,1,73,105,102);cloud.addColorStop(0,'#d6e5e2');cloud.addColorStop(.58,'#a6c5cc');cloud.addColorStop(1,'#7c9ba5');g.fillStyle=cloud;g.fillRect(0,0,w,h);
    for(let n=0;n<80;n++){
      const x=noise()*w,y=noise()*h;g.fillStyle='#dce7e359';g.beginPath();g.ellipse(x,y,.5+noise()*1.5,.55+noise()*1.2,0,0,Math.PI*2);g.fill();
    }
    for(const [sx,sy,dx,dy] of [[3,28,66,83],[132,155,-34,-64],[145,52,-38,24]]){
      let x=sx,y=sy;g.beginPath();g.moveTo(x,y);
      for(let j=0;j<6;j++){x+=dx/6+(noise()-.5)*8;y+=dy/6+(noise()-.5)*9;g.lineTo(x,y);if(j===3){g.lineTo(x+9,y-11);g.moveTo(x,y);}}
      g.strokeStyle='#eef8f1a6';g.lineWidth=1;g.stroke();
    }
  });
  const ice=r.group(),block=r.mesh(housingGeometry(1,1,1,.115),0xf0ffff,
    {map:cracks,roughness:.13,metalness:0,envMapIntensity:1.55,transparent:true,opacity:.57,depthWrite:false},ice);
  block.rotation.y=.26;block.renderOrder=1;
  function bubbleSet(count,colour,opacity,parent){
    const geo=new THREE.SphereGeometry(1,9,6),mat=new THREE.MeshStandardMaterial({color:colour,metalness:0,roughness:.12,transparent:true,opacity,depthWrite:false});
    const batch=new THREE.InstancedMesh(geo,mat,count);batch.frustumCulled=false;parent.add(batch);return batch;
  }
  const form=new THREE.Object3D(),trapped=bubbleSet(28,0xebf7f5,.58,ice);
  for(let i=0;i<trapped.count;i++){
    const u=(i*.61803)%1,v=(i*.4189)%1;
    form.position.set(.46*(u-.5),-.36+.50*v,.42*Math.sin(i*2.45)*u);const size=.010+.027*(1-v);form.scale.set(size,size*1.45,size);
    form.updateMatrix();trapped.setMatrixAt(i,form.matrix);
  }
  const boiling=bubbleSet(44,0xd0e8ec,.67,r.scene);boiling.renderOrder=4;
  const dew=bubbleSet(35,0xe8f4f4,.61,r.scene);dew.renderOrder=5;
  for(let i=0;i<dew.count;i++){
    const a=.7+(i*.613%1)*4.9,y=.77+(i*.3713%1)*.62,rad=.008+.015*(i*.723%1);
    form.position.set(.684*Math.sin(a),y,.684*Math.cos(a));form.scale.set(rad,rad*1.26,rad*.7);form.updateMatrix();dew.setMatrixAt(i,form.matrix);
  }
  r.aim([1.05,1.98,3.32],[0,.75,0]);
  return {paint(ctx,s){
    const {solid,liquid:wet,gas,temp,phase}=waterPhaseAt(s.heat),{side,level,iceBase}=waterColumn(solid,wet);
    liquid.visible=meniscus.visible=level>.003;liquid.scale.y=Math.max(.001,level);liquid.position.y=floor+.5*level;meniscus.position.y=floor+level;
    ice.visible=solid>.0001;ice.scale.setScalar(side);ice.position.set(-.043,floor+iceBase+side*.5,.012);ice.rotation.y=.12*s.heat/36;
    boiling.visible=gas>0&&wet>.006;dew.visible=gas>0&&wet>.001;
    if(boiling.visible){
      for(let i=0;i<boiling.count;i++){
        const f=(s.heat*.081+i*.618034)%1,a=i*2.399,rad=.52*Math.sqrt((i*.4142)%1);
        const radius=Math.min(level*.10,(.009+.022*f)*(.65+.65*(i*.917%1)));
        form.position.set(Math.cos(a)*rad+.012*Math.sin(f*11+i),floor+f*level,Math.sin(a)*rad);
        form.scale.set(radius,radius*1.12,radius);form.updateMatrix();boiling.setMatrixAt(i,form.matrix);
      }
      boiling.instanceMatrix.needsUpdate=true;
    }
    r.draw(ctx);fieldTag(ctx,15,351,ui.w-30,'Thermometer',temp.toFixed(0)+' °C · '+phase);
  },dispose(){tile.dispose();}};
}
