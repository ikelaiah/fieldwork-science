const starchTemperatures=[15,25,37,65];
function starchReading(s,t=s.time){
  const rate=s.enzyme?[.45,1,1.4,.12][s.temp]:0;
  const early=10-rate*Math.min(t,2);
  return t<=2?early:early*Math.exp(-rate*(t-2)/early);
}
registerStemLab({
  id:'starch-digestion',name:'How quickly does starch disappear?',subject:SCIENCE,topic:'Digestion and rates · Suggested Year 11 Biology',book:'biology',
  summary:'Compare timed starch readings with a control, then estimate how temperature affects the initial rate.',
  question:'How much starch disappears per minute near the start of each run?',
  description:'Amylase helps break down starch. Sample the calibrated starch signal at two times, find the decrease and divide by the elapsed time.',
  model:'Simulated starch readings in relative units. Each run starts at 10 units. Rates are illustrative for this enzyme at fixed pH. At 65 °C the model represents reduced activity.',
  investigation:['Choose No enzyme and 25 °C. Use Record sample at 0 and 2 minutes. This is the control.',
    'Choose Amylase and keep 25 °C. Record samples at the same two times. For each run, subtract the 2 min reading from the starting value and divide by 2 min.',
    'Predict the rate at 37 °C with amylase. Repeat your early measurements. Then compare the 0–2 and 10–12 min rates at 37 °C. Why might the rate change?'],
  controls:[choiceControl('enzyme','Sample',['No enzyme','Amylase'],1),choiceControl('temp','Temperature',starchTemperatures.map(t=>t+' °C'),1),rangeControl('time','Sample time',0,12,0,1,'min')],
  initial:()=>({samples:[]}),
  changed(s,key){if(key!=='time')s.time=0;},
  actions:[['Record sample',s=>{
    if(!s.samples.some(p=>p.temp===s.temp && p.enzyme===s.enzyme && p.time===s.time))
      s.samples.push({temp:s.temp,enzyme:s.enzyme,time:s.time,value:starchReading(s)});
  }]],
  dataTable:{title:'Sample notebook',columns:['Enzyme','°C','min','Starch units'],rows:s=>s.samples.map(p=>[p.enzyme?'Present':'Absent',starchTemperatures[p.temp],p.time,p.value.toFixed(2)])},
  paint(ctx,s){
    plate(ctx,'Starch time course','Record samples to plot them. Select a different condition to inspect its series.');
    const g=axes(ctx,0,12,0,10,'Elapsed time (min)','Starch (relative units)');
    const samples=s.samples.filter(p=>p.enzyme===s.enzyme && p.temp===s.temp).sort((a,b)=>a.time-b.time);
    samples.forEach((p,i)=>{if(i)line(ctx,g.x(samples[i-1].time),g.y(samples[i-1].value),g.x(p.time),g.y(p.value),teal,2);circle(ctx,g.x(p.time),g.y(p.value),5,teal);});
    circle(ctx,g.x(s.time),g.y(starchReading(s)),8,null,gold,2);
    return [['Time',s.time+' min'],['Starch',starchReading(s).toFixed(2)+' units'],['Temperature',starchTemperatures[s.temp]+' °C'],['Samples in notebook',String(s.samples.length)]];
  }
});
