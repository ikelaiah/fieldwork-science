const conversions=[
  ['Speed','km/h','m/s',1000,3600,'1 km = 1000 m · 1 h = 3600 s'],
  ['Length','miles','km',1.609344,1,'1 mile = 1.609344 km'],
  ['Volume','L','mL',1000,1,'1 L = 1000 mL'],
  ['Mass','lb','kg',.45359237,1,'1 lb = 0.45359237 kg'],
  ['Density','g/cm³','kg/m³',1000,1,'1 kg = 1000 g · 1 m³ = 1,000,000 cm³']];
registerStemLab({
  id: 'unit-crossing',
  name: 'Unit crossing',
  subject: SCIENCE,
  topic: 'Measurement',
  sourceTopic: "Unit Conversions",
  summary: 'Convert a measured quantity and reverse the conversion to check the result.',
  description: 'Conversion factors express two units for the same quantity. Arrange them so the starting units cancel.',
  model: 'International miles and avoirdupois pounds are used. Displayed values are rounded after conversion.',
  question: 'Why does converting km/h to m/s make the number smaller?',
  book: 'physics',
  controls: [choiceControl('kind','Quantity',conversions.map(a=>a[0])),choiceControl('reverse','Direction',['Forward','Reverse']),rangeControl('v','Starting value',.5,120,36,.5)],
  paint: (ctx,s)=>{
    const [,a,b,m,n,ex]=conversions[s.kind],factor=s.reverse?n/m:m/n,unit=s.reverse?a:b,start=s.reverse?b:a;
    plate(ctx,'Conversion bench',ex);labText(ctx,fmt(s.v)+' '+start,57,165,30,teal);
    arrow(ctx,65,205,643,205,gold,2,11);
    labText(ctx,'Multiply by '+fmt(factor,6),65,246,19);labText(ctx,fmt(s.v*factor,5)+' '+unit,65,317,32,gold);
    return [['Input',fmt(s.v)+' '+start],['Converted',fmt(s.v*factor,5)+' '+unit],['Reverse check',fmt(s.v*factor/factor)+' '+start]];}
});

function fieldPanel(ctx,image,x=18,y=91,w=311,h=279) {
  roundBox(ctx,x,y,w,h,8,'#385358');
  fitImage(ctx,image,x,y,w,h);
}
function pondAt(s,h) {
  const sun=Math.cos(2*Math.PI*(h-15)/24),t=s.temp+2.3*sun;
  const saturation=14.62-.3898*t+.00697*t*t-.0000589*t**3;
  return {t,oxygen:Math.max(.3,saturation-.7-.32*s.load+(1.15+.19*s.load)*Math.cos(2*Math.PI*(h-16)/24))};
}
function pondStress(oxygen) {
  // Assign the classroom category using the value students can record.
  const reading=Number(oxygen.toFixed(1));
  return reading<3?'High':reading<5?'Elevated':'Low';
}
registerStemLab({
  describe(s) {
    return 'Hourly dissolved oxygen in mg/L. '+Array.from({length:24},(_,h)=>
      h+' h, '+pondAt(s,h).oxygen.toFixed(1)).join('. ');
  },
  id: 'pond-watch',
  name: 'Pond oxygen watch',
  subject: SCIENCE,
  topic: 'Aquatic ecology',
  sourceTopic: "Pond Ecosystem",
  summary: 'Take water samples at different hours and compare oxygen and temperature.',
  description: 'Warm water holds less dissolved oxygen. Daylight photosynthesis can raise oxygen levels, while respiration consumes oxygen throughout the day.',
  model: 'This illustrative daily cycle represents a mixed freshwater pond. Nutrient loading also increases oxygen demand. The stress indicator uses the probe reading rounded to 0.1 mg/L. Fish responses vary by species.',
  question: 'When would an oxygen-sensitive fish face the lowest oxygen level?',
  book: 'biology',
  controls: [rangeControl('hour','Time of day',0,23,6,1,'h'),rangeControl('temp','Mean temperature',10,29,20,1,'°C'),rangeControl('load','Nutrient load index',0,8,3)],
  paint: (ctx,s)=>{
    plate(ctx,'Pond monitoring station','Probe readings are modelled at the selected hour.');
    fieldPanel(ctx,stemPhotos.pond);
    const {t,oxygen}=pondAt(s,s.hour);
    stemBar(ctx,361,154,318,19,oxygen/14,teal,'Dissolved oxygen · '+fmt(oxygen,1)+' mg/L');
    const px=h=>364+h/23*309,py=v=>328-v*8;
    for(let h=1;h<=23;h++)line(ctx,px(h-1),py(pondAt(s,h-1).oxygen),px(h),py(pondAt(s,h).oxygen),gold,2);
    circle(ctx,px(s.hour),py(oxygen),5,teal);labText(ctx,'Midnight',360,354,13);labText(ctx,'23 h',676,354,13,pale,'right');
    return [['Temperature',fmt(t,1)+' °C'],['Dissolved oxygen',oxygen.toFixed(1)+' mg/L'],['Oxygen stress indicator',pondStress(oxygen)],['Probe record',s.record||'—'],['Survey catch',s.catchNote||'—']];},
  actions:[['Log water sample',s=>{s.record=s.hour+' h · '+fmt(pondAt(s,s.hour).oxygen,1)+' mg/L';}],
    ['Survey fish',s=>{
      const oxygen=pondAt(s,s.hour).oxygen;
      const catchCount=threshold=>Array.from({length:6},()=>Math.random()<Math.max(.03,Math.min(.95,(oxygen-threshold)/5))).filter(Boolean).length;
      s.catchNote=catchCount(1)+' tolerant · '+catchCount(4.3)+' sensitive';
      s.message='A standard survey samples two model fish groups. Presence depends on oxygen and sampling chance.';
    }]]
});

function discOverlap(r,R,d) {
  if(d>=r+R-1e-12)return 0;
  if(d<=Math.abs(R-r)+1e-12)return Math.PI*Math.min(r,R)**2;
  const angle=(x,a,b)=>Math.acos(Math.max(-1,Math.min(1,(x*x+a*a-b*b)/(2*x*a))));
  return r*r*angle(d,r,R)+R*R*angle(d,R,r)-.5*Math.sqrt((-d+r+R)*(d+r-R)*(d-r+R)*(d+r+R));
}
// Earth's umbra is about 4,600 km in radius at the Moon's mean distance; the Moon's radius is 1,737 km.
const umbraToMoon=2.65;
function eclipseReading(s){
  const r=s.mode?umbraToMoon:s.size,d=Math.hypot(s.offset,s.miss);
  const area=discOverlap(1,r,d);
  const state=d+1<=r+1e-12?'Total':area===0?'Clear':d+r<1-1e-12?'Annular':'Partial';
  return {r,d,area,state,coverage:(area/Math.PI*100).toFixed(2)+'%'};
}
registerStemLab({
  describe(s) {
    const {state}=eclipseReading(s);
    return (s.mode?'Lunar eclipse model. ':'Solar eclipse model. ')+
      (state==='Annular'?'A ring of sunlight surrounds the Moon.':state==='Total'?'The visible disc is fully covered.':state+'.');
  },
  id: 'shadow-alignment',
  name: 'Eclipse alignment',
  subject: SCIENCE,
  topic: 'Astronomy',
  sourceTopic: "Eclipse",
  summary: 'Sweep one disc past another and test the alignment needed for an eclipse.',
  description: 'A solar eclipse occurs when the Moon blocks part of the Sun as seen from Earth. A lunar eclipse occurs when the Moon passes through Earth’s shadow.',
  model: 'The observer view uses apparent disc sizes. Lunar measurements cover the umbra only, which is about 2.65 times the Moon’s radius at the Moon’s distance. Distances and timing are schematic.',
  question: 'Can a perfectly centred solar eclipse leave a ring of sunlight?',
  book: 'astronomy',
  controls: [choiceControl('mode','Alignment',['Solar eclipse','Lunar eclipse']),rangeControl('offset','Horizontal passage',-4,4,-.45,.05),rangeControl('miss','Vertical miss',-1.5,1.5,.12,.01),rangeControl('size','Relative Moon size',.85,1.12,1.02,.01)],
  paint: (ctx,s)=>{skyBackground(ctx,720,420);labText(ctx,s.mode?'Moon crossing Earth’s umbra':'Moon crossing the Sun',24,32,23);
    eclipseObserver(ctx,360,221,70,s);
    const {state,coverage}=eclipseReading(s);
    return [['Alignment',state],['Disc area covered',coverage],['Obscured object',s.mode?'Moon':'Sun']];},
  gesture:{bounds:[90,95,540,244],hint:'Drag the Moon across the scene to change its passage and vertical offset.',move:(s,x,y)=>{s.offset=Math.max(-4,Math.min(4,Math.round((x-360)/70*20)/20));s.miss=Math.max(-1.5,Math.min(1.5,Math.round((y-221)/70*100)/100));}}
});

function reserveSeason(s) {
  const grass=s.grass,deer=s.deer,wolves=s.wolves;
  s.previous={grass,deer,wolves,restore:s.restore,removal:s.removal};
  s.grass=Math.max(1,Math.min(100,grass+.44*grass*(1-grass/110)-.12*deer+(s.restore?3:0)));
  s.deer=Math.max(0,deer+deer*(.25*grass/65-.11-.026*wolves)-s.removal);
  s.wolves=Math.max(0,wolves+wolves*(.011*deer-.19));
  s.year++;
}
registerStemLab({
  id: 'reserve-network',
  name: 'Reserve food web',
  subject: SCIENCE,
  topic: 'Ecosystems',
  sourceTopic: "Ecosystems",
  summary: 'Manage a reserve and follow vegetation, grazers and predators over successive seasons.',
  description: 'Vegetation supports grazers, and grazers support predators. Each population responds to the others with a delay.',
  model: 'These are illustrative population indices in a closed three-level food web. Seasonal updates use the previous season’s values.',
  question: 'How long does a change in grazing pressure take to reach the predators?',
  book: 'biology',
  controls: [choiceControl('restore','Habitat restoration',['Off','Restore vegetation']),rangeControl('removal','Grazer relocation per season',0,6,0)],
  paint: (ctx,s)=>{
    plate(ctx,'Reserve field station','Advance a season to apply your management decisions.');
    fieldPanel(ctx,stemPhotos.reserve,20,94,323,277);
    const labels=['Vegetation','Grazers','Predators'];const colours=[teal,gold,coral],vals=[s.grass,s.deer,s.wolves];
    vals.forEach((v,i)=>stemBar(ctx,372,137+i*86,302,18,v/[110,70,12][i],colours[i],labels[i]+' · '+fmt(v,1)));
    return [['Season',String(s.year)],...labels.map((l,i)=>[l,fmt(vals[i],1)])];},
  initial:()=>({year:0,grass:70,deer:25,wolves:4}),
  actions:[['Advance one season',reserveSeason],['Advance five',s=>{for(let i=0;i<5;i++)reserveSeason(s);}]]
});

registerStemLab({
  id: 'orbit-release',
  name: 'Orbit release bench',
  subject: SCIENCE,
  topic: 'Orbital mechanics',
  sourceTopic: "Gravity Pitch",
  summary: 'Release a small satellite horizontally and trace how its path curves.',
  description: 'Gravity continually bends the path. At circular speed the surface curves away just as fast as the satellite falls towards it.',
  model: 'An ideal two-body orbit begins 120 km above a spherical planet. Air resistance and other bodies are excluded. Paths stop at the surface or edge of view.',
  question: 'What launch speed produces a circular orbit around each body?',
  book: 'astronomy',
  controls: [choiceControl('body','Central body',['Earth','Moon']),rangeControl('v','Horizontal speed',.2,12,7.8,.01,'km/s')],
  paint: (ctx,s)=>{
    const R=s.body?1737.4:6371,mu=s.body?4902.8:398600.44,r0=R+120,p=r0*r0*s.v*s.v/mu,e=p/r0-1;
    skyBackground(ctx,720,420);labText(ctx,'Horizontal orbital release',24,32,22);
    const x0=342,y0=228,scale=103/R;
    if(s.body)moonDisc(ctx,x0,y0,103,Math.PI);else earthDisc(ctx,x0,y0,103);
    ctx.beginPath();for(let i=0;i<=2000;i++){const a=i/2000*Math.PI*2,denom=1+e*Math.cos(a);if(denom<=0)break;
      const r=p/denom;if(r<R||r>R*6)break;const x=x0+scale*r*Math.sin(a),y=y0-scale*r*Math.cos(a);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}
    ctx.lineWidth=2.4;ctx.strokeStyle=gold;ctx.stroke();circle(ctx,x0,y0-r0*scale,5,teal);arrow(ctx,x0,y0-r0*scale,x0+30+3*s.v,y0-r0*scale,teal,2,7);
    const peri=p/(1+Math.abs(e));
    return [['Path',e>=1?'Escape trajectory':peri<R?'Surface intercept':Math.abs(e)<.015?'Near-circular orbit':'Bound orbit'],['Circular speed',fmt(Math.sqrt(mu/r0))+' km/s'],['Escape speed',fmt(Math.sqrt(2*mu/r0),4)+' km/s']];}
});

registerStemLab({
  id: 'quake-headstart',
  name: 'Earthquake warning clock',
  subject: SCIENCE,
  topic: 'Waves',
  sourceTopic: "Shake it Off: Understanding Wave Properties to Develop Earthquake Alert Systems",
  summary: 'Place a detector between an earthquake and a town and estimate warning time.',
  description: 'A detector identifies the faster P wave. A message can arrive before the more damaging shaking associated with the later S wave.',
  model: 'This one-dimensional model assumes constant wave speeds and a fixed processing delay. It is a classroom model for comparing delays.',
  question: 'How far from the quake can the detector sit before the warning is late?',
  book: 'physics',
  controls: [rangeControl('town','Town distance',20,250,100,5,'km'),rangeControl('station','Detector distance',0,100,20,5,'km'),rangeControl('lag','Processing delay',0,20,3,.5,'s'),rangeControl('time','Inspect elapsed time',0,75,12,.5,'s')],
  paint: (ctx,s)=>{
    s.station=Math.min(s.station,s.town);const tP=s.station/6,alert=tP+s.lag,tS=s.town/3.5;
    plate(ctx,'Warning timeline','P wave · 6.0 km/s     S wave · 3.5 km/s');
    const x=d=>61+d/250*603;line(ctx,61,231,665,231,pale,2);
    const points=[[0,'Quake',coral,155],[s.station,'Detector',teal,186],[s.town,'Town',gold,155]];
    for(const [d,l,c,y] of points){line(ctx,x(d),y+16,x(d),229,c);circle(ctx,x(d),231,5,c);labText(ctx,l,x(d),y,14,c,'center');}
    for(const [speed,col,y,l] of [[6,teal,278,'P'],[3.5,coral,314,'S']]){const end=x(Math.min(250,speed*s.time));line(ctx,61,y,end,y,col,4);labText(ctx,l,34,y,17,col);}
    return [['Detector P arrival',fmt(tP,1)+' s'],['Alert issued',fmt(alert,1)+' s'],['Town S arrival',fmt(tS,1)+' s'],['Warning margin',fmt(tS-alert,1)+' s']];}
});

registerStemLab({
  id: 'padding-drop',
  name: 'Helmet liner drop test',
  subject: SCIENCE,
  topic: 'Energy and force',
  sourceTopic: "Tackling Concussions: Testing Helmet Design Using Laws of Motion",
  summary: 'Compare how far a liner compresses and what that does to average stopping force.',
  description: 'The liner removes the moving headform’s kinetic energy by doing work through its compression distance. More stopping distance lowers average force.',
  model: 'A rigid headform stops under constant deceleration. Gravity during compression, rebound and peak loads are excluded. This model cannot predict injury or certify equipment.',
  question: 'If speed doubles, how much stopping distance would maintain the same average force?',
  book: 'physics',
  controls: [rangeControl('m','Headform mass',2,6,4,.5,'kg'),rangeControl('v','Impact speed',1,7,3,.25,'m/s'),rangeControl('d','Liner compression',5,45,24,1,'mm'),rangeControl('t','Stage of stop',0,100,50,1,'% time')],
  paint: (ctx,s)=>{
    const energy=.5*s.m*s.v*s.v,F=energy/(s.d/1000),t=s.t/100,d=s.d/45*96;
    plate(ctx,'Instrumented headform','Inspect the liner during the stopping interval.');
    const floor=335,depth=18+d-d*(2*t-t*t);
    roundBox(ctx,112,floor-11,280,18,4,'#a4b2b6');
    roundBox(ctx,155,floor-depth,195,depth-4,5,'#b3885b');
    for(let i=0;i<6;i++)line(ctx,160,floor-depth+depth*i/6,343,floor-depth+depth*i/6,'#ebc790',1);
    circle(ctx,251,floor-depth-52,52,'#c1d2d4','#719099',3);
    labText(ctx,'Average force',427,155,18);labText(ctx,fmt(F/1000,2)+' kN',427,205,35,gold);
    labText(ctx,'Speed now · '+fmt(s.v*(1-t))+' m/s',427,265,17);
    return [['Initial energy',fmt(energy)+' J'],['Average force',fmt(F,0)+' N'],['Stopping time',fmt(2*s.d/s.v,1)+' ms']];}
});

function habitatRates(s,h) {
  const light=Math.max(0,Math.sin((h-6)*Math.PI/12))*s.light;
  const production=.065*s.plants*light,demand=.017*s.plants+.031*s.animals;
  return {production,demand,respiration:Math.min(demand,s.oxygen+production)};
}
function habitatStep(s){const {production,respiration}=habitatRates(s,s.hour);
  s.oxygen=Math.max(0,s.oxygen+production-respiration);s.hour=(s.hour+1)%24;s.elapsed++;}
registerStemLab({
  describe(s) {
    const rates=habitatRates(s,s.hour);
    return 'Clock hour '+s.hour+'. Oxygen units per hour from photosynthesis, '+fmt(rates.production)+
      '. Used in respiration, '+fmt(rates.respiration)+'.';
  },
  id: 'habitat-gases',
  name: 'Habitat oxygen budget',
  subject: SCIENCE,
  topic: 'Photosynthesis and respiration',
  sourceTopic: "Photosynthesis and Respiration: Mission to Mars",
  summary: 'Balance light, plants and animals in a closed habitat through a day and night.',
  description: 'Plants generate oxygen by photosynthesis when illuminated. Both plants and animals use oxygen for respiration during day and night.',
  model: 'Oxygen use in each hour is limited to the store plus that hour’s production. The model omits carbon dioxide, nutrient limits, growth and the effects of oxygen shortage on survival.',
  question: 'Can a habitat gain oxygen at midday and lose oxygen overnight?',
  book: 'biology',
  controls: [rangeControl('plants','Plant units',0,20,10),rangeControl('animals','Animal units',0,12,4),rangeControl('light','Daylight intensity',0,2,1,.1)],
  paint: (ctx,s)=>{const rates=habitatRates(s,s.hour);plate(ctx,'Closed habitat · '+String(s.hour).padStart(2,'0')+' h','Oxygen store and hourly processes');
    if(s.plants)fieldPanel(ctx,stemPhotos.seedling);
    else labText(ctx,'No plants',166,218,20,pale,'center');
    const maximum=2.6; // 20 plant units at peak light, same scale for both rates
    stemBar(ctx,365,156,306,20,rates.production/maximum,teal,'Photosynthesis +'+fmt(rates.production));
    stemBar(ctx,365,241,306,20,rates.respiration/maximum,coral,'Respiration '+(rates.respiration?'−':'')+fmt(rates.respiration));
    labText(ctx,'Oxygen store',365,300);labText(ctx,fmt(s.oxygen)+' units',365,343,28,gold);
    return [['Elapsed',s.elapsed+' h'],['Oxygen',fmt(s.oxygen)+' units'],['Hourly net',fmt(rates.production-rates.respiration)+' units/h']];},
  initial:()=>({oxygen:8,hour:6,elapsed:0}),
  actions:[['Advance 1 hour',habitatStep],['Advance 12 hours',s=>{for(let i=0;i<12;i++)habitatStep(s);}]]
});
