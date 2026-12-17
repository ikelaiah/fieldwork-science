function catchmentBudget(s,t=s.minutes){
  // One millimetre falling on the one-square-metre plot supplies one litre.
  const input=s.rain*t/60, infiltrated=Math.min(input,[2,14,28][s.cover]*t/60);
  const stored=Math.min(input-infiltrated,[.5,2,4][s.cover]);
  return {input,infiltrated,stored,runoff:input-infiltrated-stored};
}
registerStemLab({
  id:'catchment-after-rain',name:'Catchment after rain',subject:SCIENCE,topic:'Water cycle',book:'biology',
  summary:'Rain on a square metre of paving, lawn or woodland. Account for each litre at the outlet or in the plot.',
  question:'For the same storm, which surface delays runoff longest?',
  description:'Water infiltrates at a surface-dependent maximum rate. Water left above ground fills shallow depressions before it runs off.',
  model:'This one-square-metre plot starts dry. Rainfall intensity and infiltration capacity stay constant. Evaporation and inflow from neighbouring plots are omitted.',
  investigation:['Use 40 mm/h throughout. Choose Paving. Move elapsed time from 0 towards 30 min. Record the first whole minute when Runoff is above zero.',
    'Repeat for Lawn and Woodland, starting each at 0 min. Which surface delayed runoff longest? Was water soaking in or collecting on the surface before runoff began?',
    'Compare paving and woodland at 30 min. For each, add water soaked in, stored on the surface and lost as runoff. How does the sum compare with rainfall?'],
  controls:[choiceControl('cover','Plot surface',['Paving','Lawn','Woodland']),rangeControl('rain','Rainfall intensity',5,60,30,1,'mm/h'),rangeControl('minutes','Minutes of rain',0,60,30,1,'min')],
  paint(ctx,s){
    const b=catchmentBudget(s);
    plate(ctx,'Catchment water budget','Incoming rain · blue     Runoff · amber     Infiltration · green');
    const plot=axes(ctx,0,60,0,s.rain,'Time (min)','Cumulative volume (L)');
    for(const [key,colour] of [['input',blue],['infiltrated',teal],['runoff',gold]]){
      graphCurve(ctx,plot,t=>catchmentBudget(s,t)[key],colour);circle(ctx,plot.x(s.minutes),plot.y(b[key]),5,colour);
    }
    return Object.entries({Rainfall:b.input,Infiltrated:b.infiltrated,'Surface storage':b.stored,Runoff:b.runoff}).map(([key,v])=>[key,fmt(v,2)+' L']);
  }
});

function potometerTrial(s){
  const rate=.8*(1-s.humidity/100), volume=rate*s.time;
  return {rate,volume,distance:volume/2}; // 1 µL = 1 mm³, capillary area 2 mm²
}
registerStemLab({
  id:'leaf-water-loss',name:'Leaf water loss',subject:SCIENCE,topic:'Transpiration',book:'biology',
  summary:'Follow a bubble through a graduated capillary as a model shoot takes up water.',
  question:'How does humid air change the movement of a potometer bubble?',
  description:'A leafy shoot draws water through a sealed tube. Multiply bubble displacement by tube cross-sectional area to estimate uptake.',
  model:'The capillary area is 2 mm². Temperature, leaf area and airflow are fixed. Water uptake estimates transpiration because some water can remain in the plant.',
  investigation:['Set humidity to 25% and elapsed time to 20 min. Read bubble displacement from zero and capture A.',
    'Repeat at 75% humidity for 20 min. Capture B. Compare the bubble movements. Divide each uptake volume in µL by 20 min to check the rates.',
    'Explain why the air bubble measures water entering the shoot and why this can differ from water lost by the leaves.'],
  controls:[rangeControl('humidity','Relative humidity',0,100,25,5,'%'),rangeControl('time','Elapsed time',0,30,20,1,'min')],
  paint(ctx,s){
    const p=potometerTrial(s),x=d=>665-25*d;
    apparatusPlate(ctx,'Leaf water loss','Each millimetre of bubble travel represents 2 µL of uptake.');
    line(ctx,215,281,215,133,teal,9);
    for(let i=0;i<5;i++){const side=i%2?1:-1;oval(ctx,215+side*17,140+22*i,27,11,side*-.52,'#71a989');}
    roundBox(ctx,122,267,165,55,18,'#628fa0',pale,2);
    line(ctx,264,268,264,223,pale,12);line(ctx,264,223,358,223,pale,12);
    line(ctx,264,269,264,223,'#6fa5b6',8);line(ctx,264,223,358,223,'#6fa5b6',8);
    labText(ctx,'Sealed shoot',196,356,16,pale,'center');
    labText(ctx,'Capillary scale (mm)',360,143,18);
    roundBox(ctx,355,208,327,30,14,'#6fa5b6',pale,2);
    oval(ctx,x(p.distance),223,9,11,0,'#e9f4ee','#3c6978');
    for(let i=0;i<=12;i++){
      line(ctx,x(i),242,x(i),i%2?251:260,pale);if(i%2===0)labText(ctx,i,x(i),278,14,pale,'center');
    }
    return [['Displacement',fmt(p.distance)+' mm'],['Water uptake',fmt(p.volume)+' µL'],['Uptake rate',fmt(p.rate)+' µL/min']];
  }
});

function mixingTrial(s){
  // Integer heat capacities in hundredths of J/K keep exact 5 J ties intact.
  // Compute Q from the initial temperature difference, avoiding cancellation
  // when the final temperature is close to one sample's starting temperature.
  const cold=418*s.coldMass,hot=418*s.hotMass,cup=s.vessel?10500:0;
  const total=cold+hot+cup,delta=s.hot-s.cold;
  const final=((cold+cup)*s.cold+hot*s.hot)/total;
  const heat=capacity=>capacity*hot*delta/(100*total);
  return {final,lost:heat(cold+cup),gained:heat(cold),cup:heat(cup)};
}
function mixingHeatText(joules){
  return (Math.round(joules/10)/100).toFixed(2)+' kJ';
}
function mixingTemperatureText(celsius, fixed=false){
  const rounded=Math.round(celsius*10)/10;
  return (fixed?rounded.toFixed(1):rounded)+' °C';
}
registerStemLab({
  id:'mix-hot-and-cold-water',name:'Mix hot and cold water',subject:SCIENCE,topic:'Thermal equilibrium',book:'physics',
  summary:'Predict the temperature after mixing two water samples, then account for the energy exchanged.',
  question:'When does the final temperature lie halfway between the starting temperatures?',
  description:'Both samples have the same specific heat capacity. An optional cup begins at the cold-water temperature and absorbs some heat.',
  model:'No energy escapes to the room. Water has a constant specific heat capacity of 4.18 J/(g °C). The optional cup has heat capacity 105 J/°C.',
  investigation:['Choose 100 g at 20 °C and 100 g at 60 °C, with the ideal cup. Predict the result and mix. Capture A.',
    'Double only the cold mass. Mix and capture B. Is the final temperature still halfway between the starting temperatures? Which starting temperature is it closer to?',
    'Extension. Compare the energy lost by hot water with the energy gained by cold water. Repeat with the heat-absorbing cup. Where does the remaining energy go?'],
  controls:[rangeControl('coldMass','Cold-water mass',25,200,100,25,'g'),rangeControl('cold','Cold temperature',0,35,20,1,'°C'),rangeControl('hotMass','Hot-water mass',25,200,100,25,'g'),rangeControl('hot','Hot temperature',40,90,60,1,'°C'),choiceControl('vessel','Mixing cup',['Ideal insulated cup','Heat-absorbing cup'])],
  initial:()=>({mixed:false}),changed(s){s.mixed=false;},actions:[['Mix samples',s=>{s.mixed=true;}]],
  paint(ctx,s){
    const m=mixingTrial(s);
    apparatusPlate(ctx,'Mixing calorimeter',s.mixed?'Combined water in the mixing cup.':'Predict the final temperature before mixing.');
    if(s.mixed){
      const total=s.coldMass+s.hotMass;
      roundBox(ctx,69,142,194,146,8,null,pale,3);
      roundBox(ctx,72,284-total*.3,188,total*.3,3,teal);
      labText(ctx,fmt(total)+' g',166,320,18,pale,'center');
    }else for(const [i,mass] of [s.coldMass,s.hotMass].entries()){
      const x=44+145*i;
      roundBox(ctx,x,142,100,146,8,null,pale,3);
      roundBox(ctx,x+3,284-mass*.6,94,mass*.6,3,i?coral:blue);
      labText(ctx,fmt(mass)+' g',x+50,320,18,pale,'center');
    }
    labText(ctx,'Temperature (°C)',362,93,20);
    const values=[['Cold',s.cold,blue],['Hot',s.hot,coral]];
    if(s.mixed)values.push(['Mixture',m.final,teal]);
    values.forEach(([label,t,c],i)=>stemBar(ctx,365,159+75*i,292,16,t/100,c,label+'   '+mixingTemperatureText(t)));
    return [['Equilibrium',s.mixed?mixingTemperatureText(m.final):'Awaiting mix'],...Object.entries({'Hot water lost':m.lost,'Cold water gained':m.gained,'Cup gained':m.cup}).map(([k,v])=>[k,s.mixed?mixingHeatText(v):'—'])];
  }
});

function shadeLength(height,degrees){return height/Math.tan(degrees*Math.PI/180);}
registerStemLab({
  id:'school-shade-survey',name:'School shade survey',subject:SCIENCE,topic:'Sun and shadows',book:'physics',
  summary:'Survey a known post and a flagpole using their shadows on level ground.',
  question:'Can you find a flagpole’s height without climbing it?',
  description:'Parallel rays form similar triangles for both objects. Use the measured post height and the ratio of shadow lengths to estimate flagpole height.',
  model:'Both objects stand vertically on level ground. The Sun is treated as a distant point source, giving a sharp shadow tip.',
  investigation:['Set a 2 m post and a Sun elevation of 45°. Capture A and compare post height with shadow length.',
    'Lower the Sun to 30°. Capture B. Divide the flagpole shadow by the post shadow and multiply by the known post height. Explain why the two triangles have matching angles.',
    'Check your estimate and change the Sun angle again. Why should the estimated height stay the same?'],
  controls:[rangeControl('post','Reference post height',1,3,2,.25,'m'),rangeControl('sun','Solar elevation',20,75,45,1,'°')],
  initial:()=>({revealed:false}),actions:[['Check flagpole height',s=>{s.revealed=true;}]],
  paint(ctx,s){
    apparatusPlate(ctx,'School shade survey','Both triangles are drawn to the same scale.');
    const a=shadeLength(s.post,s.sun),b=shadeLength(4,s.sun),scale=26;
    for(const [x,y,h,length,label] of [[60,224,s.post,a,'Reference post'],[370,304,4,b,'Flagpole']]){
      poly(ctx,[[x,y],[x,y-h*scale],[x+length*scale,y]],'#89c2c52f','#9abcc0');
      line(ctx,x,y,x,y-h*scale,gold,5);line(ctx,x,y,x+length*scale,y,teal,4);
      labText(ctx,label,x,y-h*scale-23,16);labText(ctx,fmt(length)+' m shadow',x,y+27,16);
    }
    return [['Post shadow',fmt(a)+' m'],['Flagpole shadow',fmt(b)+' m'],['Flagpole height',s.revealed?'4 m':'Estimate from shadows']];
  }
});
