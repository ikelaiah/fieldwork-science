// The same engraved dial is visible on the bench and through the optical glass.
function opticalDialTexture(){
  const tile=document.createElement('canvas');tile.width=tile.height=384;
  const g=tile.getContext('2d');
  const finish=g.createLinearGradient(0,0,320,384);
  finish.addColorStop(0,'#53626a');finish.addColorStop(.48,'#333f47');finish.addColorStop(1,'#51616a');
  g.fillStyle=finish;g.fillRect(0,0,384,384);
  for(let i=0;i<125;i++){
    g.beginPath();g.arc(192,192,2+i*1.52,0,Math.PI*2);
    g.strokeStyle=i%7?'#ced7cc09':'#1b262d39';g.lineWidth=.9;g.stroke();
  }
  for(const radius of [59,116,168,187]){
    g.beginPath();g.arc(192,192,radius,0,Math.PI*2);
    g.strokeStyle='#aab8b4';g.lineWidth=radius===187?2:1;g.stroke();
  }
  for(let k=0;k<72;k++){
    g.save();g.translate(192,192);g.rotate(k*Math.PI/36);
    const major=k%6===0;
    g.strokeStyle=major?'#e8e5d8':'#adbbb8';g.lineWidth=major?2.6:1.4;
    g.beginPath();g.moveTo(0,-184);g.lineTo(0,major?-171:-178);g.stroke();
    if(major){g.font='600 10px sans-serif';g.textAlign='center';g.fillStyle='#d1d9d3';g.fillText(String(k*5),0,-155);}
    g.restore();
  }
  const tex=new THREE.CanvasTexture(tile);tex.colorSpace=THREE.SRGBColorSpace;return tex;
}

// Trace the small convex glass block in its own coordinates. Sampling a shared studio
// texture and the dial avoids rendering the scene again for transmission.
function opticalPrismGlass(dial,room){
  const uniforms={dial:{value:dial},room:{value:room},basis:{value:new THREE.Matrix3()},
    slope:{value:.57735},index:{value:1.52},height:{value:.82},screenX:{value:2.55}};
  return new THREE.ShaderMaterial({uniforms,vertexShader:`
    varying vec3 localPoint,localNormal,eyeRay;
    void main(){
      localPoint=position;localNormal=normal;
      vec4 world=modelMatrix*vec4(position,1.);
      vec3 ray=world.xyz-cameraPosition;
      eyeRay=vec3(dot(ray,modelMatrix[0].xyz),dot(ray,modelMatrix[1].xyz),dot(ray,modelMatrix[2].xyz));
      gl_Position=projectionMatrix*viewMatrix*world;
    }`,
    fragmentShader:`
    varying vec3 localPoint,localNormal,eyeRay;
    uniform float slope,index,height,screenX;
    uniform mat3 basis;
    uniform sampler2D room,dial;
    vec3 studio(vec3 localDir){
      vec3 d=normalize(basis*localDir);
      vec2 uv=vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);
      vec3 light=texture2D(room,uv).rgb;
      return light/(1.+light*.34);
    }
    vec3 surroundings(vec3 p,vec3 d){
      vec3 origin=basis*p+vec3(0.,.124,0.),ray=basis*d;
      float screenT=(screenX-origin.x)/(abs(ray.x)>.001?ray.x:.001);
      vec3 onScreen=origin+ray*screenT;
      if(screenT>0. && abs(onScreen.z)<2.35 && onScreen.y>-.03 && onScreen.y<1.09)
        return vec3(.79,.75,.63);
      if(d.z<-.005){
        vec2 onPlate=p.xy+d.xy*((-.026-p.z)/d.z);
        float radius=length(onPlate);
        if(radius<1.56)return texture2D(dial,onPlate/3.12+.5).rgb;
        if(radius<4.)return vec3(.075,.117,.12);
      }
      // Finite window cards have parallax even across a perfectly flat optical face.
      // Their reflected position is computed in bench space so it follows the turntable.
      vec3 farWall=origin+ray*(3.5/max(.02,max(abs(ray.x),abs(ray.z))));
      vec2 uv=vec2(abs(ray.x)>abs(ray.z)?farWall.z:farWall.x,farWall.y);
      float window=1.-smoothstep(.02,.13,max(abs(uv.x+.4)-2.30,abs(uv.y-2.1)-1.45));
      float panes=smoothstep(.025,.085,abs(fract((uv.x+.15)/1.05)-.5));
      float rail=smoothstep(.03,.11,abs(uv.y-2.05));
      vec3 wall=mix(vec3(.026,.040,.051),vec3(.66,.80,.88),window*(.50+.50*panes*rail));
      return mix(wall,studio(d),.84);
    }
    float fresnel(float cosine){
      float f=(index-1.)/(index+1.);f*=f;
      return f+(1.-f)*pow(1.-clamp(cosine,0.,1.),5.);
    }
    void clipFace(vec3 p,vec3 d,vec3 n,float offset,inout float nearest,inout vec3 normal){
      float denom=dot(n,d);
      if(denom>.0001){
        float t=(offset-dot(n,p))/denom;
        if(t>.0001 && t<nearest){nearest=t;normal=n;}
      }
    }
    void main(){
      vec3 viewDir=normalize(eyeRay),normal=normalize(localNormal);
      vec3 direction=refract(viewDir,normal,1./index);
      vec3 p=localPoint+direction*.001;
      vec3 reflectDir=reflect(viewDir,normal);
      float entryReflection=fresnel(-dot(viewDir,normal));
      vec3 colour=entryReflection*surroundings(localPoint,reflectDir);
      vec3 weight=vec3(1.-entryReflection);
      float invLength=inversesqrt(1.+slope*slope);
      for(int k=0;k<3;k++){
        float dist=50.;vec3 n=vec3(0.,0.,1.);
        clipFace(p,direction,vec3(0.,0.,1.),height+.018,dist,n);
        clipFace(p,direction,vec3(0.,0.,-1.),.018,dist,n);
        clipFace(p,direction,vec3(0.,-1.,0.),.988,dist,n);
        clipFace(p,direction,vec3(1.,slope,0.)*invLength,.98*slope*invLength+.018,dist,n);
        clipFace(p,direction,vec3(-1.,slope,0.)*invLength,.98*slope*invLength+.018,dist,n);
        if(dist>49.)break;
        p+=direction*dist;
        weight*=exp(-dist*vec3(.093,.032,.025));
        vec3 outDir=refract(direction,-n,index);
        if(dot(outDir,outDir)>.5){
          float reflection=fresnel(dot(direction,n));
          colour+=weight*(1.-reflection)*surroundings(p,outDir);
          weight*=reflection;
          if(max(weight.r,max(weight.g,weight.b))<.035){weight=vec3(0.);break;}
        }
        direction=reflect(direction,n);p+=direction*.001;
      }
      colour+=weight*studio(direction)*.28;
      // A narrow polished arris collects the bright reflection of the room.
      float bevel=1.-smoothstep(.01,.22,min(abs(normal.z),1.-abs(normal.z)));
      float arris=1.-bevel;
      colour+=arris*vec3(.10,.18,.19);
      // Fine glints at the junctions of polished faces, scaled to pixel footprint.
      float side=min(abs(localPoint.y+.988),
        abs((abs(localPoint.x)+slope*localPoint.y)*invLength-(.98*slope*invLength+.018)));
      float cap=min(abs(localPoint.z+.018),abs(localPoint.z-height-.018));
      float arrisDistance=max(side,cap);
      float spread=clamp(fwidth(arrisDistance),.003,.028);
      float glint=1.-smoothstep(.002,.011+spread,arrisDistance);
      colour=mix(colour,vec3(.77,.94,.95),.75*glint);
      gl_FragColor=vec4(colour,1.);
      #include <colorspace_fragment>
    }`});
}

function opticsBench(ui){
  const r=rigTools(ui);r.plinth(7.8,4.5);
  const dial=opticalDialTexture();
  const glass=new THREE.Mesh(new THREE.BufferGeometry(),opticalPrismGlass(dial,studioAssets.reflection));
  r.cyl(0,.035,0,1.56,1.59,.12,0x273743,r.steel);
  const dialFace=r.mesh(new THREE.CircleGeometry(1.56,80),0xffffff,{map:dial,roughness:.65});
  // Use the printed colours directly so the dial joins seamlessly across a glass edge.
  dialFace.material.dispose();dialFace.material=new THREE.MeshBasicMaterial({map:dial});
  dialFace.rotation.x=-Math.PI/2;dialFace.position.y=.098;
  const source=r.group();r.box(0,.41,0,.7,.56,.54,0x26333c,{...r.plastic,bevel:.043},source);r.box(.36,.42,0,.035,.20,.14,0xfff0bc,{},source);
  const screen=r.box(0,.53,0,.055,1.12,4.7,0xf5f1dd,{metalness:0,roughness:1});
  const range=ui.range('screen','Screen distance',1.8,3.25,2.55,.05);
  const bands=[],spots=Array.from({length:6},()=>r.ell(0,.42,0,.025,.071,.021,0xffffff,{emissive:0xffffff}));
  for(let k=0;k<4;k++)r.box(-.08+k*.08,.71,0,.028,.02,.33,0x17282f,{},source);
  const rays=[];
  for(let i=0;i<6;i++){const segments=[];for(let j=0;j<3;j++)segments.push(r.rod([0,0,0],[0,1,0],.014,0xffffff,{emissive:0xffffff,emissiveIntensity:.7}));rays.push(segments);}
  function segment(o,a,b,colour){
    const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),v=bv.clone().sub(av);
    o.position.copy(av).lerp(bv,.5);o.scale.y=v.length();o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
    o.material.color.set(colour);o.material.emissive.set(colour);
  }
  const turntable=r.group();
  const fixedObjects=new Set([source,screen,...spots,...rays.flat()]);
  for(const part of [...r.scene.children]){
    if(part.isMesh&&!fixedObjects.has(part)&&part.position.y>=.02)turntable.add(part);
  }
  turntable.add(glass,dialFace);
  // Display the traced ray as a continuous overlay through the solid optical model.
  for(const segments of rays)for(const beam of segments){
    beam.material.transparent=true;beam.material.depthTest=false;beam.material.depthWrite=false;beam.renderOrder=4;
  }
  const plate=document.createElement('canvas');plate.width=192;plate.height=168;
  const ink=plate.getContext('2d');
  ink.beginPath();ink.moveTo(94,11);ink.lineTo(183,153);ink.lineTo(9,153);ink.closePath();
  ink.fillStyle='#16363885';ink.shadowColor='#173f3e7d';ink.shadowBlur=8;ink.shadowOffsetX=4;ink.shadowOffsetY=3;ink.fill();
  ink.shadowBlur=0;ink.shadowOffsetX=ink.shadowOffsetY=0;
  ink.strokeStyle='#c8ece5c9';ink.lineWidth=2;ink.beginPath();ink.moveTo(16,151);ink.lineTo(177,152);ink.lineTo(142,94);ink.stroke();
  const imprint=new THREE.CanvasTexture(plate);imprint.colorSpace=THREE.SRGBColorSpace;
  const contact=r.mesh(new THREE.PlaneGeometry(1,1),0xffffff,{map:imprint,transparent:true,depthWrite:false,roughness:.82},turntable);
  contact.rotation.x=-Math.PI/2;contact.position.set(0,.101,0);
  const dispose=setBenchEnvironment(ui,r,'workshop',0x595c58,10,6,{brightness:.42,blur:.08,
    onLoad:texture=>{glass.material.uniforms.room.value=texture;}});
  const orbit=benchOrbit(ui,r,'prism',{target:[0,.02,0],radius:10,heading:-38,minPitch:22,maxPitch:40,initialPitch:32});
  let lastA,dragX,dragAngle,dragTarget;
  r.shadow(0,0,3.8,3.4);
  return {dispose,paint(ctx,s){
    orbit.aim();
    glass.material.uniforms.index.value=s.n;
    const A=s.angle*Math.PI/180,t=Math.tan(A/2),half=1.95*t;
    if(lastA!==A){
      const shape=new THREE.Shape();shape.moveTo(0,.98);shape.lineTo(half,-.97);shape.lineTo(-half,-.97);shape.closePath();
      glass.geometry.dispose();glass.geometry=new THREE.ExtrudeGeometry(shape,{depth:.82,bevelEnabled:true,bevelSegments:2,bevelThickness:.018,bevelSize:.018});
      glass.rotation.x=-Math.PI/2;glass.position.y=.124;glass.material.uniforms.slope.value=t;contact.scale.set(2.22*half,2.27,1);lastA=A;
    }
    // Use the same entry point as the 2D bench so even the steepest ray
    // reaches the second sloping face before the base.
    const x=-half*.49,z=1.95*.49-.98,normal=A/2,inc=normal-s.inc*Math.PI/180;
    const angle=inc+(48-30)*Math.PI/180,c=Math.cos(angle),sn=Math.sin(angle);
    turntable.rotation.y=angle;glass.updateWorldMatrix(true,false);glass.material.uniforms.basis.value.setFromMatrix4(glass.matrixWorld);
    const world=(xx,zz)=>[c*xx+sn*zz,.42,-sn*xx+c*zz];
    const entry=world(x,z),incoming=inc-angle;
    source.position.set(entry[0]-2.12*Math.cos(incoming),0,entry[2]-2.12*Math.sin(incoming));source.rotation.y=-incoming;
    screen.position.x=+range.value;glass.material.uniforms.screenX.value=screen.position.x;
    rays.forEach((segments,i)=>{
      const l=s.beam?s.lambda:[430,470,510,570,610,670][i],color=spectrumColour(l),n=s.n+.016*((550/l)**2-1);
      const result=prismRay(s.angle,s.inc,n),direction=normal-result.r1;
      const len=((z+.98)*t-x)/(Math.cos(direction)-Math.sin(direction)*t);
      const hx=x+len*Math.cos(direction),hz=z+len*Math.sin(direction);
      const out=result.internal?Math.PI-A-direction:result.e-A/2;
      const exit=world(hx,hz),worldAngle=out-angle;
      const forward=(screen.position.x-exit[0])/Math.cos(worldAngle);
      const distance=result.internal?(.97-hz)/Math.sin(out):forward>0?forward:3.2;
      const endZ=exit[2]+distance*Math.sin(worldAngle);
      bands[i]={z:endZ,l,visible:!result.internal && Math.abs(endZ)<=2.35 && (!s.beam||i===0)};
      spots[i].visible=bands[i].visible;spots[i].position.set(screen.position.x-.034,.42,endZ);
      spots[i].material.color.set(color);spots[i].material.emissive.set(color);
      segment(segments[0],[source.position.x+.37*Math.cos(incoming),.42,source.position.z+.37*Math.sin(incoming)],entry,s.beam?color:'#fff2d9');
      segment(segments[1],entry,exit,color);
      segment(segments[2],exit,[exit[0]+distance*Math.cos(worldAngle),.42,endZ],color);
      segments.forEach((o,j)=>{
        o.visible=i===0||(j>0&&!s.beam);
        o.material.blending=j>0&&!s.beam?THREE.AdditiveBlending:THREE.NormalBlending;
        o.material.opacity=j>0&&!s.beam?.46:1;
      });
    });
    r.draw(ctx);r.tag(ctx,[0,1.88,0],'Glass prism');r.tag(ctx,[source.position.x,.95,source.position.z],'Ray box');r.tag(ctx,[screen.position.x,1.15,0],'Screen');
    roundBox(ctx,16,323,688,82,8,'#15242cf5');textAt(ctx,'Light on screen',30,344,'#e3ebe9',16);
    const visible=bands.filter(b=>b.visible), mean=visible.length?visible.reduce((a,b)=>a+b.z,0)/visible.length:0;
    if(visible.length){
      const span=Math.max(...visible.map(b=>Math.abs(b.z-mean)));
      const scale=Math.min(1900,326/Math.max(span,.001));
      for(const b of visible){const px=360+(b.z-mean)*scale;
        const g=ctx.createLinearGradient(px-8,0,px+8,0);g.addColorStop(0,'transparent');g.addColorStop(.5,spectrumColour(b.l));g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(px-8,355,16,23);}
      const label=s.beam?'One wavelength':visible.length+' of 6 sampled wavelengths';
      textAt(ctx,label+' · magnified screen detail',31,390,'#bdcfd0',12);
    }else textAt(ctx,'No direct beam reaches this screen',35,373,'#d3dce0',17);
  },pointer(x,y,start){
    if(start){
      dragTarget=r.pick(x,y,[glass,dialFace,screen]);dragX=x;
      dragAngle=dragTarget===screen?+range.value:ui.state.inc;
    }
    if(!dragTarget){orbit.pointer(x,y,start);return;}
    if(start)return;
    if(dragTarget===screen){range.value=dragAngle+(x-dragX)*.009;ui.redraw();}
    else gallerySet('stem-inc',Math.round(dragAngle+(x-dragX)*.15));
  }};
}
