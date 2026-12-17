const densitySamples=[['Aluminium',2.70],['Iron',7.87],['Copper',8.96]];
function densityReading(s){
  const volume=[20,10,15][s.size],mass=densitySamples[s.sample][1]*volume;
  return {volume,mass,balance:12+(s.place===1?mass:0)-s.tare,level:40+(s.place===2?volume:0)};
}
registerStemLab({
  describe(s) {
    return 'Bottom of water meniscus at '+densityReading(s).level+' mL. Reference densities in grams per cubic centimetre. '+
      densitySamples.map(([name,d])=>name+' '+d.toFixed(2)).join(', ')+'.';
  },
  id:'unknown-density',name:'Identify an unknown by density',subject:SCIENCE,topic:'Measurement and materials',book:'physics',
  summary:'Weigh an irregular solid, measure displaced water and identify the material from your readings.',
  description:'A fully submerged solid displaces its own volume of water. Divide its mass by that volume, using 1 mL = 1 cm³.',
  model:'Each unknown is a pure sinking solid. The dry weighing tray is 12.0 g. The balance resolves 0.1 g and the cylinder has 1 mL divisions. Density alone cannot uniquely identify every real material.',
  question:'Does a different-sized piece of the same unknown give the same density?',
  investigation:['Choose specimen A, Large, beside the instruments. Use Tare empty tray to zero the balance. Read the bottom of the curved water surface and choose Record reading.',
    'Move the specimen onto the tray and record the mass. Then submerge it and record the final water level. Use Record reading in both positions. Capture A.',
    'Subtract the starting water level from the final level. Divide mass by this volume. Change only the size to Small, repeat the three readings and capture B. Which reference fits both? Which piece is more sensitive to a one-division error?'],
  controls:[choiceControl('sample','Unknown specimen',['A','B','C']),choiceControl('size','Piece size',['Large','Small','Medium']),choiceControl('place','Specimen position',['Beside instruments','On weighing tray','Submerged in cylinder'])],
  initial:()=>({tare:0,record:{}}),
  changed(s,key){if(key!=='place'){s.record={};s.place=0;}},
  actions:[['Tare empty tray',s=>{if(s.place===1){s.message='Move the specimen off the tray before taring.';return;}s.tare=12;delete s.record.mass;}],
    ['Record reading',s=>{const r=densityReading(s);
      if(s.place===1 && !s.tare){s.message='Tare the empty tray first.';return;}
      if(s.place===0)s.record.start=r.level;
      if(s.place===1)s.record.mass=Number(r.balance.toFixed(1));
      if(s.place===2)s.record.end=r.level;
    }]],
  paint(ctx,s){
    const r=densityReading(s),v=s.record;
    apparatusPlate(ctx,'Displacement bench','Read the cylinder square to the water surface.');
    roundBox(ctx,42,278,226,65,9,'#647b7b');roundBox(ctx,61,269,187,13,4,'#c6d1cd');
    const specimen=(x,bottom)=>{
      const scale=Math.cbrt(r.volume/20);
      ctx.save();ctx.translate(x,bottom);ctx.scale(scale,scale);
      poly(ctx,[[-18,0],[-30,-21],[0,-42],[29,-27],[23,-2]],'#a7957f','#d6b999');ctx.restore();
    };
    if(s.place!==2)specimen(130,s.place===1?269:388);
    labText(ctx,r.balance.toFixed(1)+' g',154,316,23,pale,'center');
    labText(ctx,'Eye-level cylinder  ·  mL',359,38,19);
    const y=n=>337-n*3.45;
    roundBox(ctx,372,81,102,259,8,null,blue,3);roundBox(ctx,376,y(r.level),94,337-y(r.level),3,'#4e96ab');
    ctx.beginPath();ctx.moveTo(376,y(r.level)-4);ctx.quadraticCurveTo(423,y(r.level)+4,470,y(r.level)-4);ctx.strokeStyle=pale;ctx.lineWidth=2;ctx.stroke();
    if(s.place===2)specimen(423,336);
    for(let n=0;n<=70;n++){const major=n%10===0;line(ctx,450+(major?0:11),y(n),471,y(n),pale);if(major)labText(ctx,n,483,y(n),13);}
    labText(ctx,'Reference solids',530,107,16,gold);
    densitySamples.forEach(([name,rho],i)=>{labText(ctx,name,530,148+i*54,15);labText(ctx,rho.toFixed(2)+' g/cm³',530,169+i*54,14,teal);});
    const delta=v.end-v.start;
    return [['Balance',r.balance.toFixed(1)+' g'],['Recorded levels',(v.start??'—')+' → '+(v.end??'—')+' mL'],['Recorded mass',v.mass==null?'—':v.mass.toFixed(1)+' g'],['Measured density',delta>0 && v.mass!=null?(v.mass/delta).toFixed(2)+' g/cm³':'Collect three readings']];
  }
});

function massBudget(closed,progress){
  const produced=.8*progress/100,escaped=closed?0:produced;
  return {produced,escaped,retained:produced-escaped,balance:150-escaped};
}
function carbonMolecule(ctx,kind,x,y){
  const atom=(dx,dy,symbol,colour)=>{circle(ctx,x+dx,y+dy,symbol==='H'?8:12,colour);labText(ctx,symbol,x+dx,y+dy,12,'#162c38','center');};
  if(kind==='water'){atom(0,0,'O',coral);atom(-12,10,'H',pale);atom(12,10,'H',pale);}
  else if(kind==='gas'){atom(-20,0,'O',coral);atom(0,0,'C',gold);atom(20,0,'O',coral);}
  else {atom(0,0,'C',gold);atom(0,-18,'O',coral);atom(-19,8,'O',coral);atom(19,8,'O',coral);atom(-29,19,'H',pale);atom(29,19,'H',pale);}
}
registerStemLab({
  describe(s) {
    return 'One reaction event. H₂CO₃ becomes H₂O and CO₂. The vessel and collector are on the balance. '+
      (s.progress===0?'No gas formed yet.':s.closed?'Gas remains inside the collector.':'Gas leaves through the open valve.');
  },
  id:'where-did-mass-go',name:'Where did the mass go?',subject:SCIENCE,topic:'Conservation of mass',book:'chemistry',
  summary:'Follow gas released by a fizzy solution and decide which atoms are still on the balance.',
  description:'The model follows carbonic acid converting to water and carbon dioxide. The collector is part of the weighed apparatus in both trials. A valve controls whether the product gas stays inside.',
  model:'The complete apparatus and solution start at 150.0 g. The reaction produces 0.8 g of CO₂ at completion. Molecular symbols represent one reaction event. Evaporation and air buoyancy are omitted.',
  question:'How can a balance reading fall while every atom is accounted for?',
  investigation:['Choose Closed. Record the initial mass and count carbon, hydrogen and oxygen atoms. Predict the final mass. Set progress to 100%, count again and capture A.',
    'Select Open and repeat to 100%. Capture B. Subtract the final reading from 150.0 g and compare with escaped gas.',
    'Draw the weighing boundary around vessel and collector. Which product crosses it, and how many atoms of each element does it carry per molecule?'],
  controls:[choiceControl('closed','Collector valve',['Open','Closed'],1),rangeControl('progress','Reaction progress',0,100,0,1,'%')],
  changed(s,key){if(key==='closed')s.progress=0;},
  paint(ctx,s){
    const b=massBudget(s.closed,s.progress);
    apparatusPlate(ctx,'Reaction balance','The outlined system includes the vessel and gas collector.');
    roundBox(ctx,38,140,246,145,12,null,teal,3);roundBox(ctx,69,195,78,78,8,'#5294a3',pale,2);
    roundBox(ctx,185,195,68,78,9,null,pale,2);line(ctx,109,196,220,196,pale,4);
    roundBox(ctx,48,287,225,48,7,'#5f757c');labText(ctx,b.balance.toFixed(1)+' g',160,310,22,pale,'center');
    labText(ctx,s.closed?'Valve closed':'Valve open',220,176,13,gold,'center');
    if(b.produced>0){
      if(!s.closed)arrow(ctx,246,213,293,192,coral,2);
      carbonMolecule(ctx,'gas',s.closed?219:296,s.closed?234:177);
    }
    labText(ctx,'Representative reaction event',356,45,20);labText(ctx,'H₂CO₃   →   H₂O + CO₂',356,79,19,gold);
    carbonMolecule(ctx,'acid',405,145);arrow(ctx,447,146,480,146,pale);carbonMolecule(ctx,'water',517,145);carbonMolecule(ctx,'gas',612,145);
    labText(ctx,'Before',403,201,14,pale,'center');labText(ctx,'Products',564,201,14,pale,'center');
    stemBar(ctx,360,274,305,15,b.retained/.8,teal,'Gas retained   '+b.retained.toFixed(2)+' g');
    stemBar(ctx,360,345,305,15,b.escaped/.8,coral,'Gas escaped   '+b.escaped.toFixed(2)+' g');
    return [['Balance',b.balance.toFixed(1)+' g'],['Gas formed',b.produced.toFixed(2)+' g'],['Gas outside',b.escaped.toFixed(2)+' g'],['Balance + escaped gas',(b.balance+b.escaped).toFixed(1)+' g']];
  }
});
