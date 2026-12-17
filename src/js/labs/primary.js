function leafAreaAt(day,fraction){return 12*Math.exp(.13*day*fraction);}
function waterPhaseAt(q){
  const melt=unitInterval((q-2.1)/33.4),gas=q>=302.9?1:unitInterval((q-77.3)/225.6);
  const solid=1-melt,liquid=melt-gas;
  const temp=q<2.1?-10+q/.21:q<35.5?0:q<77.3?(q-35.5)/.418:q<302.9?100:100+(q-302.9)/.20;
  const phase=solid>=1?'Ice':solid>0?'Melting':gas===0?'Liquid water':gas<1?'Boiling':'Water vapour';
  return {solid,liquid,gas,temp,phase};
}
// Use displaced water to decide when the melting block can lift off the bottom.
function waterColumn(solid,liquid){
  const side=.93*Math.cbrt(solid),area=Math.PI*.686**2,waterVolume=liquid*.93**3*.917;
  const level=Math.min(waterVolume/Math.max(.01,area-side*side),(waterVolume+.917*side**3)/area);
  return {side,level,iceBase:Math.max(0,level-.917*side)};
}

// Pack a disordered liquid once, then fill the occupied region from the bottom.
// A repeatable sequence avoids flicker and keeps molecules from overlapping.
const waterLiquidDots=(()=>{
  const dots=[];
  for(let i=0;i<2000 && dots.length<36;i++){
    const x=437+126*((i*.754877666)%1),y=286-58*((i*.569840291)%1);
    if(dots.every(([a,b])=>(a-x)**2+(b-y)**2>=12**2))dots.push([x,y]);
  }
  return dots.sort((a,b)=>b[1]-a[1]);
})();

function waterParticlePositions(q){
  const {solid,gas}=waterPhaseAt(q);
  const ice=Math.round(36*solid),vapour=Math.round(36*gas),wet=36-ice-vapour;
  const surface=wet?waterLiquidDots[wet-1][1]-14:284;
  const dots=waterLiquidDots.slice(0,wet).map(([x,y],j)=>[x+.5*Math.sin(j*4+q*.05),y+.5*Math.cos(j*7+q*.05)]);
  for(let i=0;i<ice;i++)dots.push([459+i%6*16,surface-Math.floor(i/6)*16]);
  // Spread vapour through the available space above the remaining liquid.
  for(let i=0;i<vapour;i++){
    const a=i*2.399963+q*.012,r=(wet?96:104)*Math.sqrt((i+.5)/vapour);
    const y=211+r*Math.sin(a);
    dots.push([500+r*Math.cos(a),wet?107+(y-107)*(surface-107)/208:y]);
  }
  return dots;
}

function seedling(ctx,x,base,area){
  const h=34+11.5*Math.sqrt(area),n=4+Math.floor(Math.sqrt(area)*.56);
  line(ctx,x,base,x,base-h,'#47794f',3);
  for(let i=0;i<n;i++){
    const y=base-h*(.29+.69*i/n),dir=i%2?1:-1,reach=(9+Math.sqrt(area)*4.0)*(1-i/n*.55);
    ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.beginPath();ctx.moveTo(0,0);
    ctx.bezierCurveTo(reach*.15,-reach*.48,reach*.66,-reach*.57,reach,-reach*.48);
    ctx.bezierCurveTo(reach*.73,-reach*.12,reach*.42,reach*.14,0,0);
    const leaf=ctx.createLinearGradient(0,0,reach,-reach*.5);leaf.addColorStop(0,'#345d34');leaf.addColorStop(.64,'#75a04a');leaf.addColorStop(1,'#a9bd6c');
    ctx.fillStyle=leaf;ctx.fill();line(ctx,0,0,reach*.89,-reach*.43,'#b5c486',.8);ctx.restore();
  }
  const clay=ctx.createLinearGradient(x-42,0,x+42,0);clay.addColorStop(0,'#7e5344');clay.addColorStop(.30,'#c18b64');clay.addColorStop(1,'#895741');
  poly(ctx,[[x-43,base],[x+43,base],[x+32,base+49],[x-32,base+49]],clay);
  oval(ctx,x,base,43,8,0,'#594435','#b38266',3);for(let i=0;i<23;i++)circle(ctx,x-34+(i*19%67),base-3+(i*11%6),1,'#8d7255');
}
registerPrimaryLab({
  year: 4,
  syllabusFocus: 'Pose a fair-test question about light and leaf growth. Identify what must stay the same.',
  id: 'seedling-light-trial',
  skill: 'PQU',
  name: 'Seedling light trial',
  topic: 'Living things and energy',
  summary: 'Grow two seedlings side by side and change how much light one receives.',
  question: 'Keep water and soil the same. Which plant gains more leaf area over ten days?',
  description: 'Plants use light energy to make sugars that support growth. Compare the total leaf area of two model seedlings that started the same size.',
  model: 'Only the amount of light changes. Both plants are the same kind and have the same soil, water and temperature. Real plants may grow at different rates.',
  resource: ['Science Learning Hub · Photosynthesis','https://www.sciencelearn.org.nz/images/4968-photosynthesis-an-overview'],
  controls: [choiceControl('shade','Light reaching the test plant',['25% light','50% light','Full light'],1),rangeControl('day','Growing day',0,10,4)],
  paint: (ctx,s)=>{
    const fraction=[.25,.5,1][s.shade],area=f=>leafAreaAt(s.day,f);
    primaryBench(ctx,'Window nursery','Same seedlings, water and soil');
    const wall=ctx.createLinearGradient(0,74,0,291);wall.addColorStop(0,'#d3dfd4');wall.addColorStop(1,'#a4b8a7');
    roundBox(ctx,32,79,656,225,8,wall);
    for(let i=0;i<2;i++){
      const x=203+310*i,f=i?fraction:1;roundBox(ctx,x-105,91,210,157,4,'#d8e7df','#81948b',4);
      line(ctx,x-104,150,x+104,150,'#b1c4ba',3);line(ctx,x,94,x,245,'#b1c4ba',3);
      if(i&&f<1){ctx.fillStyle='rgba(36,57,50,'+((1-f)*.46)+')';ctx.fillRect(x-103,93,206,153);
        for(let k=0;k<12;k++)line(ctx,x-103,94+12*k,x+103,94+12*k,'#71878099',2);}
      seedling(ctx,x,270,area(f));fieldTag(ctx,x-115,335,230,i?'Test plant':'Reference plant',Math.round(100*f)+'% light · '+area(f).toFixed(1)+' cm²');
    }
    return [['Growing day',String(s.day)],['Reference leaf area',area(1).toFixed(1)+' cm²'],['Test leaf area',area(fraction).toFixed(1)+' cm²']];
  },
  playback:{key:'day',label:'Grow seedlings',duration:4200}
});

registerPrimaryLab({
  year: 4,
  syllabusFocus: 'Describe changes of state as water gains or loses energy. The kJ values are slider settings. No energy calculation is required.',
  id: 'water-phase-window',
  describe({heat}) {
    const {solid, liquid, gas} = waterPhaseAt(heat);
    return [
      solid > 0 && 'Ice particles form a fixed pattern with gaps.',
      liquid > 0 && 'Particles in liquid water are close together and can move past one another.',
      gas > 0 && 'Water vapour particles are much farther apart.'
    ].filter(Boolean).join(' ');
  },
  name: 'Ice, liquid and vapour',
  topic: 'Energy and matter',
  summary: 'Add or remove heat and inspect how water particles are arranged.',
  question: 'While ice is melting, what happens to the thermometer as you add heat?',
  description: 'The tiny particles in water are called molecules. In ice, they form a pattern with gaps. As ice melts, the molecules leave their fixed positions, move past one another and are closer together on average. When water boils, molecules entering the gas move much farther apart. The temperature stays steady during each change of state.',
  model: 'The beaker starts with 100 g of pure water at normal air pressure. The model keeps track of water vapour that leaves the beaker. Real water vapour is invisible. The drawing shows the particles much larger than life. No heat escapes to the room.',
  resource: ['Science Learning Hub · Water as a solid, liquid and gas','https://www.sciencelearn.org.nz/resources/611-looking-at-water-solid-liquid-or-gas'],
  controls: [rangeControl('heat','Energy added',0,305,16,1,'kJ')],
  paint: (ctx,s)=>{
    const q=s.heat,{solid,liquid,gas,temp,phase}=waterPhaseAt(q),{side,level,iceBase}=waterColumn(solid,liquid);
    primaryBench(ctx,'Water sample','100 g at atmospheric pressure');
    // Photograph-backed bench for the measurement view and devices using Canvas 2D.
    const waterLine=drawBenchBeaker(ctx,257,135,0,200*level,0,0);
    if(side>.005){
      const h=side*104,base=iceBase>0?waterLine+.917*h:272,x=180-h/2;
      const tint=ctx.createLinearGradient(x,base-h,x+h,base);
      tint.addColorStop(0,'#eff7f2d4');tint.addColorStop(.35,'#afcbd2ae');tint.addColorStop(1,'#8ba7afdb');
      roundBox(ctx,x,base-h,h,h,Math.max(1,h*.10),tint,'#d4e6e5',1.1);
      poly(ctx,[[x+4,base-h],[x+h*.17,base-h-h*.09],[x+h*.96,base-h-h*.09],[x+h*.89,base-h]],'#d5e6e6d4');
    }
    if(gas>0&&liquid>0)for(let i=0;i<18;i++){const f=(q*.08+i*.616)%1;circle(ctx,126+(i*47%109),272-f*(272-waterLine),Math.min(1+i%3,(272-waterLine)*.1),null,'#d9edee',1.1);}
    const backdrop=ctx.createLinearGradient(355,0,720,420);
    backdrop.addColorStop(0,'#1d343c');backdrop.addColorStop(1,'#152a32');
    ctx.fillStyle=backdrop;ctx.fillRect(355,0,365,420);
    textAt(ctx,'Water particles',377,33,'#f0efdf',20);
    textAt(ctx,'Magnified model',377,56,'#b5cecd',14);
    const lens=ctx.createRadialGradient(475,180,8,500,211,119);lens.addColorStop(0,'#385967');lens.addColorStop(.83,'#203e4c');lens.addColorStop(1,'#142e39');
    circle(ctx,500,211,119,lens,'#b4caca',4);
    for(const [x,y] of waterParticlePositions(q)){
      circle(ctx,x,y,4.9,'#76bcc9','#c4e0df',.9);circle(ctx,x-1.4,y-1.8,1.25,'#edfcf6');
    }
    fieldTag(ctx,65,341,244,'Thermometer',temp.toFixed(0)+' °C · '+phase);
    fieldTag(ctx,372,341,318,'Particle key','Each dot is a water particle');
    return [['Temperature',temp.toFixed(0)+' °C'],['State of sample',phase],['Liquid water',Math.round(100*liquid)+' g']];
  },
  playback:{key:'heat',label:'Heat sample',duration:13000},
  actions:[['Add 5 kJ',s=>s.heat=Math.min(305,s.heat+5)],['Remove 5 kJ',s=>s.heat=Math.max(0,s.heat-5)]]
});

const dispersalTypes=['Winged seed','Tufted seed','Compact seed'],seedSpeeds=[1.25,.50,2.50];
function windSeed(ctx,x,y,kind,scale,angle){
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.rotate(angle);
  if(kind===0){
    ctx.beginPath();ctx.moveTo(0,6);ctx.bezierCurveTo(5,-10,15,-38,29,-34);ctx.bezierCurveTo(30,-16,16,-4,0,6);
    ctx.fillStyle='#d8bd85';ctx.fill();for(let i=0;i<4;i++)line(ctx,2,3,17+i*3,-21-i*3,'#a48453',.8);
  }else if(kind===1){
    line(ctx,0,2,0,-19,'#a17f59',1.6);for(let i=0;i<18;i++){const a=Math.PI*(1.05+.89*i/17);
      line(ctx,0,-17,24*Math.cos(a),-16+13*Math.sin(a),'#fff6da',1.1);}
  }
  oval(ctx,0,4,kind===2?6:4,8,-.20,'#875930','#d6ba82',1);ctx.restore();
}
registerPrimaryLab({
  year: 5,
  syllabusFocus: 'Explain how seed structures help dispersal and how that evidence could guide revegetation.',
  id: 'seed-flight',
  name: 'Seed flight field',
  topic: 'Plant adaptations',
  summary: 'Release different seed shapes into the same wind and compare their landing distances.',
  question: 'Which seed stays in the air longest when the release height and wind stay the same?',
  description: 'A wing or a tuft can slow a falling seed. A seed that takes longer to land can travel farther in the wind.',
  model: 'Each model seed falls at a constant example speed. Wind is steady and horizontal. Real seeds spin, tumble and meet gusts.',
  resource: ['Science Learning Hub · Seed dispersal','https://www.sciencelearn.org.nz/resources/103-seed-dispersal'],
  controls: [choiceControl('kind','Seed shape',dispersalTypes),rangeControl('wind','Wind speed',0,3,1.5,.25,'m/s'),rangeControl('height','Release height',1,3,2,.5,'m'),rangeControl('travel','Drop progress',0,100,45,1,'%')],
  paint: (ctx,s)=>{
    const fall=s.height/seedSpeeds[s.kind],t=fall*s.travel/100,distance=s.wind*t,alt=s.height*(1-s.travel/100);
    const g=ctx.createLinearGradient(0,0,0,360);g.addColorStop(0,'#648ea4');g.addColorStop(.77,'#e1e6ce');g.addColorStop(1,'#8b9970');ctx.fillStyle=g;ctx.fillRect(0,0,720,420);
    for(let k=0;k<2;k++){ctx.beginPath();ctx.moveTo(0,302);for(let i=0;i<=720;i+=8)ctx.lineTo(i,260+k*20+13*Math.sin(.012*i+k)+6*Math.sin(i*.033));ctx.lineTo(720,350);ctx.lineTo(0,350);ctx.fillStyle=k?'#748566':'#99a58a';ctx.fill();}
    const ground=312,X=d=>72+d*32,Y=h=>ground-h*32;
    line(ctx,40,ground,685,ground,'#d6d3a0',3);
    for(let i=0;i<=18;i+=3){line(ctx,X(i),ground,X(i),ground+8,'#3f5144',2);textAt(ctx,i+' m',X(i),ground+21,'#253c39',14,'center');}
    ctx.save();ctx.setLineDash([4,5]);line(ctx,X(0),Y(s.height),X(distance),Y(alt),'#fff5d3',2);ctx.restore();
    windSeed(ctx,X(distance),Y(alt)-6,s.kind,1.05,Math.sin(t*9)*.36);
    circle(ctx,594,103,65,'#dbe1ce','#eff0dc',2);
    windSeed(ctx,586,117,s.kind,2.10,-.13);textAt(ctx,'Seed close-up',594,183,'#25403b',14,'center');
    roundBox(ctx,18,15,255,50,7,'#263d43e8');textAt(ctx,dispersalTypes[s.kind],32,32,'#fff5d5',17);textAt(ctx,'Wind '+fmt(s.wind)+' m/s',32,52,'#d8e8e5',14);
    if(s.wind>0)arrow(ctx,158,43,164+s.wind*26,43,'#f8e6b2',2,7);
    fieldTag(ctx,30,354,316,'Time since release',t.toFixed(2)+' s');
    fieldTag(ctx,369,354,317,'Distance downwind',distance.toFixed(2)+' m');
    return [['Time in air so far',t.toFixed(2)+' s'],['Height above ground',alt.toFixed(2)+' m'],['Distance downwind',distance.toFixed(2)+' m']];
  },
  playback:{key:'travel',label:'Release seed',duration:3500,restart:true},
  changed:(s,k)=>{if(k!=='travel')s.travel=0;}
});

const soluteNames=['Table salt','Sugar','Sand'];
registerPrimaryLab({
  year: 5,
  syllabusFocus: 'Identify the variables in a fair test of how water volume affects dissolving.',
  id: 'dissolving-bench',
  skill: 'PQU',
  name: 'What dissolves?',
  topic: 'Properties of materials',
  summary: 'Compare how much salt, sugar or sand dissolves in room-temperature water.',
  question: 'With the same amount of salt, what changes when you double the amount of water?',
  description: 'When salt dissolves, it is still in the water even though you cannot see its grains. When no more can dissolve, the solution is saturated. Extra salt stays at the bottom.',
  model: 'The model shows the final mixture after stirring at about 20 °C. In 100 mL of water, about 36 g of salt or 200 g of sugar can dissolve at this temperature. Sand does not dissolve in this model.',
  resource: ['Science Learning Hub · Sugar dissolving in water','https://www.sciencelearn.org.nz/images/576-sugar-dissolving-in-water'],
  controls: [choiceControl('substance','Test material',soluteNames),rangeControl('mass','Material added',5,60,25,5,'g'),rangeControl('volume','Water volume',25,100,50,25,'mL')],
  paint: (ctx,s)=>{
    const dissolved=Math.min(s.mass,[.36,2,0][s.substance]*s.volume),left=s.mass-dissolved;
    primaryBench(ctx,'Mixing bench','Final mixture after stirring at 20 °C');
    ctx.save();ctx.translate(118,40);ctx.scale(1.2,1.2);drawBenchBeaker(ctx,215,85,0,s.volume*1.8,0,0);ctx.restore();
    if(left>0){const h=4+32*left/60;ctx.drawImage(precipitateSprites().bed,211,302-h,142,h);
      if(s.substance===2)for(let i=0;i<Math.ceil(left*2);i++)circle(ctx,217+i*19%129,299-(i*17%97)/97*h*.54,1.4,'#b58d54');}
    roundBox(ctx,404,104,268,207,10,'#203b41ea');
    textAt(ctx,'Where did the material go?',423,135,'#f1e6be',17);
    for(const [i,amount,label,col] of [[0,dissolved,'Dissolved','#8bd3d3'],[1,left,'Undissolved','#e5c58c']]){
      const y=183+71*i;textAt(ctx,label+' · '+fmt(amount,1)+' g',425,y,'#eff3e9',15);
      roundBox(ctx,425,y+15,214,8,3,'#53646a');if(amount>0)roundBox(ctx,425,y+15,214*amount/s.mass,8,3,col);
    }
    fieldTag(ctx,116,335,478,soluteNames[s.substance],fmt(s.mass)+' g added to '+s.volume+' mL of water');
    return [['Material',soluteNames[s.substance]],['Dissolved',fmt(dissolved,1)+' g'],['Left at the bottom',fmt(left,1)+' g']];
  }
});

const testerSamples=['Copper strip','Aluminium foil','Dry wood','Plastic strip'];
registerPrimaryLab({
  year: 6,
  syllabusFocus: 'Frame a fair comparison of conductors by changing just the test material.',
  id: 'material-circuit-tester',
  skill: 'PQU',
  name: 'Material circuit tester',
  topic: 'Electrical energy',
  summary: 'Clip a sample into a simple circuit and use the lamp to test whether it conducts.',
  question: 'Which materials complete the circuit when only the sample changes?',
  description: 'A conducting sample completes the path through the battery and lamp. An insulating sample leaves the lamp off. Compare samples of the same length in the same circuit.',
  model: 'The model uses a 3 V battery. The lamp’s resistance stays the same. The metals offer very little resistance to the flow of electricity compared with the lamp. Dry wood and plastic stop the flow in this model.',
  resource: ['PhET · Circuit Construction Kit: DC','https://phet.colorado.edu/en/simulations/circuit-construction-kit-dc'],
  controls: [choiceControl('sample','Material between the clips',testerSamples),choiceControl('closed','Switch',['Open','Closed'],1)],
  paint: (ctx,s)=>{
    const conducting=s.sample<2,on=Boolean(s.closed&&conducting);
    primaryBench(ctx,'Continuity bench','A battery, a lamp and one test sample');
    const wire=(points,c)=>{for(let i=1;i<points.length;i++){line(ctx,...points[i-1],...points[i],'#172b31',7);line(ctx,...points[i-1],...points[i],c,4);}};
    wire([[161,155],[161,115],[363,115]],'#d99a79');wire([[457,115],[575,115],[575,235],[483,235]],'#d99a79');
    wire([[299,235],[276,235],[276,277],[230,277]],'#8bb7b6');wire([[170,277],[113,277],[113,201]],'#8bb7b6');
    roundBox(ctx,97,153,80,58,7,'#333b40','#959d95');roundBox(ctx,97,153,80,18,5,'#ba845c');textAt(ctx,'+   3 V',138,174,'#fff4d0',15,'center');
    drawLamp(ctx,410,115,false,on?2.4:0,'A');
    roundBox(ctx,160,263,82,27,4,'#3d4244');line(ctx,171,277,231,s.closed?277:252,'#d5b87f',5);
    const c=['#c6895c','#bdc9ca','#9b7852','#e5a87f'][s.sample];roundBox(ctx,317,220,149,30,4,c,'#29383b');
    for(let i=0;i<6;i++)line(ctx,322,222+i*4,460,223+i*4,s.sample===2?'#6c5038':s.sample<2?'#fff1d449':'#f6c6a051',1);
    for(const x of [312,469]){poly(ctx,[[x-17,228],[x+17,222],[x+13,241],[x-17,241]],'#8d9b9b','#29383b');circle(ctx,x-4,235,3,'#d5dfd4');}
    fieldTag(ctx,34,339,295,'Test sample',testerSamples[s.sample]);fieldTag(ctx,351,339,335,'Lamp observation',on?'Lit':'Off');
    return [['Switch',s.closed?'Closed':'Open'],['Lamp',on?'Lit':'Off'],['Conclusion',s.closed?(conducting?'Conductor':'Insulator'):'Close switch to test']];
  }
});

registerPrimaryLab({
  year: 6,
  syllabusFocus: 'Use pulse and breathing data to support a claim about recovery.',
  id: 'pulse-recovery',
  skill: 'DAT',
  name: 'Pulse and breathing recovery',
  topic: 'Body systems',
  summary: 'Follow a model child through activity and rest. Compare heart rate with breathing rate.',
  question: 'After activity ends, do the pulse and breathing rate return to their resting values immediately?',
  description: 'Working muscles need more oxygen. Breathing brings oxygen into the lungs, and the heart circulates oxygen-rich blood. Both rates rise during activity and gradually fall during recovery.',
  model: 'The graph shows how one model child responds. Real rates vary from person to person. The graph shows rates per minute.',
  resource: ['KidsHealth · Your heart and circulatory system','https://kidshealth.org/en/kids/heart.html'],
  controls: [choiceControl('pace','Activity',['Walking','Jogging','Running'],1),rangeControl('active','Time exercising',1,5,3,1,'min'),rangeControl('elapsed','Time since starting',0,10,2,.25,'min')],
  paint: (ctx,s)=>{
    function rates(t){
      const effort=(1-Math.exp(-Math.min(t,s.active)/.85))*Math.exp(-Math.max(0,t-s.active)/1.35);
      return [Math.round(80+[22,48,76][s.pace]*effort),Math.round(18+[6,14,23][s.pace]*effort)];
    }
    const [heart,breaths]=rates(s.elapsed),running=s.elapsed<=s.active;
    plate(ctx,'Activity monitor','Rates per minute');
    for(const [x,label,c] of [[371,'Heart rate','#ffb39c'],[514,'Breathing rate','#8ee0cb']]){
      line(ctx,x,43,x+24,43,c,3);textAt(ctx,label,x+32,43,c,15);
    }
    const x=t=>67+61*t,y=r=>321-1.4*r;
    ctx.fillStyle='#47655650';ctx.fillRect(x(0),88,x(s.active)-x(0),233);textAt(ctx,'Activity',x(0)+8,104,'#c9e4cb',13);
    textAt(ctx,'Recovery',x(s.active)+8,104,'#c2d2d9',13);
    for(const n of [0,40,80,120,160]){line(ctx,x(0),y(n),x(10),y(n),'#93aba749',1);textAt(ctx,String(n),53,y(n),'#d5ddda',12,'right');}
    for(let k=0;k<2;k++){ctx.beginPath();for(let i=0;i<=160;i++){const t=s.elapsed*i/160;i?ctx.lineTo(x(t),y(rates(t)[k])):ctx.moveTo(x(t),y(rates(t)[k]));}
      ctx.strokeStyle=k?'#8ee0cb':'#ffb39c';ctx.lineWidth=3;ctx.stroke();circle(ctx,x(s.elapsed),y(k?breaths:heart),5,ctx.strokeStyle);}
    for(let i=0;i<=10;i+=2)textAt(ctx,i+' min',x(i),337,'#d3dedb',12,'center');
    fieldTag(ctx,36,354,312,'Heart rate',heart+' beats/min');fieldTag(ctx,364,354,320,'Breathing rate',breaths+' breaths/min');
    return [['Phase',s.elapsed===0?'Resting':running?'Exercising':'Recovering'],['Heart rate',heart+' beats/min'],['Breathing rate',breaths+' breaths/min']];
  },
  playback:{key:'elapsed',label:'Run observation',duration:8000}
});
