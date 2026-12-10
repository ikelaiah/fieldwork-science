function meterCableGeometry([x, y, z], side) {
  const plugX = -.18 + side * .30;
  const bendX = x + side * .75;
  const bendZ = side > 0 ? 1.55 : 1.72;
  const bend = new THREE.Vector3(bendX, .065, bendZ);
  const path = new THREE.CurvePath();
  // Each Bézier segment stays inside its control hull, including the low run on the bench.
  path.add(new THREE.CubicBezierCurve3(
    new THREE.Vector3(plugX, .28, 1.12),
    new THREE.Vector3(plugX + side * .45, .065, 1.9),
    new THREE.Vector3(bendX, .065, bendZ + .4),
    bend
  ));
  path.add(new THREE.CubicBezierCurve3(
    bend,
    new THREE.Vector3(bendX, .065, bendZ - .4),
    new THREE.Vector3(x + side * .77, y + 1.24, z + .18),
    new THREE.Vector3(x + side * .49, y + .92, z + .08)
  ));
  return new THREE.TubeGeometry(path, 48, .022, 8, false);
}

function electricBench(ui){
  const r=rigTools(ui),service=ui.id==='circuit-service';
  const dispose=service?undefined:setBenchEnvironment(ui,r,'workshop',0x8a8174,10.6,5.7);
  const brass=service?r.brass:{...r.brass,roughness:.22,envMapIntensity:1.75};
  r.plinth(8,4.5,service?{}:{roughness:.25,metalness:.23,envMapIntensity:1.55});
  const turn = ui.range('turn', 'Turn bench (°)', -35, 35, 0);
  const inspect = ui.select('probe-view', 'Inspect contact', ['Whole bench', 'Red probe tip', 'Black probe tip']);
  let dragStart = null;
  for(const [x,z,w,d] of [[-3,.12,1.5,2.2],[-1.9,-.7,1.3,.94],[-.32,-.6,1.8,1.4],[1.75,-.6,1.8,1.4],[-.2,.82,1.65,1.13]])r.shadow(x,z,w,d);
  const parts=[],switchLever=r.group(),lamps=[],contacts=[];
  const points=[[-3,.32,-.4],[-3,.32,.68],[-.8,.30,-.6],[.15,.30,-.6],[1.25,.30,-.6],[2.25,.30,-.6]];
  const names=['Supply +','Supply −','A +','A −','B +','B −'];
  r.box(-3,.25,.12,.84,.51,1.64,0x294641,{...r.plastic,bevel:.066});
  for(const [i,p] of points.entries()){
    const part=r.cyl(...p,.105,.13,.23,i%2?0x32383b:0x9c3e32,r.plastic);part.userData.term=i;
    const top=r.ell(p[0],p[1]+.145,p[2],.094,.071,.094,0xe1bc7a,brass);top.userData.term=i;contacts.push(part,top);
  }
  for(const x of [-.32,1.75]){
    const base=r.box(x,.10,-.6,1.17,.21,.84,0x674d3b,{...r.plastic,bevel:.035});parts.push(base);
    if(service){
      const resistor=r.cyl(x,.34,-.6,.15,.15,.56,0xb79864);resistor.rotation.z=Math.PI/2;
      for(const dx of [-.18,-.07,.11]){const band=r.cyl(x+dx,.34,-.6,.155,.155,.046,dx>0?0xb48939:0x6b403a);band.rotation.z=Math.PI/2;}
    }else{
      r.cyl(x,.33,-.6,.22,.24,.24,0xb89a68,brass);
      r.cyl(x,.445,-.6,.222,.222,.026,0xc8a36a,brass);
      const profile=[[.12,.44],[.13,.49],[.15,.53],[.21,.59],[.28,.67],
        [.305,.74],[.31,.80],[.298,.87],[.266,.93],[.218,.984],[.14,1.03],[.065,1.052],[0,1.058]];
      const glass=r.mesh(new THREE.LatheGeometry(profile.map(([radius,y])=>new THREE.Vector2(radius,y)),48),
        0xe6ede9,{...r.glass,roughness:.035,envMapIntensity:2.1});
      glass.position.set(x,0,-.6);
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
  switchLever.position.set(sx-.24,.29,-.68);const lever=r.box(.26,0,0,.58,.09,.11,0xd8bc85,{...r.brass,bevel:.018},switchLever);lever.userData.toggle=true;parts.push(lever);
  const wire=(a,b,bends,c)=>r.tube([a,...bends,b],.036,c,r.plastic);
  wire(points[0],[sx-.24,.27,-.68],[[-2.65,.12,-1.4],[-2.3,.12,-1.38]],0xa4483d);
  if(service){
    wire([sx+.25,.25,-.68],[-1.40,.15,-1.18],[[-1.55,.14,-1.03]],0xac5241);
    wire([-1,.15,-1.18],points[2],[[-.88,.13,-1.0]],0xac5241);
  }else wire([sx+.25,.25,-.68],points[2],[[-1.38,.13,-1.2],[-1.12,.13,-1.18]],0xac5241);
  const series=wire(points[3],points[4],[[.43,.1,-1],[.89,.1,-1]],0xd8a44e);
  const parallel=[wire(points[2],points[4],[[-.74,.12,-1.51],[1.24,.12,-1.51]],0xaf503e),wire(points[3],points[5],[[.22,.10,.16],[2.27,.10,.16]],0x495765)];
  wire(points[5],points[1],[[2.7,.10,.48],[2,.1,1.5],[-2.7,.1,1.48]],0x374956);
  r.box(-.2,.14,.82,1.08,.24,.69,0xd3963f,{...r.plastic,bevel:.064});
  r.box(-.2,.272,.68,.86,.031,.266,0x39403d,{...r.rubber,bevel:.014});
  r.box(-.2,.29,.68,.79,.016,.216,0x819783,{roughness:.18,metalness:0});
  r.cyl(-.2,.31,.97,.16,.16,.07,0x37424b,r.plastic);
  let redIndex=2,blackIndex=3,nextRed=true,previousChoice;
  const leads=[0xb34032,0x222c33].map((c,i)=>{
    const o=r.rod([0,0,0],[0,.7,0],.054,c,r.rubber),tip=r.rod([0,0,0],[0,.20,0],.022,0xc1caca,r.steel);
    o.rotation.z=i?.63:-.63;return [o,tip];
  });
  const cables=[0xba4438,0x20282c].map(c=>r.mesh(new THREE.BufferGeometry(),c,r.rubber));
  let cableKey='';
  const selectors=!service?[ui.select('red','Red probe',names,()=>{redIndex=names.indexOf(selectors[0].value);ui.redraw();}),ui.select('black','Black probe',names,()=>{blackIndex=names.indexOf(selectors[1].value);ui.redraw();})]:[];
  const fuse=service?r.box(-1.2,.17,-1.18,.32,.14,.19,0xcccfc2):null;
  if(service){
    for(const x of [-1.4,-1.0]){r.box(x,.15,-1.18,.08,.16,.24,0xb8bcbc,r.steel);points.push([x,.16,-1.18]);}
    fuse.userData.fuse=true;parts.push(fuse);
  }
  return {paint(ctx,s){
    const degrees = Number(turn.value);
    const angle = Math.atan2(.5, 6.6) + degrees * Math.PI / 180;
    const distance = service ? Math.hypot(.5, 6.6) : 8.65;
    const framing = 1 + .12 * Math.abs(degrees) / 35;
    const par=service?s.wiring===1:s.mode==='parallel',closed=Boolean(s.closed),active=closed&&!s.blown;
    series.visible=!par;parallel.forEach(o=>o.visible=par);switchLever.rotation.z=closed?0:.64;
    const reading=service?circuitNet(s):s;
    if(fuse)fuse.material.color.set(s.blown?0x342927:0xd5ba92);
    for(const {filament,light} of lamps){
      filament.material.emissiveIntensity=active?Math.min(9,s.lampPower*3.1):0;
      light.intensity=active?Math.min(1.6,s.lampPower*.32):0;
    }
    const choice=s.probe;
    if(previousChoice!==choice || service){
      const n=service?(choice===1?2:choice===2?4:choice===4?6:0):choice==='battery'?0:choice==='a'?2:4;
      redIndex=n;blackIndex=n+1;previousChoice=choice;
    }
    const voltage=service?s.source:s.voltage, va=service?reading.va:s.lampVoltage;
    const vals=[voltage,0,active?voltage:0,par?0:active?voltage-va:0,par&&active?voltage:!par&&active?voltage-va:0,0];
    const measured=service?0:vals[redIndex]-vals[blackIndex];
    const key=redIndex+','+blackIndex;
    if(cableKey!==key){
      cableKey=key;
      [redIndex,blackIndex].forEach((n,i)=>{
        cables[i].geometry.dispose();
        cables[i].geometry = meterCableGeometry(points[n], i ? -1 : 1);
      });
    }
    const probesVisible=!service||choice===1||choice===2||choice===4;
    cables.forEach(o=>o.visible=probesVisible);
    inspect.disabled=!probesVisible;
    const focus=probesVisible && inspect.selectedIndex>0 ? [redIndex,blackIndex][inspect.selectedIndex-1] : null;
    if(!service){
      selectors[0].value=names[redIndex];selectors[1].value=names[blackIndex];
      $('#readouts').children[1].querySelector('strong').textContent=measured.toFixed(1)+' V';
    }
    [redIndex,blackIndex].forEach((n,i)=>{const [x,y,z]=points[n],dir=i?-1:1;
      const [handle,tip]=leads[i];
      handle.position.set(x+.28*dir,y+.64,z+.08);
      const foot=new THREE.Vector3(x+.02*dir,y+(n<6?.210:.076),z+.012);
      const head=handle.localToWorld(new THREE.Vector3(0,-.35,0));
      const shaft=head.clone().sub(foot);
      tip.position.copy(foot).lerp(head,.5);
      tip.scale.y=shaft.length()/.20;
      tip.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),shaft.normalize());
      leads[i].forEach(o=>o.visible=probesVisible);
    });
    if(focus===null){
      r.aim([distance * Math.sin(angle) * framing, (service?6.4:4.1) * framing, distance * Math.cos(angle) * framing], [0, 0, 0]);
      r.draw(ctx);
      r.tag(ctx,[-3,.92,.14],voltage+' V');r.tag(ctx,[-.32,1.22,-.6],'A');r.tag(ctx,[1.75,1.22,-.6],'B');
      r.tag(ctx,[-.16,.72,.96],service?document.querySelector('#readouts strong').textContent:measured.toFixed(1)+' V','#ffe3a9');
      r.tag(ctx,[-1.9,.74,-.72],closed?'Closed':'Open');if(fuse)r.tag(ctx,[-1.20,.53,-1.55],s.blown?'Fuse open':'Fuse');
    }else{
      const [x,y,z]=points[focus];
      r.aim([x+1.65*Math.sin(angle),y+.98,z+1.65*Math.cos(angle)],[x,y+.32,z]);
      r.draw(ctx);
      roundBox(ctx,14,14,205,32,6,'#162d35ec');
      textAt(ctx,inspect.value+' · '+(names[focus]??(focus===6?'Fuse left':'Fuse right')),25,30,'#fff5dd',16);
    }
    // The circuit strip links a contact on the bench to its node in the schematic.
    roundBox(ctx,15,345,690,62,7,'#192e37f5');
    const X=[92,92,278,390,493,603],Y=[360,392,360,360,par?388:360,par?388:360];
    line(ctx,92,360,214,360,'#edb196',2);line(ctx,207,closed?360:350,236,360,'#edb196',2);line(ctx,236,360,278,360,'#edb196',2);
    const path=(p,c)=>p.slice(1).forEach((q,i)=>line(ctx,...p[i],...q,c,2));
    if(par){path([[260,360],[260,388],[493,388]],'#edb196');path([[390,360],[632,360],[632,392]],'#aabfc6');}
    else line(ctx,390,360,493,360,'#e2cd9e',2);
    path([[603,Y[5]],[647,Y[5]],[647,398],[92,398],[92,392]],'#adc4c7');
    for(const [i,label] of [[2,'A'],[4,'B']]){
      line(ctx,X[i],Y[i],X[i+1],Y[i],'#becdd1',2);roundBox(ctx,(X[i]+X[i+1])/2-13,Y[i]-9,26,18,3,'#4f696d');
      textAt(ctx,label,(X[i]+X[i+1])/2,Y[i],'#fff',12,'center');
    }
    for(let i=0;i<6;i++)circle(ctx,X[i],Y[i],i===redIndex||i===blackIndex?5:3,i===redIndex?'#ff8c70':i===blackIndex?'#1b1b22':'#c0bbab','#ece3c9',1);
    textAt(ctx,'+ / −',46,375,'#ffdfb5',13,'center');
  },pointer(x,y,start){
    if (!start) {
      if (dragStart) {
        turn.value = dragStart.angle + (x - dragStart.x) * .18;
        ui.redraw();
      }
      return;
    }
    dragStart = null;
    if (y >= 345) return;
    const hit = r.pick(x,y,[...contacts,...parts]);
    if (!hit) {
      dragStart = {x, angle: Number(turn.value)};
      return;
    }
    if(hit.userData.fuse){gallerySet('stem-probe',4);return;}
    if(hit.userData.toggle){document.querySelector(service?'[data-action="0"]':'#circuit-switch').click();return;}
    const n=hit.userData.term;
    if(service){const a=n==null?parts.indexOf(hit):Math.floor(n/2)-1;if(a>=0&&a<=1)gallerySet('stem-probe',a+1);}
    else if(n!=null){if(nextRed)redIndex=n;else blackIndex=n;nextRed=!nextRed;ui.redraw();}
    else if(parts.indexOf(hit)<2){gallerySet('probe-location',parts.indexOf(hit)===0?'a':'b');}
  },dispose};
}
