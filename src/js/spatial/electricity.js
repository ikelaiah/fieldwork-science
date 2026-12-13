// Sample a moving cable into a fixed tube. Reuse the vertex and index buffers
// for the lifetime of the bench, including when a move is interrupted.
function flexibleLead(r,colour,radius,finish) {
  const count=48,sides=8;
  const geometry=new THREE.PlaneGeometry(1,1,sides,count);
  const {position,normal}=geometry.attributes;
  const mesh=r.mesh(geometry,colour,finish);
  const u=new THREE.Vector3(),v=new THREE.Vector3();
  function follow(curve){
    const points=curve.getSpacedPoints(count);
    const frames=curve.computeFrenetFrames(count,false);
    for(let i=0;i<=count;i++){
      for(let j=0;j<=sides;j++){
        const a=2*Math.PI*j/sides,k=i*(sides+1)+j;
        u.copy(frames.normals[i]).multiplyScalar(-Math.cos(a)).addScaledVector(frames.binormals[i],Math.sin(a));
        v.copy(points[i]).addScaledVector(u,radius);
        position.setXYZ(k,v.x,v.y,v.z);
        normal.setXYZ(k,u.x,u.y,u.z);
      }
    }
    position.needsUpdate=normal.needsUpdate=true;
    geometry.computeBoundingSphere();
  }
  return {mesh,follow};
}

function cableEase(x){
  const t=Math.max(0,Math.min(1,x));
  return t*t*(3-2*t);
}

// Clear even the top of a bulb before sweeping across the bench.
// The extra forward bow separates probes when their paths cross.
function probePosition(from,to,side,t){
  if(t<=0)return from.clone();
  if(t>=1)return to.clone();
  const sweep=cableEase((t-.23)/.53);
  const point=from.clone().lerp(to,sweep);
  const high=Math.max(from.y,to.y,1.24+(side>0 ? .14 : 0));
  if(t<.23)point.y=from.y+(high-from.y)*cableEase(t/.23);
  else if(t>.76)point.y=high+(to.y-high)*cableEase((t-.76)/.24);
  else point.y=high+.08*Math.sin(Math.PI*sweep);
  point.z+=(side>0 ? .48 : .08)*Math.sin(Math.PI*sweep);
  return point;
}

function probeCable(foot,side,sway=0){
  const end=foot.clone().add(probeAxis(side));
  const socket=new THREE.Vector3(-.18-side*.30,.30,1.12);
  const bend=new THREE.Vector3(foot.x-side*.59,.077,1.64-side*.09+sway);
  const path=new THREE.CurvePath();
  path.add(new THREE.CubicBezierCurve3(socket,
    new THREE.Vector3(socket.x-side*.34,.13,1.67),
    bend.clone().add(new THREE.Vector3(0,0,.38)),bend));
  path.add(new THREE.CubicBezierCurve3(bend,
    bend.clone().add(new THREE.Vector3(0,0,-.38)),
    end.clone().addScaledVector(probeAxis(side),.5),end));
  return path;
}

function probeAxis(side){return new THREE.Vector3(-side*.21,.79,.46);}

function benchMotion(ui,contacts,service){
  let pose,previous;
  const capture=$('#capture');
  const parked=[[-2.05,.16,.55],[-1.55,.16,.55]];
  function destination(state){
    const first=[null,2,4,null,6][state.probe];
    const pair=service ? (first==null ? [null,null] : [first,first+1]) : state.terminals;
    const feet=pair.map((n,i)=>{
      if(n==null)return new THREE.Vector3(...parked[i]);
      const [x,y,z]=contacts[n];
      return new THREE.Vector3(x+(i ? .025 : -.025),y+(n<6 ? .21 : .076),z);
    });
    return {pair,feet,lever:state.closed?0:.64,wiring:Number(service?state.wiring===1:state.mode==='parallel')};
  }
  function target(state){
    const next=destination(state);
    const key=[...next.pair,next.lever,next.wiring].join('/');
    if(key===previous)return;
    previous=key;
    if(!pose || reducedMotion.matches){
      ui.stop();
      pose={...next,sway:[0,0]};
      capture.disabled=false;
      return;
    }
    const start=pose;
    const times=next.feet.map((p,i)=>{
      const distance=p.distanceTo(start.feet[i]);
      return distance<.0001 ? 0 : Math.min(550,300+distance*56);
    });
    const leverTime=start.lever===next.lever?0:170;
    const wireTime=start.wiring===next.wiring?0:610;
    const duration=Math.max(leverTime,wireTime,...times.map(ms=>ms?ms+115:0));
    if(!duration){pose={...next,sway:[0,0]};capture.disabled=false;ui.stop();return;}
    capture.disabled=true;
    ui.animate(duration,t=>{
      const elapsed=t*duration;
      const progress=ms=>ms?Math.min(1,elapsed/ms):1;
      const lerp=(a,b,ms)=>elapsed>=ms ? b : a+(b-a)*cableEase(progress(ms));
      pose={
        pair:next.pair,
        feet:next.feet.map((p,i)=>probePosition(start.feet[i],p,i?-1:1,progress(times[i]))),
        sway:times.map((ms,i)=>start.sway[i]*(1-cableEase(progress(115)))+
          (ms ? .14*Math.sin(Math.PI*progress(ms+115))*(i?-1:1):0)),
        lever:lerp(start.lever,next.lever,leverTime),
        wiring:lerp(start.wiring,next.wiring,wireTime),
        moving:times.some(ms=>elapsed<ms),rewiring:elapsed<wireTime
      };
      capture.disabled=pose.moving || pose.rewiring || elapsed<leverTime;
    });
  }
  return {
    get pose(){return pose;},
    reset(){ui.stop();pose=previous=null;capture.disabled=false;},
    prepare(state){
      target(state);
      // Only a seated switch and complete wiring may energise the loads.
      if(pose.rewiring || pose.lever>0 && state.closed){
        return {...state,closed:0,rewiring:pose.rewiring,moving:pose.moving};
      }
      if(pose.moving){
        if(service)circuitNet(state); // Latch a real overload even while the meter moves.
        return {...state,moving:true};
      }
      return state;
    }
  };
}

function electricBench(ui){
  const r=rigTools(ui),service=ui.id==='circuit-service';
  const dispose=setBenchEnvironment(ui,r,'workshop',0x8a8174,10.6,5.7);
  const brass={...r.brass,roughness:.22,envMapIntensity:1.75};
  r.plinth(8,4.5,{roughness:.25,metalness:.23,envMapIntensity:1.55});
  const turn = ui.range('turn', 'Turn bench (°)', -35, 35, 0);
  const inspect = ui.select('probe-view', 'Inspect contact', ['Whole bench', 'Red probe tip', 'Black probe tip']);

  for(const [x,z,w,d] of [[-3,.12,1.5,2.2],[-1.9,-.7,1.3,.94],[-.32,-.6,1.8,1.4],[1.75,-.6,1.8,1.4],[-.2,.82,1.65,1.13]])r.shadow(x,z,w,d);
  const parts=[],loads=[],switchLever=r.group(),lamps=[],contacts=[];
  const points=[[-3,.32,-.4],[-3,.32,.68],[-.8,.30,-.6],[.15,.30,-.6],[1.25,.30,-.6],[2.25,.30,-.6]];
  const names=[...circuitContacts,'Fuse left','Fuse right'];
  r.box(-3,.25,.12,.84,.51,1.64,0x294641,{...r.plastic,bevel:.066});
  for(const [i,p] of points.entries()){
    const part=r.cyl(...p,.105,.13,.23,i%2?0x32383b:0x9c3e32,r.plastic);part.userData.term=i;
    const top=r.ell(p[0],p[1]+.145,p[2],.094,.071,.094,0xe1bc7a,brass);top.userData.term=i;contacts.push(part,top);
  }
  for(const x of [-.32,1.75]){
    const base=r.box(x,.10,-.6,1.17,.21,.84,0x674d3b,{...r.plastic,bevel:.035});parts.push(base);
    if(service){
      const resistor=r.cyl(x,.34,-.6,.15,.15,.56,0xb79864);resistor.rotation.z=Math.PI/2;loads.push(resistor);
      r.rod([x-.49,.34,-.6],[x+.49,.34,-.6],.018,0xced5dc,r.steel);
      for(const dx of [-.25,.25]){
        const cap=r.cyl(x+dx,.34,-.6,.155,.155,.065,0xaaa39b,r.steel);
        cap.rotation.z=Math.PI/2;
      }
    }else{
      r.cyl(x,.33,-.6,.22,.24,.24,0xb89a68,brass);
      r.cyl(x,.445,-.6,.222,.222,.026,0xc8a36a,brass);
      const profile=[[.12,.44],[.13,.49],[.15,.53],[.21,.59],[.28,.67],
        [.305,.74],[.31,.80],[.298,.87],[.266,.93],[.218,.984],[.14,1.03],[.065,1.052],[0,1.058]];
      const glass=r.mesh(new THREE.LatheGeometry(profile.map(([radius,y])=>new THREE.Vector2(radius,y)),48),
        0xe6ede9,{...r.glass,roughness:.035,envMapIntensity:2.1});
      glass.position.set(x,0,-.6);loads.push(glass);
      r.rod([x-.098,.43,-.6],[x-.09,.68,-.6],.012,0x9f9487,r.steel);
      r.rod([x+.098,.43,-.6],[x+.09,.68,-.6],.012,0x9f9487,r.steel);
      const coil=Array.from({length:13},(_,i)=>[x-.09+i*.015,.68+(i%2)*.028,-.60]);
      const filament=r.tube(coil,.012,0x675444,{...r.copper,emissive:0xffa13d,emissiveIntensity:0});
      const light=new THREE.PointLight(0xffc477,0,2.2);
      light.position.set(x,.70,-.60);
      r.scene.add(light);
      lamps.push({filament,light});
    }
  }
  const sx=-1.92;
  const sw=r.box(sx,.10,-.68,.79,.18,.62,0x7c563b,{...r.plastic,bevel:.035});sw.userData.toggle=true;parts.push(sw);
  for(const dx of [-.24,.25]){
    const seat=r.box(sx+dx,.212,-.68,.12,.07,.17,0xb98d4e,brass);
    seat.userData.toggle=true;parts.push(seat);
  }
  const hinge=r.cyl(sx-.24,.29,-.68,.063,.063,.18,0xc3b9a4,r.steel);
  hinge.rotation.x=Math.PI/2;hinge.userData.toggle=true;parts.push(hinge);
  switchLever.position.set(sx-.24,.29,-.68);const lever=r.box(.26,0,0,.58,.09,.11,0xd8bc85,{...r.brass,bevel:.018},switchLever);lever.userData.toggle=true;parts.push(lever);
  const wire=(a,b,bends,c)=>r.tube([a,...bends,b],.036,c,r.plastic);
  wire(points[0],[sx-.24,.27,-.68],[[-2.65,.12,-1.4],[-2.3,.12,-1.38]],0xa4483d);
  if(service){
    wire([sx+.25,.25,-.68],[-1.40,.15,-1.18],[[-1.55,.14,-1.03]],0xac5241);
    wire([-1,.15,-1.18],points[2],[[-.88,.13,-1.0]],0xac5241);
  }else wire([sx+.25,.25,-.68],points[2],[[-1.38,.13,-1.2],[-1.12,.13,-1.18]],0xac5241);
  // One end of the gold link stays on B+. Its other end changes terminals.
  // The second lead rests in the two clips at the right when unused.
  const jumpers=[0xd89f3f,0x384957].map((colour,i)=>{
    const ends=[0,1].map(()=>r.cyl(0,0,0,.062,.055,.12,0xd6ac61,brass));
    return {...flexibleLead(r,colour,.035,r.rubber),ends};
  });
  let lastWiring;
  function arrangeLinks(t){
    if(t===lastWiring)return;
    lastWiring=t;
    function move(a,b,p,height){
      const v=new THREE.Vector3(...a).lerp(new THREE.Vector3(...b),cableEase((p-.22)/.56));
      v.y+=height*cableEase(p/.22)*cableEase((1-p)/.22);
      return v;
    }
    const gold=move(points[3],points[2],t,1.03),fixed=new THREE.Vector3(...points[4]);
    const blue=move([1.21,.112,1.31],points[3],t,.75);
    const returnEnd=move([2.47,.112,1.31],points[5],t,.75);
    const back=1.04+.52*t,front=1.67-1.39*t;
    for(const [i,a,b,z] of [[0,gold,fixed,-back],[1,blue,returnEnd,front]]){
      const link=jumpers[i];
      link.ends[0].position.copy(a);link.ends[1].position.copy(b);
      const sag=.088+(1-Math.abs(2*t-1))*.42;
      link.follow(new THREE.CatmullRomCurve3([a,new THREE.Vector3(a.x,sag,z),
        new THREE.Vector3(b.x,sag,z),b]));
    }
  }
  wire(points[5],points[1],[[2.7,.10,.48],[2,.1,1.94],[-2.7,.1,1.91]],0x374956);
  r.box(-.2,.14,.82,1.08,.24,.69,0xd3963f,{...r.plastic,bevel:.064});
  r.box(-.2,.272,.68,.86,.031,.266,0x39403d,{...r.rubber,bevel:.014});
  r.box(-.2,.29,.68,.79,.016,.216,0x819783,{roughness:.18,metalness:0});
  r.cyl(-.2,.31,.97,.16,.16,.07,0x37424b,r.plastic);
  const fuse=service?r.box(-1.2,.17,-1.18,.32,.14,.19,0xcccfc2):null;
  if(service){
    for(const x of [-1.4,-1.0]){
      const pin=r.box(x,.15,-1.18,.08,.16,.24,0xcfad71,brass);
      pin.userData.fuse=true;parts.push(pin);points.push([x,.16,-1.18]);
    }
    fuse.userData.fuse=true;parts.push(fuse);
  }
  if(service){
    r.box(-1.8,.065,.55,.94,.12,.32,0x3e4d51,r.rubber);
    for(const x of [-2.05,-1.55])r.cyl(x,.14,.55,.075,.085,.08,0x262b2e,r.plastic);
  }
  for(const [x,colour] of [[-.48,0xc03629],[.12,0x222c33]]){
    r.cyl(x,.265,1.12,.064,.068,.054,colour,r.rubber);
    r.cyl(x,.30,1.12,.031,.043,.039,colour,r.plastic);
  }
  const motion=benchMotion(ui,points,service);
  const probes=[0xc03629,0x20282c].map((colour,i)=>{
    const side=i?-1:1,axis=probeAxis(side),length=axis.length();
    const group=r.group(),cord=flexibleLead(r,colour,.024,r.rubber);
    const tip=r.cyl(0,.105,0,.023,.009,.21,0xcad3de,r.steel,group);
    const handle=r.cyl(0,(length+.21)/2,0,.054,.058,length-.21,colour,r.rubber,group);
    const guard=r.cyl(0,.27,0,.09,.09,.037,colour,r.plastic,group);
    r.cyl(0,length-.05,0,.041,.056,.115,colour,r.rubber,group);
    group.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());
    const parts=[tip,handle,guard,cord.mesh];
    for(const part of parts)part.userData.probe=i;
    const old=new THREE.Vector3(Infinity,0,0);
    let lastSway;
    return {parts,cord:cord.mesh,place(foot,sway){
      if(old.equals(foot) && lastSway===sway)return;
      group.position.copy(foot);old.copy(foot);lastSway=sway;
      cord.follow(probeCable(foot,side,sway));
    }};
  });
  let nextProbe=0;
  return {prepare:motion.prepare,reset:motion.reset,paint(ctx,s){
    const degrees=Number(turn.value);
    const angle=Math.atan2(.5,6.6)+degrees*Math.PI/180;
    const distance=8.65,framing=1+.12*Math.abs(degrees)/35;
    const par=service?s.wiring===1:s.mode==='parallel',closed=Boolean(s.closed),active=closed&&!s.blown;
    const {feet,sway,pair,lever,wiring,moving,rewiring}=motion.pose;
    arrangeLinks(wiring);
    switchLever.rotation.z=lever;
    if(fuse)fuse.material.color.set(s.blown?0x342927:0xd5ba92);
    for(const {filament,light} of lamps){
      filament.material.emissiveIntensity=active?Math.min(9,s.lampPower*3.1):0;
      light.intensity=active?Math.min(1.6,s.lampPower*.32):0;
    }
    probes.forEach((probe,i)=>probe.place(feet[i],sway[i]));
    const voltage=service?s.source:s.voltage;
    const measured=$('#readouts').children[service?0:1].querySelector('strong').textContent;
    const focus=inspect.selectedIndex-1;
    if(focus<0){
      r.aim([distance*Math.sin(angle)*framing,4.1*framing,distance*Math.cos(angle)*framing],[0,0,0]);
      r.draw(ctx);
      r.tag(ctx,[-3,.92,.14],voltage+' V');r.tag(ctx,[-.32,1.22,-.6],service?'A · '+s.a+' Ω':'A');r.tag(ctx,[1.75,1.22,-.6],service?'B · '+s.b+' Ω':'B');
      r.tag(ctx,[-.16,.72,.96],measured,'#ffe3a9');
      r.tag(ctx,[-1.9,.74,-.72],lever>0?'Open':'Closed');
      if(fuse)r.tag(ctx,[-1.34,1.36,-1.55],s.blown?'Fuse open':'Fuse');
    }else{
      const {x,y,z}=feet[focus];
      r.aim([x+1.65*Math.sin(angle),y+.78,z+1.65*Math.cos(angle)],[x,y+.12,z]);
      r.draw(ctx);
    }
    const location=focus<0?'':(names[pair[focus]]??'Parked');
    const caption=rewiring?'Changing connections':moving?'Moving probes':
      focus>=0?inspect.value+' · '+location:service?(pair[0]===null?'Probes parked':'Measuring voltage'):
      'Next probe · '+(nextProbe?'Black':'Red');
    ctx.save();ctx.font='650 14px system-ui';
    roundBox(ctx,15,14,ctx.measureText(caption).width+26,30,7,'#11232fe8');
    textAt(ctx,caption,28,29,'#fff4d8',14);ctx.restore();
    drawBenchStrip(ctx,{par,closed:lever===0,service,blown:s.blown,rewiring,pair:moving?[]:pair});
  },pointer:horizontalOrbitDrag(turn,.18,ui.redraw),
  tap(x,y){
    if(y>=345)return;
    // Pad small contacts and leads in screen space for touch, at any orbit angle.
    const distance=point=>{
      const [px,py]=r.project(point);
      return Math.hypot(x-px,y-py);
    };
    let hit=r.pick(x,y,[...contacts,...parts,...loads,...probes.flatMap(p=>p.parts)]);
    const tolerance=Math.min(21,Math.max(10,10*ui.w/$('#scene').getBoundingClientRect().width));
    if(!hit?.userData.toggle && hit?.userData.term==null && !hit?.userData.fuse){
      let limit=tolerance;
      for(const part of contacts){
        const d=distance(part.position.toArray());
        if(d<limit){limit=d;hit=part;}
      }
    }
    if(!hit){
      let limit=tolerance*.8;
      for(const {cord} of probes){
        const vertices=cord.geometry.attributes.position;
        for(let i=0;i<vertices.count;i+=9){
          const d=distance([vertices.getX(i),vertices.getY(i),vertices.getZ(i)]);
          if(d<limit){limit=d;hit=cord;}
        }
      }
    }
    if(!hit)return;
    if(loads.includes(hit))hit=parts[loads.indexOf(hit)];
    const {term:n,probe,toggle,fuse}=hit.userData;
    if(fuse){gallerySet('stem-probe',4);return;}
    if(toggle){$(service?'[data-action="0"]':'#circuit-switch').click();return;}
    if(probe!=null){
      if(service)inspect.selectedIndex=inspect.selectedIndex===probe+1?0:probe+1;
      else nextProbe=probe;
      ui.redraw();return;
    }
    if(service){
      const a=n==null?parts.indexOf(hit):Math.floor(n/2)-1;
      if(a===0||a===1)gallerySet('stem-probe',a+1);
    }else if(n!=null){
      const id=nextProbe?'gallery-black':'gallery-red';
      nextProbe=1-nextProbe;
      gallerySet(id,names[n]);
    }else if(parts.indexOf(hit)<2)gallerySet('probe-location',parts.indexOf(hit)===0?'a':'b');
  },dispose};
}

function drawBenchStrip(ctx,{par,closed,service,blown,rewiring,pair}){
  roundBox(ctx,15,345,690,62,7,'#192e37f5');
  const high='#edb196',low='#aabfc6';
  const X=[84,84,290,397,487,595,172,243],Y=[360,395,360,360,par?384:360,par?384:360,360,360];
  line(ctx,84,360,119,360,high,2);
  line(ctx,119,360,151,closed?360:350,high,2);
  line(ctx,151,360,172,360,high,2);
  if(service){
    roundBox(ctx,181,350,53,20,4,blown?'#96453a':'#52636c');
    textAt(ctx,blown?'Open':'Fuse',207,360,'#fff',12,'center');
    line(ctx,172,360,181,360,high,2);line(ctx,234,360,243,360,high,2);
  }else line(ctx,172,360,243,360,high,2);
  line(ctx,243,360,290,360,high,2);
  if(!rewiring){
    if(par){
      line(ctx,267,360,267,384,high,2);line(ctx,267,384,487,384,high,2);
      line(ctx,397,360,626,360,low,2);line(ctx,626,360,626,384,low,2);
    }else line(ctx,397,360,487,360,'#e2cd9e',2);
  }
  line(ctx,595,Y[5],652,Y[5],low,2);line(ctx,652,Y[5],652,395,low,2);line(ctx,652,395,84,395,low,2);
  for(const [i,label] of [[2,'A'],[4,'B']]){
    line(ctx,X[i],Y[i],X[i+1],Y[i],'#becdd1',2);
    roundBox(ctx,(X[i]+X[i+1])/2-13,Y[i]-9,26,18,3,'#4f696d');
    textAt(ctx,label,(X[i]+X[i+1])/2,Y[i],'#fff',12,'center');
  }
  for(let i=0;i<(service?8:6);i++){
    const red=pair[0]===i,black=pair[1]===i;
    circle(ctx,X[i],Y[i],red||black?5:3,red?'#ff8c70':black?'#171b20':'#c0bbab','#ece3c9',1);
    if(red&&black)circle(ctx,X[i],Y[i],3,'#171b20');
  }
  textAt(ctx,'+',60,360,'#ffdfb5',14,'center');textAt(ctx,'−',60,395,'#ffdfb5',14,'center');
}
