function seasonsGlobe(ui){
  const r=rigTools(ui),space=planetaryScene(r,ui.redraw),radius=.60,distance=1.46;
  const view=ui.select('globe-view','Earth view',['Orbit','Globe close-up']);
  const camera=benchOrbit(ui,r,'globe',{target:[0,0,0],radius:7.95,heading:-21,minPitch:8,maxPitch:34,initialPitch:32});
  const path=r.mesh(new THREE.TorusGeometry(distance,.006,6,160),0x000000,{emissive:0x5f8199,transparent:true,opacity:.75});
  path.rotation.x=Math.PI/2;
  const sun=space.sun(.29);
  const axis=r.group(),spin=r.group();axis.add(spin);
  space.earth(spin).scale.setScalar(radius);
  r.rod([0,-.76,0],[0,.76,0],.009,0x7299ae,{emissive:0xb7d0d9},axis);
  const sites=[-34,34].map(lat=>{
    const a=lat*Math.PI/180,lon=151*Math.PI/180;
    return r.ell(radius*Math.cos(a)*Math.cos(lon),radius*Math.sin(a),-radius*Math.cos(a)*Math.sin(lon),.018,.018,.018,0xffbd65,{emissive:0xff912c},spin);
  });
  const positions=[[0,0,-distance],[-distance,0,0],[0,0,distance],[distance,0,0]];
  // The light points from the Sun towards Earth. The spin axis always leans towards +x.
  r.keyLight.position.set(0,0,0);r.scene.add(r.keyLight.target);
  return {pointer:camera.pointer,dispose:space.dispose,paint(ctx,s){
    axis.position.set(...positions[s.date]);axis.rotation.z=-s.tilt*Math.PI/180;
    r.keyLight.target.position.copy(axis.position);
    const towardSun=axis.position.clone().negate().normalize().applyAxisAngle(new THREE.Vector3(0,0,1),-axis.rotation.z);
    spin.rotation.y=Math.atan2(-towardSun.z,towardSun.x)-151*Math.PI/180;
    const close=view.value==='Globe close-up';
    path.visible=sun.visible=!close;
    if(close){
      const heading=Math.atan2(-axis.position.x,-axis.position.z)*180/Math.PI;
      const declination=Math.asin(towardSun.y)*180/Math.PI;
      camera.aim(axis.position.toArray(),2.84,heading,(s.site?-13:-49)-.35*declination);
    }else camera.aim(axis.position.clone().multiplyScalar(.2).toArray());
    r.draw(ctx);
    // Keep labels clear of the poles and the observation point.
    const north=axis.localToWorld(new THREE.Vector3(0,.76,0));
    const [nx,ny]=r.project(north.toArray()),[cx,cy]=r.project(axis.position.toArray());
    const length=Math.hypot(nx-cx,ny-cy),dx=(nx-cx)/length,dy=(ny-cy)/length;
    // When the pole tilts behind the globe, mark its direction beyond the limb.
    const distanceToCentre=r.camera.position.distanceTo(axis.position);
    const limb=ui.h*.5*radius/(Math.tan(r.camera.fov*Math.PI/360)*Math.sqrt(distanceToCentre**2-radius**2));
    const tip=Math.max(length,limb+12);
    line(ctx,cx+dx*limb,cy+dy*limb,cx+dx*tip,cy+dy*tip,'#c2dfef',1.5);
    textAt(ctx,'N',Math.max(9,Math.min(ui.w-9,cx+dx*(tip+11))),Math.max(11,cy+dy*(tip+11)),'#f0f9ff',13,'center');
    if(close){
      const at=sites[s.site].getWorldPosition(new THREE.Vector3());
      const [x,y]=r.project(at.toArray());
      circle(ctx,x,y,5.5,'#172533');circle(ctx,x,y,3.8,'#ffba4c');
      const left=x>ui.w/2?-1:1;
      line(ctx,x+left*5,y,x+left*27,y-20,'#fff6d6',1.3);
      roundBox(ctx,x+(left<0?-91:26),y-31,65,22,6,'#081829eb');
      textAt(ctx,s.site?'34° N':'Sydney',x+left*58,y-20,'#fff6d6',13,'center');
    }
  }};
}

function seismicTransectRig(ui){
  const r=rigTools(ui),camera=benchOrbit(ui,r,'margin',{target:[0,-.65,0],radius:6.5,heading:12,minPitch:6,maxPitch:67,initialPitch:22,limit:42});
  r.scene.background=new THREE.Color(0x21343c);
  const sx=x=>x*.012-1.2,sz=y=>-y*.012,sy=d=>-d*.012;
  const rock=r.box(0,-.72,0,2.48,1.44,1.17,0x728d8d,{transparent:true,opacity:.10,depthWrite:false,roughness:1});
  rock.renderOrder=2;
  for(const z of [-.56,.56])for(const h of [0,-1.43])r.rod([-1.24,h,z],[1.24,h,z],.009,0x94a8a4);
  for(const x of [-1.24,1.24])for(const z of [-.56,.56])r.rod([x,0,z],[x,-1.43,z],.008,0x849a98);
  const points=marginEvents(0).map(()=>r.ell(0,0,0,.028,.028,.028,0x78c5ba,{roughness:.84}));
  const section=r.mesh(new THREE.PlaneGeometry(1,1),0xe4ba77,{side:THREE.DoubleSide,transparent:true,opacity:.13,depthWrite:false});
  const highlight=r.ell(0,0,0,.055,.055,.055,0xffaf56,{emissive:0x945129});
  return {pointer:camera.pointer,paint(ctx,s){
    const selected=sectionEvents(s),picked=selected[Math.round(s.pick/100*(selected.length-1))];
    marginEvents(s.margin).forEach((event,i)=>{
      const p=points[i],visible=selected.some(e=>e.x===event.x&&e.y===event.y);
      p.position.set(sx(event.x),sy(event.depth),sz(event.y));
      p.material.color.setHex(visible?(event.depth>50?0xf59980:0x7de5ce):0x6d8287);
    });
    section.position.set(0,-.7,sz((s.start+s.end)/2));section.rotation.y=Math.atan2(s.end-s.start,200);
    section.scale.set(Math.hypot(200,s.end-s.start)*.012,1.4,1);
    highlight.visible=Boolean(picked);
    if(picked)highlight.position.set(sx(picked.x),sy(picked.depth),sz(picked.y));
    camera.aim();r.draw(ctx);
    if(picked)r.tag(ctx,highlight.position.toArray(),fmt(picked.depth,1)+' km');
  }};
}
