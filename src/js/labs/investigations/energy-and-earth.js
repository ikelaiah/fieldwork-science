function leafRate(light){
  // Fixed shoot, temperature and chamber volume. Light response saturates.
  return .12*light/(50+light)-.02;
}
registerStemLab({
  describe(s) {
    return 'Oxygen probe readings in mg/L. '+[0,2,4,6,8,10].map(t=>
      t+' min, '+(6+leafRate(s.light)*t).toFixed(2)).join('. ')+
      '. Your fitted line starts at 6 and ends at '+(6+10*s.slope).toFixed(2)+' mg/L.';
  },
  id:'leaf-oxygen',name:'When does a leaf produce net oxygen?',subject:SCIENCE,topic:'Photosynthesis and respiration',book:'biology',
  summary:'Use an oxygen probe to compare an aquatic shoot in light and darkness. Find a light level where the trace is flat.',
  description:'Net oxygen change combines oxygen production in photosynthesis with consumption during respiration. Fit a line through probe readings over ten minutes.',
  model:'The sealed chamber starts at 6.00 mg/L and stays at 20 °C. Shoot size, water volume and respiration are fixed. Short traces are idealised straight lines.',
  question:'Can the shoot still respire while the oxygen reading is steady?',
  investigation:['At zero light, use the two oxygen concentrations to calculate the change over 10 min. Divide by 10 to find the change per minute. Adjust Fitted oxygen slope to match the probe readings. Capture A.',
    'Repeat at 100% lamp output and capture B. How does the sign of the slope change?',
    'Reduce the light until the starting and ending concentrations match. Check Gross production and Respiration. How can oxygen stay steady while the shoot still respires?'],
  controls:[rangeControl('light','Lamp output',0,100,100,2.5,'%'),rangeControl('slope','Fitted oxygen slope',-.03,.08,.02,.002,'mg/L/min')],
  dataTable:{title:'Oxygen probe readings',columns:['Time (min)','Dissolved oxygen (mg/L)'],
    rows:s=>[0,2,4,6,8,10].map(t=>[t,(6+leafRate(s.light)*t).toFixed(2)])},
  paint(ctx,s){
    const rate=leafRate(s.light),read=t=>6+rate*t,x=t=>314+34*t,y=c=>295-(c-5.7)*153;
    plate(ctx,'Oxygen in a sealed chamber','Aquatic shoot at 20 °C');
    roundBox(ctx,44,143,187,183,13,'#39777e',blue,3);
    line(ctx,63,141,214,141,pale,6);line(ctx,93,103,93,224,gold,5);
    line(ctx,163,310,163,179,teal,5);
    for(let i=0;i<6;i++){const side=i%2?1:-1;oval(ctx,163+12*side,193+18*i,23,8,-side*.52,'#87b785');}
    labText(ctx,'Oxygen probe',37,94,14,gold);
    labText(ctx,'Dissolved oxygen (mg/L)',296,74,17);
    for(const n of [5.8,6,6.2,6.4,6.6,6.8]){
      line(ctx,x(0),y(n),x(10),y(n),'#57737a');labText(ctx,n.toFixed(1),304,y(n),13,pale,'right');
    }
    line(ctx,x(0),y(6),x(10),y(read(10)),teal,3);
    for(let t=0;t<=10;t+=2){circle(ctx,x(t),y(read(t)),4,teal);labText(ctx,t,x(t),318,13,pale,'center');}
    ctx.save();ctx.setLineDash([6,5]);line(ctx,x(0),y(6),x(10),y(6+10*s.slope),gold,2);ctx.restore();
    labText(ctx,'Elapsed time (min)',477,345,15,pale,'center');
    labText(ctx,'Probe readings',37,363,15,teal);
    for(const [i,t] of [0,2,4,6,8,10].entries())labText(ctx,t+' min  '+read(t).toFixed(2),42+i*111,390,13);
    return [['Start → 10 min','6.00 → '+read(10).toFixed(2)+' mg/L'],['Your fitted slope',s.slope.toFixed(3)+' mg/L/min'],['Gross production',(rate+.02).toFixed(3)+' mg/L/min'],['Respiration','0.020 mg/L/min']];
  }
});

const seasonDates=['March equinox','June solstice','September equinox','December solstice'];
function solarDeclination(s){return [0,s.tilt,0,-s.tilt][s.date];}
function seasonReading(latitude,declination){
  const rad=Math.PI/180;
  return {altitude:90-Math.abs(latitude-declination),hours:24*Math.acos(-Math.tan(latitude*rad)*Math.tan(declination*rad))/Math.PI};
}
registerStemLab({
  id:'sydney-seasons',name:'Why is December summer in Sydney?',subject:SCIENCE,topic:'Earth and space',book:'astronomy',
  summary:'Compare noon sunlight and day length at opposite latitudes as Earth travels around the Sun.',
  description:'Earth’s spin axis keeps its orientation as Earth orbits. The hemisphere tilted towards the Sun receives higher noon sunlight and a longer day.',
  model:'The circular orbit has four seasonal checkpoints. Sydney is represented by 34° S, with a comparison site at 34° N. Times use the centre of the solar disc and omit atmospheric refraction.',
  question:'What changes at both sites if you remove the tilt but keep the orbit?',
  investigation:['Set June solstice and 23.4° tilt. Capture A. Compare hours of daylight and noon Sun angle above the horizon at Sydney and the site at 34° N.',
    'Move to the December solstice, capture B and explain the opposite changes in noon altitude and daylight.',
    'Set tilt to 0°. Compare June and December again. Which observation tests the idea that distance alone causes the seasons?'],
  controls:[choiceControl('date','Position in orbit',seasonDates,3),rangeControl('tilt','Axial tilt',0,30,23.4,.1,'°'),choiceControl('site','Local horizon',['Sydney · 34° S','Comparison · 34° N'])],
  paint(ctx,s){
    const dec=solarDeclination(s),south=seasonReading(-34,dec),north=seasonReading(34,dec),local=s.site?north:south;
    apparatusPlate(ctx,'Earth through the year','The north end of the axis keeps the same direction.');
    const points=[[153,132],[60,221],[153,308],[246,221]];
    oval(ctx,153,221,93,89,0,null,'#8ba4b1',2);circle(ctx,153,221,22,gold);
    points.forEach(([x,y],i)=>{circle(ctx,x,y,i===s.date?15:6,i===s.date?teal:blue);
      if(i===s.date){const a=s.tilt*Math.PI/180;line(ctx,x-25*Math.sin(a),y+25*Math.cos(a),x+25*Math.sin(a),y-25*Math.cos(a),pale,2);labText(ctx,'N',x+32*Math.sin(a),y-33*Math.cos(a),12,pale,'center');}
    });
    labText(ctx,seasonDates[s.date],154,369,16,pale,'center');
    labText(ctx,'Noon above the horizon',354,51,20);labText(ctx,s.site?'34° N':'Sydney · 34° S',354,83,16,teal);
    const angle=local.altitude*Math.PI/180,cx=519,cy=233;
    ctx.beginPath();ctx.arc(cx,cy,108,Math.PI,2*Math.PI);ctx.strokeStyle='#66838b';ctx.stroke();
    line(ctx,378,cy,657,cy,pale,2);
    const sign=s.site?-1:1,sx=cx+sign*104*Math.cos(angle),sy=cy-104*Math.sin(angle);
    line(ctx,cx,cy,sx,sy,gold,2);circle(ctx,sx,sy,8,gold);
    labText(ctx,local.altitude.toFixed(1)+'°',cx,cy+22,18,pale,'center');
    stemBar(ctx,360,315,301,13,south.hours/24,teal,'South daylight   '+south.hours.toFixed(1)+' h');
    stemBar(ctx,360,376,301,13,north.hours/24,gold,'North daylight   '+north.hours.toFixed(1)+' h');
    return [['Sydney noon',south.altitude.toFixed(1)+'°'],['North noon',north.altitude.toFixed(1)+'°'],['Sydney daylight',south.hours.toFixed(1)+' h'],['North daylight',north.hours.toFixed(1)+' h']];
  }
});

const wallMaterials=[['Fibre insulation',.04],['Timber',.12],['Brick',.60]];
function wallPower(conductivity,thicknessCm,deltaT){return conductivity*deltaT/(thicknessCm/100);}
registerStemLab({
  id:'classroom-wall',name:'Which wall keeps heat in?',subject:SCIENCE,topic:'Thermal conduction',book:'physics',
  summary:'Compare heater power and energy use for a square metre of classroom wall.',
  description:'At steady state, heat conducted through the wall must be replaced by the heater. Thicker layers have a greater thermal resistance.',
  model:'The model wall is 1 m² with uniform, constant conductivity. Boundary temperatures are held fixed. Surface resistance, drafts, windows and heating the wall itself are omitted.',
  question:'How much energy could a thicker wall save during a school day?',
  investigation:['Model a six-hour school day. Choose fibre insulation, 2 cm thickness, 20 °C inside and 10 °C outside. Set Heating time to 6 h. Capture A.',
    'Predict what will happen if the wall is thicker. Change only the thickness to 4 cm. Capture B. Subtract the two energy readings to find the saving in Wh over six hours.',
    'Keep the 4 cm wall and change only the time to 1 h. Which reading changes, power in W or energy in Wh? Explain the difference.'],
  controls:[choiceControl('material','Wall material',wallMaterials.map(row=>row[0])),rangeControl('width','Wall thickness',1,12,2,1,'cm'),rangeControl('inside','Inside surface',18,26,20,1,'°C'),rangeControl('outside','Outside surface',0,16,10,1,'°C'),rangeControl('hours','Heating time',1,8,1,1,'h')],
  paint(ctx,s){
    const [material,k]=wallMaterials[s.material],power=wallPower(k,s.width,s.inside-s.outside),left=260,right=left+18*s.width;
    plate(ctx,'Heat flow through a wall','Cross-section of a 1 m² panel at steady state');
    roundBox(ctx,56,116,635,172,8,'#365468');
    ctx.fillStyle='#82584c';ctx.fillRect(57,117,left-57,170);
    ctx.fillStyle=['#c5b891','#bd8962','#ae725d'][s.material];ctx.fillRect(left,117,right-left,170);
    for(let x=left+4;x<right;x+=8)line(ctx,x,122,x,281,'#6f57474f',2);
    labText(ctx,s.inside+' °C',97,160,25);labText(ctx,s.outside+' °C',605,160,25);
    const y=t=>273-(t/30)*141;
    line(ctx,left,y(s.inside),right,y(s.outside),gold,4);circle(ctx,left,y(s.inside),5,gold);circle(ctx,right,y(s.outside),5,gold);
    arrow(ctx,98,245,224,245,gold);labText(ctx,'Heat flow',114,266,14);
    line(ctx,left,310,right,310,pale,2);labText(ctx,s.width+' cm',(left+right)/2,336,16,pale,'center');
    labText(ctx,material+'   ·   '+k.toFixed(2)+' W/(m·K)',62,383,17);
    return [['Heater power',fmt(power)+' W'],['Energy supplied',fmt(power*s.hours)+' Wh'],['Time',s.hours+' h'],['Temperature drop',s.inside-s.outside+' K']];
  }
});
