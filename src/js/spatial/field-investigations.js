function erosionTrayRig(ui){
  return classroomBench(ui,'hillside',{target:[0,.54,0],radius:7.6,heading:12},r=>{
    const tray=r.group();tray.position.set(.47,.59,0);
    r.box(-.9,.0,0,1.85,.12,1.02,0x727f7e,r.steel,tray);
    r.box(-.9,.09,0,1.78,.11,.94,0x9c6041,r.finishes.porous,tray);
    const supports=[];
    for(const x of [-1.08,.30])for(const z of [-.42,.42]){
      supports.push(r.box(x,0,z,.075,1,.075,0x84928b,r.steel));
    }
    for(const z of [-.51,.51])r.box(-.9,.12,z,1.87,.21,.045,0x939d96,r.steel,tray);
    r.box(-.9,.38,-.49,1.83,.05,.05,0x8a9697,r.steel,tray);
    for(const x of [-1.65,-.13])r.rod([x,.13,-.49],[x,.38,-.49],.018,0x8a9697,r.steel,tray);
    for(let i=0;i<7;i++)r.rod([-1.68+i*.25,.38,-.49],[-1.68+i*.25,.38,.42],.015,0xaab7b2,r.steel,tray);
    const mulch=r.group();tray.add(mulch);
    for(let i=0;i<76;i++){
      const x=-1.73+(i*37%101)/101*1.66,z=(i*53%97)/97*.82-.41;
      const chip=r.box(x,.16,z,.10+(i%4)*.02,.025,.034, i%2?0xd4ab62:0xa7824b,{roughness:.97},mulch);
      chip.rotation.y=i*1.83;
    }
    const rain=r.group();tray.add(rain);
    for(let i=0;i<35;i++){
      const x=-1.67+(i%7)*.25,z=-.39+Math.floor(i/7)*.18;
      r.rod([x,.24,z],[x,.32,z],.006,0x87c8dc,{roughness:.16},rain);
    }
    const outlet=r.box(.68,.64,0,.47,.045,.22,0x84928b,r.steel);
    outlet.rotation.z=-.33;
    const jar=r.mesh(new THREE.CylinderGeometry(.35,.33,.57,48,1,true),0xc4deda,{...r.glass,side:THREE.DoubleSide});
    jar.position.set(.94,.245,0);
    const water=r.cyl(.94,0,0,.31,.31,1,0x9db8ad,{transparent:true,opacity:.66,roughness:.14});
    const deposit=r.cyl(.94,0,0,.30,.30,1,0x8a6143,{roughness:1});
    return s=>{
      const v=erosionTrial(s);tray.rotation.z=-s.slope*Math.PI/180;mulch.visible=!!s.cover;
      for(const leg of supports){
        const top=tray.position.y+(leg.position.x-tray.position.x)*Math.tan(tray.rotation.z)-.055;
        leg.scale.y=top+.043;leg.position.y=(top-.043)/2;
      }
      rain.visible=s.minutes>0 && s.minutes<30;
      const sediment=v.sediment*.0025,liquid=v.runoff*.024;
      water.visible=deposit.visible=s.minutes>0;
      deposit.scale.y=sediment;deposit.position.y=sediment/2;
      water.scale.y=liquid;water.position.y=sediment+liquid/2;
    };
  },(r,ctx,s)=>r.tag(ctx,[.94,.63,0],fmt(erosionTrial(s).runoff)+' L runoff'));
}

function flowerSectionRig(ui){
  return classroomBench(ui,'hillside',{target:[0,.92,0],radius:4.7,heading:5},r=>{
    r.rod([0,-.04,0],[0,.65,0],.057,0x548052,{roughness:.96});
    const ovary=r.ell(0,.63,0,.27,.24,.18,0x7eaa68,{roughness:.9});
    const ovule=r.ell(0,.64,.16,.066,.078,.051,0xf2dd9c,{roughness:.93});
    const style=r.rod([0,.78,0],[0,1.38,0],.05,0x88b576,{roughness:.98});
    const stigma=r.ell(0,1.38,0,.14,.067,.092,0xc3cd83,{roughness:1});
    const petalsAndStamens=[];
    for(let i=0;i<5;i++){
      const a=-Math.PI/2+i*Math.PI/4,x=.48*Math.sin(a),z=-.36*Math.cos(a);
      const petal=r.ell(x,1.03,z,.21,.57,.09,i%2?0xd48699:0xe3a1ae,{roughness:.97});
      petal.rotation.z=-.65*Math.sin(a);petal.rotation.x=-.64*Math.cos(a);petalsAndStamens.push(petal);
    }
    for(const side of [-1,1]){
      petalsAndStamens.push(r.rod([0,.67,0],[side*.32,1.15,.10],.019,0xbbad66));
      petalsAndStamens.push(r.ell(side*.32,1.17,.10,.09,.048,.055,0xe6b558,{roughness:1}));
    }
    const grains=r.group();
    for(let i=0;i<9;i++)r.ell(Math.cos(i*2.4)*.083,1.448,.005+Math.sin(i*2.4)*.045,.021,.018,.021,0xf5c760,{roughness:1},grains);
    const tube=r.tube([[0,1.44,.072],[.007,1.23,.056],[-.011,.92,.058],[0,.70,.17]],.014,0xf3c84f);
    return s=>{
      const v=flowerGroup(s);grains.visible=v.deposit;tube.visible=v.tube;
      const fruit=v.fruit>0;ovary.scale.set(fruit?.38:.27,fruit?.35:.24,fruit?.28:.18);
      ovary.material.color.setHex(fruit?0xc58146:0x7eaa68);
      ovule.visible=style.visible=stigma.visible=!fruit;for(const p of petalsAndStamens)p.visible=!fruit;
      if(fruit){tube.visible=grains.visible=false;}
    };
  },(r,ctx,s)=>{
    if(flowerGroup(s).fruit)r.tag(ctx,[0,.77,.22],'Developing fruit');
    else {r.tag(ctx,[-.46,1.22,.1],'Anther');r.tag(ctx,[.05,1.59,0],'Stigma');r.tag(ctx,[0,.48,.2],'Ovule');}
  });
}

function outcropBlockRig(ui){
  return classroomBench(ui,'hillside',{target:[0,.71,0],radius:7,heading:15},r=>{
    const exposures=[];
    for(let k=0;k<3;k++){
      const group=r.group();exposures.push(group);
      for(const side of [-1,1]){
        const x=side*.68,drop=side>0?.21:0;
        [0xa66e58,0xd7b582,0x888373].forEach((colour,j)=>{
          const y=.28+j*.38-drop;
          r.box(x,y,0,1.35,.378,1.28,colour,r.finishes.porous,group);
          for(let i=0;i<3;i++)r.box(x,y-.125+i*.085,0,1.351,.009,1.282,0x8e735e,{roughness:1},group);
        });
        const left=side<0?-1.35:0,right=left+1.35;
        const h=t=>.62+.23*t+outcropShift(k,drop);
        const shape=new THREE.Shape();
        shape.moveTo(left,h(left));shape.lineTo(right,h(right));shape.lineTo(right,h(right)+.073);shape.lineTo(left,h(left)+.073);shape.closePath();
        const slab=r.mesh(new THREE.ExtrudeGeometry(shape,{depth:1.29,bevelEnabled:false}),0x484151,{roughness:.85},group);slab.position.z=-.645;
      }
      if(k===2)r.box(0,.61,0,.52,1.26,1.32,0x687556,{roughness:1},group);
    }
    return s=>exposures.forEach((g,i)=>g.visible=i===s.section);
  });
}
