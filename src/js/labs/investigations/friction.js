const sledSurfaces = [
  {name:'Timber', static:.4, sliding:.3, colour:0xad8056, roughness:.64},
  {name:'Polished metal', static:.25, sliding:.18, colour:0x98a7ac, roughness:.23},
  {name:'Rubber mat', static:.8, sliding:.65, colour:0x4f6260, roughness:.95}
];

function sledPull(s, time=s.time) {
  const surface=sledSurfaces[s.surface];
  const peak=s.weight*surface.static, steady=s.weight*surface.sliding;
  return {peak,steady,force:time<=2?peak*time/2:steady,travel:Math.max(0,time-2)/4};
}

registerStemLab({
  id:'friction-sled',name:'Which surface takes the most pull?',subject:SCIENCE,topic:'Friction · Suggested Years 7–8',book:'physics',
  summary:'Pull a weighted sled across three surfaces and read the force needed to start and sustain motion.',
  question:'Which surface needs the greatest steady pull for the same load?',
  description:'Read the horizontal force meter as tension rises. Once the sled breaks free, the operator pulls it at constant speed.',
  model:'A level track, horizontal pull and ideal force meter. The material pairs have illustrative friction coefficients. The brief acceleration at breakaway is omitted.',
  investigation:['Use Timber and a weight of 10 N. Move Pull time to 2 s. Capture A and check whether the sled has started moving.',
    'Move to 5 s and capture B. Compare the pull just before sliding with the pull while moving steadily.',
    'Predict the order of the three surfaces. Test each at 10 N and 5 s. Rank the readings in newtons. Why would comparing different times be unfair?'],
  controls:[choiceControl('surface','Track surface',sledSurfaces.map(m=>m.name)),rangeControl('weight','Weight on track',5,20,10,1,'N'),rangeControl('time','Pull time',0,6,0,.1,'s')],
  playback:{key:'time',label:'Pull the sled',duration:6000,restart:true},
  paint(ctx,s){
    const p=sledPull(s),x=45+100*p.travel;
    apparatusPlate(ctx,'Friction sled','Pull horizontally and read the spring scale.');
    roundBox(ctx,15,268,305,23,4,'#8f7660');roundBox(ctx,x,227,73,40,6,gold);
    line(ctx,x+73,246,x+105,246,pale,3);roundBox(ctx,x+105,231,72,30,5,'#455e63');
    labText(ctx,fmt(p.force)+' N',x+141,246,16,pale,'center');
    labText(ctx,sledSurfaces[s.surface].name,36,323);
    labText(ctx,'Horizontal pull (N)',357,57,19);
    const px=t=>388+47*t,py=f=>317-14*f;
    for(const f of [0,4,8,12,16]){line(ctx,388,py(f),670,py(f),'#536671');labText(ctx,f,380,py(f),13,pale,'right');}
    for(let t=0;t<=6;t++)labText(ctx,t,px(t),339,14,pale,'center');
    line(ctx,px(0),py(0),px(Math.min(2,s.time)),py(sledPull(s,Math.min(s.time,2)).force),teal,3);
    if(s.time>2){line(ctx,px(2),py(p.peak),px(2),py(p.steady),teal,3);line(ctx,px(2),py(p.steady),px(s.time),py(p.steady),teal,3);}
    circle(ctx,px(s.time),py(p.force),5,gold);labText(ctx,'Time (s)',532,371,16,pale,'center');
    return [['Surface',sledSurfaces[s.surface].name],['Meter',fmt(p.force)+' N'],['Sled',s.time<=2?'At rest':'Constant speed']];
  }
});
