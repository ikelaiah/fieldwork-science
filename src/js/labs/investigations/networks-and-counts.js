const stationPoints=[[116,188],[314,109],[333,313],[575,213]];
const stationLinks=[[0,1,30],[1,2,20],[2,3,25],[0,2,45],[1,3,50]];
const stationName=i=>'ABCD'[i];
const linkName=([a,b,w])=>stationName(a)+'–'+stationName(b)+' · '+w+' m';
function cableSurvey(selected){
  const reachable=new Set([0]);
  for(let pass=0;pass<stationPoints.length;pass++){
    for(const [i,[a,b]] of stationLinks.entries())if(selected[i]&&(reachable.has(a)||reachable.has(b))){
      reachable.add(a);reachable.add(b);
    }
  }
  const length=stationLinks.reduce((sum,link,i)=>sum+(selected[i]?link[2]:0),0);
  return {count:reachable.size,length};
}
registerStemLab({
  describe(s) {
    return 'Installed routes. '+(stationLinks.filter((_,i)=>s.laid[i]).map(linkName).join(', ')||'None')+'.';
  },
  id:'connect-field-stations',name:'Connect the field stations',subject:MATHEMATICS,topic:'Networks',book:'algebra',
  summary:'Lay cable between four field stations and find the shortest connected network.',
  question:'What is the smallest total cable length that connects every station?',
  description:'The labelled distances are surveyed cable routes. A working network needs a path from the base at A to every other station.',
  model:'Routes have fixed lengths. The map is schematic. Flat installation costs and identical cable are assumed.',
  investigation:['Lay A–B, B–C, C–D and A–C. Capture A and trace two paths from A to C.',
    'Try removing each link in turn, restoring it before the next test. Check Reachable from A each time. Which removal saves the most cable while keeping all four stations connected? Capture B.',
    'Record your shortest total in metres. Why are at least three links needed? Check whether the three shortest available cables connect all four stations. How does that test your answer?'],
  controls:[choiceControl('edge','Cable route',stationLinks.map(linkName))],initial:()=>({laid:stationLinks.map(()=>false)}),
  actions:[['Lay or remove selected cable',s=>{s.laid[s.edge]=!s.laid[s.edge];}]],
  paint(ctx,s){
    const survey=cableSurvey(s.laid);
    plate(ctx,'Field station cable map','Solid teal = installed     Dashed = available     Amber ring = selected route');
    stationLinks.forEach(([a,b,w],i)=>{
      const [ax,ay]=stationPoints[a],[bx,by]=stationPoints[b];
      ctx.save();if(!s.laid[i])ctx.setLineDash([8,6]);
      line(ctx,ax,ay,bx,by,s.laid[i]?teal:'#8da2ad',s.laid[i]?5:2);ctx.restore();
      const x=(ax+bx)/2,y=(ay+by)/2;
      roundBox(ctx,x-29,y-13,58,26,8,'#233743',i===s.edge?gold:null,2);labText(ctx,w+' m',x,y,14,pale,'center');
    });
    stationPoints.forEach(([x,y],i)=>{circle(ctx,x,y,22,'#365761',teal,2);labText(ctx,stationName(i),x,y,20,pale,'center');});
    return [['Reachable from A',survey.count+' / 4'],['Installed length',survey.length+' m'],['Selected cable',s.laid[s.edge]?'Installed':'Available']];
  }
});

function decaySeries(s){
  // A repeatable Poisson sample per equal counting interval. Changing the cursor never resamples.
  let seed=(s.trial+1)*739;
  function uniform(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (seed+.5)/4294967296;}
  return Array.from({length:25},(_,t)=>{
    const mean=s.background+(s.source?0:160*2**(-t/s.half));
    if(!s.noise)return mean;
    const threshold=Math.exp(-mean);
    let count=0,product=uniform();
    while(product>threshold){count++;product*=uniform();}
    return count;
  });
}
registerStemLab({
  id:'half-life-from-counts',name:'Half-life from counts',subject:SCIENCE,topic:'Decay and statistics',book:'physics',
  summary:'Sample a model counter, measure background and estimate half-life from a noisy series.',
  question:'How does background affect a half-life estimate from counts?',
  description:'Each point is the number of events in an equal counting window. Subtract the expected background before comparing the signal at two times.',
  model:'The expected source count halves every model half-life. The noisy mode samples an independent Poisson count at each time. Detector efficiency is constant.',
  investigation:['Use Source On, Noiseless reference, a 6 min half-life and background of 8 counts. Record Total count and Background subtracted at 0, 6 and 12 min.',
    'For each column, find the first whole minute at or below half its own starting value. Why do the estimates differ? Repeat with background set to 0.',
    'Restore 8 counts and switch on counting noise. With the source off, repeat the series to estimate the background. With the source on, repeat the half-life estimate. Why are late readings less reliable?'],
  controls:[choiceControl('source','Source',['On','Off']),choiceControl('noise','Count mode',['Noiseless reference','Counting noise']),rangeControl('half','Model half-life',3,12,6,1,'min'),rangeControl('background','Mean background per window',0,24,8,1,'counts'),rangeControl('time','Inspect time',0,24,0,1,'min')],
  initial:()=>({trial:0}),actions:[['Repeat count series',s=>{s.trial++;}]],
  paint(ctx,s){
    const points=decaySeries(s),raw=points[s.time],max=Math.max(200,...points);
    plate(ctx,'Half-life from counts','Total counts · teal     Mean background · amber');
    const g=axes(ctx,0,24,0,max,'Time (min)','Counts per window');
    line(ctx,g.x(0),g.y(s.background),g.x(24),g.y(s.background),gold,2);
    points.forEach((v,t)=>{if(t)line(ctx,g.x(t-1),g.y(points[t-1]),g.x(t),g.y(v),teal,2);circle(ctx,g.x(t),g.y(v),3,teal);});
    circle(ctx,g.x(s.time),g.y(raw),7,null,coral,3);
    return [['Time',s.time+' min'],['Total count',fmt(raw,1)],['Background subtracted',fmt(raw-s.background,1)],['Series',String(s.trial+1)]];
  }
});
