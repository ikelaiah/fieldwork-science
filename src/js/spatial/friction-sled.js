function frictionSledRig(ui){
  return classroomBench(ui,'workshop',{target:[0,.26,0],radius:7.6},r=>{
    const track=r.box(0,.06,0,3.3,.14,1.1,0xffffff,{bevel:.04,roughnessMap:r.rubber.roughnessMap});
    const moving=r.group();
    r.box(0,.25,0,.76,.22,.61,0xb37445,{roughness:.62,bevel:.035},moving);
    const load=r.cyl(0,.45,0,.22,.22,.21,0xb5b8ae,r.steel,moving);
    r.rod([.38,.26,0],[.7,.26,0],.018,0xc6bd9c,r.brass,moving);
    r.box(.96,.26,0,.55,.17,.19,0x758d8c,r.steel,moving);
    for(let i=0;i<=6;i++)r.box(.76+i*.061,.35,0,.012,.008,i%2?.05:.1,0x283e46,{},moving);
    const pointer=r.box(.76,.36,0,.025,.016,.14,0xca634c,{},moving);
    return s=>{
      const material=sledSurfaces[s.surface],p=sledPull(s);
      track.material.color.setHex(material.colour);track.material.roughness=material.roughness;track.material.metalness=s.surface===1?.75:.04;
      track.material.roughnessMap=s.surface===1?r.steel.roughnessMap:r.rubber.roughnessMap;
      moving.position.x=-1.15+1.45*p.travel;load.scale.y=s.weight/10;load.position.y=.36+.105*load.scale.y;
      pointer.position.x=.76+.366*p.force/16;
    };
  },(r,ctx,s)=>r.tag(ctx,[-.19+1.45*sledPull(s).travel,.52,0],fmt(sledPull(s).force)+' N'));
}
