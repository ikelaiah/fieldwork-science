function doubleSlitRig(ui){
  return classroomBench(ui,'workshop',{target:[0,.61,0],radius:7.9,heading:-25},r=>{
    r.box(0,.10,0,3.45,.15,.42,0x737f7e,r.steel);
    function mount(x){
      const group=r.group();group.position.x=x;
      r.box(0,.20,0,.27,.12,.45,0x50605c,r.rubber,group);
      r.rod([0,.26,0],[0,.66,0],.031,0xabb7b3,r.steel,group);return group;
    }
    const lamp=mount(-1.42),slits=mount(-.86),screen=mount(1.25);
    r.rod([-.17,.77,0],[.17,.77,0],.10,0x606f73,r.steel,lamp);
    const emitter=r.ell(.174,.77,0,.013,.075,.075,0xffad69,{},lamp);
    r.box(0,.77,0,.035,.47,.42,0x333b42,r.steel,slits);
    const openings=[-1,1].map(side=>r.box(-.02,.77,.05*side,.015,.21,.009,0xe9e2bb,{},slits));
    r.box(0,.78,0,.04,.76,.96,0xc4c6bf,{roughness:.92},screen);
    const canvas=document.createElement('canvas');canvas.width=320;canvas.height=80;
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const face=r.mesh(new THREE.PlaneGeometry(.89,.65),0xffffff,{map:texture,roughness:1},screen);
    face.position.set(-.025,.78,0);face.rotation.y=-Math.PI/2;
    let previous='';
    return s=>{
      screen.position.x=-.86+1.54*s.distance;
      openings[0].position.z=-.2*s.separation;
      openings[1].position.z=.2*s.separation;
      const key=[s.source,s.distance,s.separation].join('/');
      if(key===previous)return;previous=key;
      emitter.material.color.set(slitSources[s.source].colour);
      fringeStrip(canvas.getContext('2d'),0,0,320,80,s);texture.needsUpdate=true;
    };
  },(r,ctx,s)=>r.tag(ctx,[-.86+1.54*s.distance,1.3,0],fmt(s.distance)+' m'));
}
