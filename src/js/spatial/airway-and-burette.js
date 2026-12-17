// A single tile wraps the thin capillary mesh around each air sac.
function airSacTexture(){
  const tile=document.createElement('canvas');tile.width=256;tile.height=128;
  const g=tile.getContext('2d'),image=g.createImageData(256,128);
  const cols=12,rows=6,tau=Math.PI*2,sites=[];
  let seed=4109;
  const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<cols*rows;i++)sites.push([.12+.76*noise(),.12+.76*noise()]);
  // Distance between the two nearest tissue patches defines a connected capillary web.
  // Warp the sampling coordinates to avoid straight segments. The longitude repeats.
  for(let y=0;y<128;y++)for(let x=0;x<256;x++){
    const u=x/256,v=y/128;
    const px=u*cols+.23*Math.sin(tau*(u*2+v*2))+.09*Math.sin(tau*(u*5-v));
    const py=v*rows+.28*Math.sin(tau*(u*3-v))+.11*Math.sin(tau*(u+v*4));
    const col=Math.floor(px),row=Math.floor(py);
    let first=10,second=10;
    for(let j=row-1;j<=row+1;j++)for(let i=col-1;i<=col+1;i++){
      const site=sites[((j%rows+rows)%rows)*cols+(i%cols+cols)%cols];
      const dx=i+site[0]-px,dy=j+site[1]-py,d=dx*dx+dy*dy;
      if(d<first){second=first;first=d;}else if(d<second)second=d;
    }
    const gap=Math.sqrt(second)-Math.sqrt(first);
    const vessel=Math.exp(-gap*gap*140),soft=Math.exp(-gap*gap*20);
    const grain=4*(noise()-.5)+3*Math.sin(tau*(u+v*2));
    const n=4*(y*256+x);
    image.data[n]=248-42*vessel-10*soft+grain;
    image.data[n+1]=207-85*vessel-17*soft+grain;
    image.data[n+2]=192-68*vessel-11*soft+grain;image.data[n+3]=255;
  }
  g.putImageData(image,0,0);
  const map=new THREE.CanvasTexture(tile);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=THREE.RepeatWrapping;
  return map;
}

function airwayModel(ui){
  const r=rigTools(ui),zoom=ui.range('airway','Chest → air sac',0,100,0);
  const target=[.68,-.55,.34],pink=0xf9e2d4;
  const turn=ui.range('chest-turn','Turn chest model (°)',-18,18,0);
  const backdrop=document.createElement('canvas');backdrop.width=334;backdrop.height=420;
  const room=new THREE.CanvasTexture(backdrop);room.colorSpace=THREE.SRGBColorSpace;
  const quiet=new THREE.Color(0x293e46);
  function paintRoom(){
    const ink=backdrop.getContext('2d');
    ink.fillStyle='#374b51';ink.fillRect(0,0,334,420);
    if(hasImage(labImage)){
      // Frame the window and back bench behind the teaching model.
      const height=labImage.naturalHeight*.71,width=height*334/420;
      ink.save();ink.filter='blur(2px)';ink.drawImage(labImage,0,0,width,height,-4,-4,342,428);ink.restore();
    }
    ink.fillStyle='#182f3980';ink.fillRect(0,0,334,420);room.needsUpdate=true;
  }
  paintRoom();
  const releaseRoom=watchImages([labImage],()=>{paintRoom();ui.redraw();});
  const jump=ui.button('Inspect air sac',()=>{zoom.value=+zoom.value>66?0:100;ui.redraw();});
  const lobes=[];for(const side of [-1,1])lobes.push(r.ell(side*.53,-.15,0,.45,.97,.36,0xd99ba5,{transparent:true,opacity:.21,depthWrite:false,roughness:.85}));
  r.tube([[0,1.35,0],[0,.89,0],[0,.44,0]],.093,0xc5a29b);
  for(let i=0;i<9;i++)r.cyl(0,.49+i*.097,0,.097,.097,.025,0xe3c9bb);
  for(const side of [-1,1]){
    r.tube([[0,.47,0],[side*.25,.21,.10],[side*.53,-.14,.21],[side*.67,-.48,.33]],.063,0xc69d91);
    for(let i=0;i<5;i++){
      const a=i*.19;r.tube([[side*(.32+a*.32),.14-a*.47,.13],[side*(.47+a*.30),.28-a*.66,.17],[side*(.69+a*.22),.35-a*.9,.16]],.029,0xd5ac9e);
    }
  }
  const sac=r.group();sac.position.set(...target);
  const capillaries=airSacTexture();
  for(let i=0;i<8;i++){const a=i*Math.PI/4;const alveolus=r.ell(.078*Math.cos(a),.068*Math.sin(a),.012*Math.cos(a*2),.064,.065,.061,pink,{map:capillaries,roughness:.72},sac);alveolus.rotation.y=a;}
  // A section through one alveolus exposes its air space and the exchange surface.
  const shell=new THREE.SphereGeometry(1,24,16,0,2*Math.PI,.94,Math.PI-.94);
  const cutaway=r.mesh(shell,pink,{map:capillaries,roughness:.78,side:THREE.DoubleSide},sac);
  cutaway.rotation.x=Math.PI/2;cutaway.scale.set(.079,.064,.066);cutaway.position.z=.126;
  cutaway.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb=vec3(.66,.345,.305);');
  };
  const lip=r.mesh(new THREE.TorusGeometry(.079*Math.sin(.94),.0016,6,48),0xf3c4ae,{roughness:.65},sac);
  lip.scale.y=.066/.079;lip.position.z=.126+.064*Math.cos(.94);
  const pipe=[[.54,-.59,.43],[.62,-.64,.46],[.73,-.62,.48],[.78,-.54,.45],[.77,-.48,.41]];
  const vessel=r.tube(pipe,.019,0xd88582,{roughness:.47,transparent:true,opacity:.56,depthWrite:false});
  // The translucent inspection vessel exposes three red cells in its lumen.
  const centreline=vessel.geometry.parameters.path;
  const cells=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),
    new THREE.MeshStandardMaterial({color:0xa94742,roughness:.54}),3);
  const cell=new THREE.Object3D();
  [.21,.52,.84].forEach((f,i)=>{
    cell.position.copy(centreline.getPointAt(f));cell.scale.set(.014,.006,.010);
    cell.rotation.z=.37+f;cell.updateMatrix();cells.setMatrixAt(i,cell.matrix);
  });
  r.scene.add(cells);
  const gas=r.ell(0,0,0,.011,.011,.011,0xf9d377,{emissive:0xffe899,emissiveIntensity:.3});
  const breath=r.ell(0,0,0,.04,.04,.04,0x75dada);let drag;
  return {paint(ctx,s){const k=+zoom.value/100,e=k*k*(3-2*k);
    const at=[target[0]*e,target[1]*e,target[2]*e],distance=4.95*Math.pow(.148,e);
    jump.textContent=k>.66?'Return to chest':'Inspect air sac';
    cells.visible=k>.52;
    turn.disabled=k>.67;
    const yaw=(turn.disabled?0:+turn.value*(1-e))*degreesToRadians;
    r.scene.background=turn.disabled?quiet:room;
    r.aim([at[0]+distance*(.05+Math.sin(yaw)),at[1]+distance*.06,at[2]+distance*Math.cos(yaw)],at);
    lobes.forEach(o=>{o.material.opacity=.21*(1-e);o.scale.y=.94+.06*s.inflation;});
    sac.scale.setScalar(.94+s.inflation*.10);
    const reverse=s.step===3,t=reverse?1-s.progress:s.progress;
    // From the air space across the lower alveolar surface to the blood vessel.
    const air=[.678,-.55,.49],blood=[.72,-.62,.479];
    gas.position.set(...air.map((p,i)=>p+t*(blood[i]-p)));gas.visible=s.step===0||s.step===3;gas.material.color.set(reverse?0x88d4d1:0xffcb72);
    const f=s.inhaling?s.progress:1-s.progress;breath.position.set(f<.45?0:(f-.45)*1.2,1.21-1.72*f,.05+.27*f);breath.visible=k<.65;
    r.draw(ctx);
    if(k<=.67)r.tag(ctx,[.67,-.63,.4],'Air sac · enlarged');
    if(k>.67){
      const airSpace=r.project([.659,-.53,.483]),capillary=r.project([.766,-.535,.458]);
      for(const [p,x,y,label] of [[airSpace,72,114,'Air space'],[capillary,258,105,'Blood capillary']]){
        line(ctx,...p,x,y,'#f2e0cf',1.4);
        const width=label==='Air space'?73:104;
        roundBox(ctx,x-width/2,y-11,width,22,5,'#1c343bee');
        textAt(ctx,label,x,y,'#fff7e9',12,'center');
      }
      if(gas.visible){
        const start=r.project(reverse?blood:air),end=r.project(reverse?air:blood);
        const dot=r.project(gas.position.toArray()),shade=reverse?'#b8ebe6':'#ffe3a5';
        ctx.save();ctx.setLineDash([3,3]);line(ctx,...start,...end,'#23373ed9',4);
        ctx.setLineDash([]);arrow(ctx,...start,...end,shade,1.8,6);
        circle(ctx,...dot,10,'#17363c',shade,1.6);textAt(ctx,reverse?'CO₂':'O₂',dot[0],dot[1],shade,9,'center');ctx.restore();
      }
    }
    roundBox(ctx,9,358,316,48,7,'#152b32ed');
    textAt(ctx,k>.67?(s.step===0?'O₂ enters the blood':s.step===3?'CO₂ enters the air sac':'Blood is circulating'):(s.inhaling?'Air enters the lungs':'Air leaves the lungs'),24,381,'#eaf2ee',16);
  },pointer(x,y,start){
    if(start){drag={x,y,k:+zoom.value,angle:+turn.value,axis:null};return;}
    const dx=x-drag.x,dy=y-drag.y;
    if(!drag.axis && Math.max(Math.abs(dx),Math.abs(dy))>3)drag.axis=Math.abs(dx)>Math.abs(dy)?'turn':'zoom';
    if(drag.axis==='turn'&&!turn.disabled)turn.value=draggedCameraYaw(drag.angle, dx, .19);
    if(drag.axis==='zoom')zoom.value=drag.k-dy*.6;
    ui.redraw();
  },dispose(){releaseRoom();room.dispose();}};
}
function buretteStand(ui){
  const r=rigTools(ui),view=ui.select('burette-view','Bench camera',['Full apparatus','Eye-level meniscus']);
  const dispose=scenePanorama(r.scene,'chemistry-lab',ui.redraw,{brightness:.67});
  r.box(0,-.28,0,6.8,.18,3.9,0x847e72,{roughness:.7,bevel:.03});
  const orbit=benchOrbit(ui,r,'burette',{target:[0,1.70,0],radius:6.6,heading:15,minPitch:0,maxPitch:15,initialPitch:3});
  const glass={...r.glass,side:THREE.DoubleSide,opacity:.14,roughness:.07,envMapIntensity:1.25};
  r.box(0,-.10,0,2.5,.18,1.55,0x46575d,{...r.steel,bevel:.035});r.box(.22,.02,.10,1.2,.06,1.12,0xf3f3e6,{roughness:.27,bevel:.013});
  const contact=r.shadow(.15,.05,1.2,1.0);contact.position.y=.052;
  r.rod([-.68,0,-.26],[-.68,3.45,-.26],.043,0xaab7ba,r.steel);
  r.rod([-.68,2.43,-.26],[.16,2.43,-.11],.058,0x9ba5a5,r.steel);
  r.cyl(-.68,2.43,-.26,.085,.085,.18,0xaeb9ba,r.steel);
  r.rod([-.76,2.43,-.26],[-.87,2.43,-.26],.052,0xefca86,r.brass);
  const cx=.15;
  const readingCard=r.box(cx,0,-.19,.70,.63,.014,0xe9e4cd,{roughness:1});
  const tubeProfile=[[.108,1.36],[.123,1.38],[.123,3.388],[.127,3.396],[.123,3.404],[.111,3.404],[.108,3.394]];
  const burette=r.mesh(new THREE.LatheGeometry(tubeProfile.map(p=>new THREE.Vector2(...p)),48),0xd9ebeb,{...glass,envMapIntensity:.48});
  burette.position.x=cx;burette.renderOrder=2;
  const rim=r.mesh(new THREE.TorusGeometry(.12,.009,8,48),0xcce3e4,glass);
  rim.rotation.x=Math.PI/2;rim.position.set(cx,3.40,0);
  r.scaleMarks(51,0x314447,(mark,i)=>{
    mark.position.set(cx+.064,3.30-i*.036,.108);mark.scale.set(i%5===0?.097:.044,.006,.009);
  });
  const fineMarks=r.scaleMarks(450,0x294247,(mark,i)=>{
    const tenth=i%9+1, ml=Math.floor(i/9)+tenth/10;
    mark.position.set(cx+.081,3.30-ml*.036,.108);mark.scale.set(tenth===5?.035:.020,.0010,.004);
  });
  const liquid=r.cyl(cx,2.38,0,.102,.102,1,0xaeccd2,{transparent:true,opacity:.46,roughness:.15,metalness:0,depthWrite:false});
  const meniscusProfile=[[0,0],[.052,.0005],[.08,.002],[.095,.005],[.103,.012]];
  const meniscus=r.mesh(new THREE.LatheGeometry(meniscusProfile.map(a=>new THREE.Vector2(...a)),64),0x81b4bf,{roughness:.18,side:THREE.DoubleSide});
  meniscus.position.x=cx;
  r.cyl(cx,1.25,0,.07,.021,.27,0xd3e5e1,glass);
  const tap=r.box(cx,1.40,.125,.36,.074,.075,0x397fa4,{...r.plastic,bevel:.025});
  const flask=r.group();flask.position.set(cx,.05,.05);
  const section=[[.005,.006],[.33,.006],[.378,.017],[.39,.04],[.39,.1],[.16,.58],[.095,.64],[.095,.826],[.109,.832],[.115,.845],[.108,.858],[.085,.858],[.084,.836]];
  const wall=r.mesh(new THREE.LatheGeometry(section.map(([x,y])=>new THREE.Vector2(x,y)),64),0xc8dfdb,glass,flask);
  wall.renderOrder=2;
  // The heavier rolled foot picks up a second highlight where the vessel meets the tile.
  const foot=r.mesh(new THREE.TorusGeometry(.365,.012,6,48),0xa9cfc9,{...glass,opacity:.18},flask);
  foot.rotation.x=Math.PI/2;foot.position.y=.029;foot.renderOrder=3;
  const solution=r.mesh(new THREE.BufferGeometry(),0xb3d2cc,{transparent:true,opacity:.35,roughness:.18,depthWrite:false},flask);
  const falling=r.ell(cx,1,0,.029,.05,.029,0x9cd8e6);
  let prior,dropPhase=1,swirl=0;
  ui.button('Swirl flask',()=>ui.animate(650,p=>{swirl=Math.sin(4*Math.PI*p)*(1-p);}));

  function release(){if($('#base-drop').disabled)return;$('#single-titration-drop').click();}
  return {paint(ctx,s){
    const h=1.8*(50-s.v)/50+.12,top=3.30-.036*s.v;liquid.scale.y=h;liquid.position.y=top-h/2;meniscus.position.y=top;
    if(prior!==s.v){
      const fill=.10+(s.v+25)*.0043,rad=.39-(fill-.10)*(.23/.48);
      solution.geometry.dispose();solution.geometry=new THREE.LatheGeometry([[0,.01],[.33,.01],[.38,.06],[.38,.10],[rad,fill],[0,fill-.003]].map(a=>new THREE.Vector2(...a)),48);
      const animate=prior!==undefined && s.v>prior;prior=s.v;if(animate)ui.animate(440,p=>{dropPhase=p;});
    }
    const coloured=s.indicator && s.ph>8.2;
    solution.material.color.set(!coloured?0xd4e3e0:s.ph<10?0xf19fc2:0xd35494);
    solution.material.opacity=coloured?.68:.46;
    flask.rotation.z=swirl*.12;
    falling.visible=dropPhase<1;falling.position.y=1.12-.34*dropPhase*dropPhase;tap.rotation.z=.8*Math.sin(Math.PI*dropPhase);
    const eyeLevel=view.value==='Eye-level meniscus';
    readingCard.visible=fineMarks.visible=eyeLevel;
    readingCard.position.y=top;
    orbit.enable(!eyeLevel);
    if(eyeLevel)r.aim([cx,top,.76],[cx,top,0]);else orbit.aim();
    r.draw(ctx);
    if(eyeLevel){
      for(const side of [-1,1]){
        const edge=meniscusProfile.map(([radius,height])=>r.project([cx+side*radius,top+height,0]));
        edge.slice(1).forEach((point,i)=>line(ctx,...edge[i],...point,'#305d66',1.6));
      }
      for(let mark=Math.max(0,Math.floor(s.v)-5);mark<=Math.min(50,Math.ceil(s.v)+5);mark++){
        const [x,y]=r.project([cx+.12,3.30-.036*mark,.108]);textAt(ctx,mark+'',x+5,y,'#213737',14);
      }
      const [cx2,cy2]=r.project([cx,top,0]);
      ctx.save();ctx.setLineDash([4,4]);line(ctx,14,cy2,cx2,cy2,'#25464b',1.5);ctx.restore();
      roundBox(ctx,8,cy2-34,91,27,5,'#18363c');
      textAt(ctx,s.v.toFixed(2)+' mL',16,cy2-20,'#fff7d8',16);
      roundBox(ctx,8,375,230,30,5,'#18363c');
      textAt(ctx,'Read at the lower meniscus',17,390,'#f5f4e7',15);
    }
    else {r.tag(ctx,[cx+.42,1.4,0],'Stopcock');r.tag(ctx,[cx+.51,.54,.05],'Indicator flask');}
  },pointer:orbit.pointer,dispose,tap(x,y){if(r.pick(x,y,[tap]))release();}};
}
