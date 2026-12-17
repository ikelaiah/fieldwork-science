function erosionTrial(s){
  const rain=s.rain*s.minutes/60; // one square metre, litres
  const runoff=rain*(s.cover?.26:.58)*(1+s.slope/60);
  const sediment=runoff*(s.cover?.32:1.6)*s.slope/10;
  return {rain,runoff,sediment,filter:2.5+sediment};
}

registerStemLab({
  id:'erosion-trays',name:'How much soil leaves a slope?',subject:SCIENCE,topic:'Erosion · Suggested Year 4',book:'biology',
  summary:'Give bare and mulched soil the same storm. Collect runoff and weigh the sediment left on a filter.',
  question:'Which cover protects the most soil during the same storm?',
  description:'Water carries particles downslope. Compare runoff in litres and recovered dry sediment in grams in separate trials.',
  model:'Two resettable 1 m² plots of identical soil. Runoff fractions and sediment loads are illustrative. All exported sediment is trapped and dried.',
  investigation:['Start with Bare soil. Leave the slope at 10° and rainfall at 20 mm/h. Read the mass of the empty filter.',
    'Set Minutes of rain to 30. Choose Dried filter and sediment. This is the filter with the dry soil caught in it. Capture A.',
    'Change only Ground cover to Mulch. Capture B. Which filter is heavier? Which cover kept more soil on the slope?',
    'Extension. Subtract the empty filter mass from each reading. Why would measuring the water alone tell a different story?'],
  controls:[choiceControl('cover','Ground cover',['Bare soil','Mulch']),rangeControl('slope','Plot slope',5,20,10,1,'°'),rangeControl('rain','Rainfall',10,40,20,5,'mm/h'),rangeControl('minutes','Minutes of rain',0,30,0,1,'min'),choiceControl('weigh','Balance sample',['Empty filter','Dried filter and sediment'])],
  playback:{key:'minutes',label:'Run storm',duration:4500,restart:true},
  paint(ctx,s){
    const v=erosionTrial(s),mass=s.weigh?v.filter:2.5;
    apparatusPlate(ctx,'Erosion tray','Compare a reset plot under the same storm.');
    const top=204-4*s.slope;
    poly(ctx,[[24,top],[254,208],[254,250],[24,250]],'#976349');
    line(ctx,24,top,254,208,s.cover?'#d4bd7e':'#c58d61',7);
    if(s.minutes)for(let i=0;i<16;i++)line(ctx,32+i*14,top-30+i%3*8,27+i*14,top-17+i%3*8,blue);
    roundBox(ctx,223,263,76,76,5,'#56717a');const h=Math.min(65,v.runoff*3);
    if(h>0){ctx.fillStyle='#ad9773';ctx.fillRect(226,336-h,70,h);}
    labText(ctx,'Collection jar',211,363,15);
    labText(ctx,'Storm measurements',358,52,20);
    stemBar(ctx,359,115,316,18,v.rain/20,blue,'Rain supplied   '+fmt(v.rain)+' L');
    stemBar(ctx,359,189,316,18,v.runoff/20,teal,'Runoff collected   '+fmt(v.runoff)+' L');
    roundBox(ctx,358,247,315,95,9,'#324d53');labText(ctx,s.weigh?'Dry filter + sediment':'Empty filter',376,269,16);
    labText(ctx,mass.toFixed(2)+' g',376,310,28,gold);
    return [['Cover',s.cover?'Mulch':'Bare soil'],['Runoff',fmt(v.runoff)+' L'],['On balance',s.weigh?'Dry filter + sediment':'Empty filter'],['Balance',mass.toFixed(2)+' g']];
  }
});
