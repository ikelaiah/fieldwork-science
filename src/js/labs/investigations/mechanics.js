function leverTrial(s) {
  const left=s.leftForce*s.leftArm/100, right=s.rightForce*s.rightArm/100;
  return {left,right,tilt:Math.sign(Math.round((left-right)*1000))};
}

registerStemLab({
  id:'balance-a-lever',name:'Balance a lever',subject:SCIENCE,topic:'Turning forces',book:'physics',
  summary:'Slide two loads along a beam until their turning effects balance.',
  question:'Can unequal weights balance at equal distances?',
  description:'Each hanging load turns the beam about its pivot. Compare force multiplied by perpendicular distance with the beam horizontal.',
  model:'The beam is uniform and pivoted at its centre. The display shows the initial turning direction and a small stop-limited tilt.',
  investigation:['Put 2 N at 30 cm on the left and 3 N at 30 cm on the right. Predict which side will fall and capture A.',
    'Keep the left side fixed. Move only the right load until the beam balances. Capture B. Which load is nearer the pivot?',
    'Double the left force and halve its distance. Predict and check the balance. Extension. Divide centimetres by 100, then multiply force by distance in metres to compare turning moments in N m.'],
  controls:[rangeControl('leftForce','Left load',1,6,2,1,'N'),rangeControl('leftArm','Left distance',5,40,30,5,'cm'),rangeControl('rightForce','Right load',1,6,3,1,'N'),rangeControl('rightArm','Right distance',5,40,20,5,'cm')],
  paint(ctx,s){
    const m=leverTrial(s), angle=-m.tilt*.09;
    apparatusPlate(ctx,'Balance a lever','Distances are measured from the central pivot.');
    poly(ctx,[[135,305],[168,215],[204,305]],'#879da0');
    ctx.save();ctx.translate(168,213);ctx.rotate(angle);
    roundBox(ctx,-151,-5,302,10,2,'#d6b078');
    for(let cm=-40;cm<=40;cm+=5)line(ctx,cm*3.5,-7,cm*3.5,cm%10?0:5,'#514941',2);
    for(const [x,f] of [[-s.leftArm*3.5,s.leftForce],[s.rightArm*3.5,s.rightForce]]){
      ctx.save();ctx.translate(x,5);ctx.rotate(-angle);
      line(ctx,0,0,0,24,pale);roundBox(ctx,-14,23,28,8+5*f,4,gold);
      ctx.restore();
    }
    ctx.restore();
    labText(ctx,'Moments about the pivot',359,96,20);
    stemBar(ctx,360,162,315,18,m.left/2.4,teal,'Left   '+fmt(m.left)+' N m');
    stemBar(ctx,360,241,315,18,m.right/2.4,gold,'Right   '+fmt(m.right)+' N m');
    const result=['Right side falls','Balanced','Left side falls'][m.tilt+1];
    labText(ctx,result,360,318,22);
    return [['Left moment',fmt(m.left)+' N m'],['Right moment',fmt(m.right)+' N m'],['Beam',result]];
  }
});

function springTrial(s,force=s.force){
  // A simple bilinear spring with elastic unloading and a permanent set.
  const set=Math.max(0,Math.max(force,s.peak)-4)*.02;
  return {set,extension:force/s.k+set};
}
registerStemLab({
  id:'springs-and-elastic-limits',name:'Springs and elastic limits',subject:SCIENCE,topic:'Elasticity',book:'physics',
  summary:'Load a spring, measure its extension and look for a permanent change after unloading.',
  question:'How can a force–extension graph reveal a stretched spring?',
  description:'Measure from the original unloaded length. On a straight elastic segment, the slope of force against extension in metres gives stiffness in N/m. Beyond the elastic limit, permanent stretching also contributes to the extension.',
  model:'The spring is elastic to 4 N. Beyond that point the model adds 2 cm of permanent extension for each extra newton of maximum load. It omits oscillations.',
  investigation:['On a fresh 50 N/m spring, capture the extension at 2 N. Predict the extension at 4 N and capture B there.',
    'Convert the extensions from cm to m. Divide the change in force by the change in extension and compare with the stiffness in N/m.',
    'Increase the load to 6 N, then unload to 0 N. Does the graph return to zero extension? Compare the remaining stretch with a fresh spring after Reset.'],
  controls:[rangeControl('force','Applied load',0,8,2,.5,'N'),rangeControl('k','Fresh spring stiffness',40,100,50,5,'N/m')],
  initial:()=>({peak:2}),changed(s,key){s.peak=key==='k'?s.force:Math.max(s.force,s.peak);},
  paint(ctx,s){
    const {extension,set}=springTrial(s),end=170+extension*460;
    apparatusPlate(ctx,'Load and extension','Reference length is the length of the original unloaded spring.');
    line(ctx,70,87,245,87,pale,7);
    for(let i=0;i<26;i++)line(ctx,155+(i===0?0:i%2?14:-14),91+(end-91)*i/26,155+(i===25?0:i%2?-14:14),91+(end-91)*(i+1)/26,blue,3);
    if(s.force>0)roundBox(ctx,137,end,36,15+s.force*2,4,gold);
    labText(ctx,'Force (N)',365,94,16);
    const x=v=>389+v*950,y=f=>328-f*25;
    for(let f=0;f<=8;f+=2){line(ctx,389,y(f),670,y(f),'#49616e');labText(ctx,f,378,y(f),13,pale,'right');}
    for(let i=0;i<=5;i++)labText(ctx,(i*.05).toFixed(2),x(i*.05),350,13,pale,'center');
    for(let i=0;i<8;i++){
      const fresh=f=>f/s.k+Math.max(0,f-4)*.02;
      line(ctx,x(fresh(i)),y(i),x(fresh(i+1)),y(i+1),teal,3);
    }
    if(set>0)line(ctx,x(set),y(0),x(s.peak/s.k+set),y(s.peak),gold,2);
    circle(ctx,x(extension),y(s.force),6,coral);
    labText(ctx,'Extension (m)',521,378,16,pale,'center');
    return [['Load',fmt(s.force)+' N'],['Extension',fmt(extension*100)+' cm'],['Permanent set',fmt(set*100)+' cm']];
  }
});

function tubeResponse(length,frequency,speed){
  const phase=2*Math.PI*frequency*length/speed;
  return 1/(1+26*Math.cos(phase)**2);
}
registerStemLab({
  id:'sound-in-a-resonance-tube',name:'Sound in a resonance tube',subject:SCIENCE,topic:'Standing waves',book:'physics',
  summary:'Sweep a closed tube through two resonance peaks and use their separation to measure sound speed.',
  question:'How far apart are neighbouring resonances at a fixed frequency?',
  description:'The water closes one end of the air column. Resonance occurs when an odd number of quarter wavelengths fits between the water and the open end.',
  model:'The scale ignores end correction. The response is a normalised resonance indicator, and the speed is uniform throughout the air column.',
  investigation:['Set 400 Hz and 336 m/s. Move the air-column length slowly from 10 cm towards the first peak. Mark it.',
    'Find and mark the next peak. Subtract the marked lengths and convert cm to m. The gap is half a wavelength in this tube. Use it to estimate the wavelength.',
    'Multiply that wavelength by the frequency. Compare your result with the sound-speed setting.'],
  controls:[rangeControl('length','Air-column length',10,120,21,.5,'cm'),rangeControl('frequency','Tone frequency',350,600,400,10,'Hz'),rangeControl('speed','Sound speed',320,360,336,2,'m/s')],
  initial:()=>({marks:[]}),changed(s,key){if(key!=='length')s.marks=[];},
  actions:[['Mark this length',s=>{
    if(s.marks.at(-1)===s.length){s.message='Move to the next peak before marking again.';return;}
    s.marks=[...s.marks.slice(-1),s.length];
  }]],
  paint(ctx,s){
    const response=l=>tubeResponse(l/100,s.frequency,s.speed),x=l=>375+(l-10)*2.75,y=v=>326-176*v;
    apparatusPlate(ctx,'Resonance tube','Measure the distance between two neighbouring response peaks.');
    line(ctx,122,89,122,357,blue,4);line(ctx,122,357,194,357,blue,4);line(ctx,194,357,194,89,blue,4);
    const surface=89+2*s.length;
    roundBox(ctx,126,surface,64,353-surface,3,'#5399b3');
    labText(ctx,'Open end',155,72,15,pale,'center');labText(ctx,'Water seal',155,377,15,pale,'center');
    labText(ctx,'Relative response',367,99,18);
    for(let i=10;i<120;i+=.5)line(ctx,x(i),y(response(i)),x(i+.5),y(response(i+.5)),teal,2);
    line(ctx,x(10),326,x(120),326,pale);
    for(const cm of [10,40,80,120])labText(ctx,cm,x(cm),345,14,pale,'center');
    for(const mark of s.marks)line(ctx,x(mark),126,x(mark),327,gold);
    circle(ctx,x(s.length),y(response(s.length)),6,coral);labText(ctx,'Air-column length (cm)',520,377,16,pale,'center');
    return [['Response',fmt(100*response(s.length),1)+'%'],['Marked lengths',s.marks.length?s.marks.join(', ')+' cm':'—'],['Measured speed',s.marks.length===2?fmt(2*Math.abs(s.marks[1]-s.marks[0])*s.frequency/100)+' m/s':'—']];
  }
});
