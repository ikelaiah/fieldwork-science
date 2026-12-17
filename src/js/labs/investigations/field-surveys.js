// Original teaching plates, based on the visible traits in the Australian freshwater ID keys.
const bugQuestions=['Jointed legs?','Coiled shell?','Large front claws?','Hard wing covers?','Three leaf-like tail gills?','Three thread-like tails?'];
const bugSpecimens=[
  {name:'Freshwater snail',traits:[0,1,0,0,0,0],feature:'Coiled shell on a broad foot',length:12},
  {name:'Leech',traits:[0,0,0,0,0,0],feature:'Segmented body with end suckers',length:20},
  {name:'Yabby',traits:[1,0,1,0,0,0],feature:'Paired claws and a broad tail fan',length:25},
  {name:'Adult diving beetle',traits:[1,0,0,1,0,0],feature:'Hard paired wing covers meet along the back',length:13},
  {name:'Damselfly nymph',traits:[1,0,0,0,1,0],feature:'Six legs and three leaf-like tail gills',length:17},
  {name:'Mayfly nymph',traits:[1,0,0,0,0,1],feature:'This specimen has three fine tail filaments',length:16}
];
function bugPlate(ctx,type,x,y,zoom,blind,covered){
  const fill=blind?'#755d43':'#806a48',edge='#403d32';
  ctx.save();ctx.translate(x,y);ctx.scale(zoom,zoom);
  // Each drawing uses a 100-unit body axis. Scale from its selected specimen length.
  if(type===0){
    oval(ctx,2,15,49,13,0,'#a58d64',edge);circle(ctx,-4,-3,30,'#ad8957',edge,2);
    ctx.beginPath();for(let i=0;i<=90;i++){const a=i/90*4.6*Math.PI,r=i*.28;const px=-4+r*Math.cos(a),py=-3+r*Math.sin(a);if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py);}ctx.strokeStyle=edge;ctx.stroke();
    for(const h of [-5,4])line(ctx,33,10,50,h-12,edge,2);
  }else if(type===1){
    for(let i=0;i<18;i++)oval(ctx,-46+i*5.3,8*Math.sin(i*.32),6,7+4*Math.sin(i/18*Math.PI),0,fill,edge);
    oval(ctx,-48,0,6,7,0,fill,edge);oval(ctx,47,-6,5,5,0,fill,edge);
  }else{
    const crust=type===2,beetle=type===3;
    for(let side of [-1,1])for(let i=0;i<(crust?4:3);i++){
      const lx=-20+8*i;
      line(ctx,lx,side*7,lx+6,side*(17+i),edge,2);
      line(ctx,lx+6,side*(17+i),lx+(i-1)*8,side*(32+i),edge,2);
    }
    if(crust){
      for(const side of [-1,1]){
        line(ctx,-20,side*12,-36,side*24,edge,4);
        oval(ctx,-39,side*24,11,5,side*.3,fill,edge);
        line(ctx,-46,side*24,-53,side*28,edge,2);
        oval(ctx,42,side*8,12,7,side*.5,fill,edge);
      }
    }
    if(beetle){
      oval(ctx,4,0,40,23,0,fill,edge,2);line(ctx,-22,0,41,0,'#ded2a3',2);
    }else{
      for(let i=0;i<8;i++)oval(ctx,-6+i*4.8,0,8,13-i,0,fill,edge);
      if(type===4||type===5)for(const side of [-1,0,1]){
        line(ctx,27,0,53,side*13,edge,1.6);
        if(type===4)oval(ctx,42,side*8,13,4,side*.45,'#a4a576',edge);
      }
    }
    oval(ctx,-24,0,15,13,0,fill,edge);oval(ctx,-35,0,11,10,0,fill,edge);
    for(const side of [-1,1]){circle(ctx,-38,side*8,3,edge);line(ctx,-39,side*4,-53,side*15,edge);}
  }
  if(covered){ctx.fillStyle='#d2c6af';ctx.fillRect(23,-24,34,48);labText(ctx,'?',40,0,16,edge,'center');}
  ctx.restore();
}
function matchesBugPath(answers){
  return bugSpecimens.filter(b=>answers.every(([q,a])=>b.traits[q]===a));
}
registerStemLab({
  id:'freshwater-key',name:'Build a freshwater identification key',subject:SCIENCE,topic:'Classification',
  resource:['Australian freshwater invertebrate identification key · University of Western Australia','https://www.uwa.edu.au/science/-/media/Faculties/Science/Docs/Aquatic-macroinvertebrate-Identification-key2.pdf'],
  summary:'Build a sequence of paired questions from six specimen plates, then let a partner identify a mystery nymph.',
  description:'Each yes or no answer splits the remaining group by a visible trait. A useful key separates every reference specimen, even when the questions are asked in different orders.',
  model:'Original Fieldwork Science illustrations show six representative specimens. Scale bars are specimen-specific. Real members of a group vary. The mystery is a second, smaller nymph. A covered tail can leave its identity unresolved.',
  question:'Which observations are sufficient to identify the mystery specimen?',
  investigation:['Inspect all six reference plates. Choose a question and add it to your key. Repeat until all six groups have unique paths.',
    'Select Mystery. Follow your questions using the drawing. Enter Yes or No for each visible feature and capture the remaining match.',
    'Try the covered mystery and record Insufficient evidence for hidden tail traits. Which groups are still possible?'],
  controls:[choiceControl('specimen','Specimen plate',[...bugSpecimens.map(b=>b.name),'Mystery','Mystery · tail covered']),choiceControl('trait','Question to add',bugQuestions),rangeControl('zoom','Specimen magnification',1,2,1,.25,'×')],
  initial:()=>({order:[],answers:[],step:0}),
  changed(s,key){if(key==='specimen'){s.answers=[];s.step=0;}},
  actions:[['Add question',s=>{
    if(s.order.includes(s.trait)){s.message='This question is already in the key.';return;}
    s.order.push(s.trait);s.answers=[];s.step=0;
  }],['Undo last question',s=>{s.order.pop();s.answers=[];s.step=0;}],
  ...[['Yes',1],['No',0],['Insufficient evidence',null]].map(([label,a])=>[label,s=>{
    if(s.step>=s.order.length){s.message='Add another question or select a specimen to start again.';return;}
    const q=s.order[s.step++];if(a!==null)s.answers.push([q,a]);
  }])],
  paint(ctx,s){
    const mystery=s.specimen>=6,kind=mystery?4:s.specimen,b=bugSpecimens[kind],covered=s.specimen===7;
    const scale=(mystery?1.24:1.46)*s.zoom;
    plate(ctx,'Freshwater specimen key','Original field-guide illustrations · observe shape, legs and tail.');
    roundBox(ctx,24,93,330,267,12,'#eee3c9');bugPlate(ctx,kind,189,215,scale,mystery,covered);
    const mm=mystery?14:b.length,bar=100*scale*5/mm;
    line(ctx,49,325,49+bar,325,'#484838',3);labText(ctx,'5 mm',49,342,14,'#484838');
    labText(ctx,'Your questions',376,104,19,gold);
    s.order.forEach((q,i)=>labText(ctx,(i+1)+'. '+bugQuestions[q],377,145+34*i,15,i===s.step?teal:pale));
    if(!s.order.length)labText(ctx,'Choose a question to begin.',376,151,16);
    const signatures=new Set(bugSpecimens.map(b=>s.order.map(q=>b.traits[q]).join('')));
    const remaining=matchesBugPath(s.answers);
    return [['Visible features',mystery?(covered?'Six legs, tail obscured':'Six legs, three leaf-like tail gills'):b.feature],['Distinct key paths',signatures.size+' / 6'],['Current question',bugQuestions[s.order[s.step]]||'—'],['Possible groups',remaining.length===0?'No matches · check answers':remaining.map(b=>b.name).join(', ')]];
  }
});

const ovalCounts=Array.from({length:100},(_,i)=>{
  if(i<4)return [2,3,4,3][i];
  const x=i%10,y=Math.floor(i/10);
  return y<2?(i*7%3):1+(i*13%4)+(x>4&&y>4?4:0);
});
function recordQuadrat(s,i){
  if(s.cells.includes(i)){s.message='That square is already in this sample.';return;}
  s.cells.push(i);s.column=i%10+1;s.row=Math.floor(i/10)+1;
}
registerStemLab({
  describe(s) {
    const selected=(s.row-1)*10+s.column-1;
    return 'The path runs along the north edge by row 1. Selected square, column '+s.column+
      ', row '+s.row+', '+ovalCounts[selected]+' daisy centres. '+
      (s.cells.includes(selected)?'Already sampled.':'Not sampled yet.');
  },
  id:'school-oval-quadrats',name:'Quadrat survey of a school oval',subject:SCIENCE,topic:'Ecological sampling',book:'biology',
  summary:'Compare path-side and random sampling on the same patch of grass, then reveal the daisy census.',
  description:'Estimate abundance by multiplying mean density in your quadrats by the whole field area. Each square covers one square metre.',
  model:'The same synthetic 10 × 10 m oval is used for every sample. Count plants whose centres lie inside the square, including its top and left edges and excluding its bottom and right edges. Random draws are without replacement.',
  question:'How does choosing where to put a quadrat affect your estimate?',
  investigation:['A quadrat is a square used to count plants. At row 1, use Record selected square once in each of columns 1 to 4 beside the path. Capture A and record the estimated total.',
    'Start a new sample on the same oval and draw four random squares. Capture B and compare estimates from equal areas.',
    'Reveal the census and repeat random samples. Why can a single estimate be close by chance even if placement is biased?'],
  controls:[rangeControl('column','Column',1,10,1),rangeControl('row','Row',1,10,1),choiceControl('reveal','Census',['Hidden','Reveal'])],
  gesture:{bounds:[54,92,290,290],hint:'Tap a square or choose its row and column, then record the selected quadrat.',drag:false,
    move(s,x,y){s.column=1+Math.min(9,Math.max(0,Math.floor((x-54)/29)));s.row=1+Math.min(9,Math.max(0,Math.floor((y-92)/29)));}},
  initial:()=>({cells:[]}),actions:[['Record selected square',s=>recordQuadrat(s,(s.row-1)*10+s.column-1)],['Draw random square',s=>{
    const available=ovalCounts.map((_,i)=>i).filter(i=>!s.cells.includes(i));
    if(available.length)recordQuadrat(s,available[Math.floor(Math.random()*available.length)]);else s.message='Every square has been sampled.';
  }],['Start new sample',s=>{s.cells=[];}]],
  paint(ctx,s){
    const selected=(s.row-1)*10+s.column-1,number=s.cells.reduce((n,i)=>n+ovalCounts[i],0),area=s.cells.length;
    plate(ctx,'School oval survey','Path along the north edge · each square is 1 m²');
    for(let i=0;i<100;i++){
      const x=54+(i%10)*29,y=92+Math.floor(i/10)*29,seen=s.cells.includes(i);
      roundBox(ctx,x,y,28,28,1,seen?'#729e78':'#4c745b',i===selected?gold:null,2);
      for(let j=0;j<ovalCounts[i];j++)circle(ctx,x+4+((i*5+j*9)%21),y+4+((j*7+i*13)%21),1.6,'#f7eec2');
    }
    labText(ctx,'Path',54,79,12,gold);
    labText(ctx,'Quadrat '+s.column+', '+s.row,391,104,19,teal);roundBox(ctx,394,133,190,190,3,'#4c745b',gold,2);
    for(let j=0;j<ovalCounts[selected];j++){
      const x=410+(selected*5+j*9)%21*7,y=150+(j*7+selected*13)%21*7;
      for(let p=0;p<5;p++)circle(ctx,x+4*Math.cos(p*1.257),y+4*Math.sin(p*1.257),3,'#f3edd9');circle(ctx,x,y,2.6,gold);
    }
    labText(ctx,ovalCounts[selected]+' daisy centres',394,357,16);
    return [['Sample count',number+' plants / '+area+' m²'],['Estimated density',area?fmt(number/area)+' plants/m²':'—'],['Estimated total',area?fmt(100*number/area,0)+' plants':'—'],['Census',s.reveal?ovalCounts.reduce((a,b)=>a+b,0)+' plants':'Hidden']];
  }
});

function quakeDepth(margin,x){return margin?8+4*Math.cos(x*Math.PI/100):10+x/2;}
function marginEvents(margin){
  const events=[];
  for(let x=0;x<=200;x+=20)for(let j=-2;j<=2;j++){
    events.push({x,y:20*j,depth:quakeDepth(margin,x)+(j===0?0:Math.sin(x+j)*3)});
  }
  return events;
}
function sectionPick(s,events){
  const target=Math.hypot(200,s.end-s.start)*s.pick/100;
  return events.reduce((best,e)=>!best || Math.abs(e.along-target)<Math.abs(best.along-target)?e:best, null);
}
function sectionEvents(s){
  const dy=s.end-s.start,len=Math.hypot(200,dy);
  return marginEvents(s.margin).map(e=>({...e,along:(200*e.x+dy*(e.y-s.start))/len,offset:(200*(e.y-s.start)-dy*e.x)/len}))
    .filter(e=>Math.abs(e.offset)<=9&&e.along>=0&&e.along<=len+.001);
}
registerStemLab({
  id:'plate-boundary-evidence',name:'Read a plate boundary from earthquake depths',subject:SCIENCE,topic:'Plate tectonics',book:'physics',
  summary:'Set a transect through a synthetic earthquake catalogue and use its depth profile and plate motion to classify the margin.',
  description:'The map shows epicentres. A vertical section projects events near a selected line onto distance and depth. A dipping zone of deepening earthquakes can trace a descending slab.',
  model:'Both event catalogues are synthetic teaching examples. The section includes events within 9 km of the chosen line. Depth and along-section distance are displayed in kilometres.',
  question:'Which combination of plate movement and earthquake depths distinguishes the margins?',
  investigation:['Choose Margin A. Set both endpoints to 0 km. Move Inspect section position from 0% to 100%. Record depth and distance at both ends, then capture A.',
    'Keep the same section for Margin B. Repeat and capture B. Compare depth patterns and the direction the plates move. Which margin suggests one plate sinking beneath another?',
    'Move one endpoint. Do the events in the selected strip still support your interpretation? Extension. For the original Margin A section, take the inverse tangent of depth change divided by horizontal distance to estimate dip in degrees.'],
  controls:[choiceControl('margin','Unknown margin',['Margin A','Margin B']),rangeControl('start','West endpoint · northing',-40,40,0,10,'km'),rangeControl('end','East endpoint · northing',-40,40,0,10,'km'),rangeControl('pick','Inspect section position',0,100,0,1,'%')],
  gesture:{bounds:[24,150,294,166],hint:'Drag the west or east end of the gold transect, or use its northing controls.',
    move(s,x,y,start){if(start)s.dragEnd=x<169?'start':'end';s[s.dragEnd]=Math.max(-40,Math.min(40,Math.round((235-y)/13.7)*10));}},
  dataTable:{title:'Selected earthquake catalogue',columns:['East (km)','North (km)','Along section (km)','Depth (km)'],
    rows:s=>sectionEvents(s).map(e=>[e.x,e.y,fmt(e.along,1),fmt(e.depth,1)])},
  paint(ctx,s){
    const events=sectionEvents(s),e=sectionPick(s,events);
    const mx=x=>32+1.37*x,my=y=>235-1.37*y;
    apparatusPlate(ctx,'Earthquake transect','Plan view of epicentres. Gold marks the chosen transect.');
    for(const q of marginEvents(s.margin))circle(ctx,mx(q.x),my(q.y),3,blue);
    line(ctx,mx(0),my(s.start),mx(200),my(s.end),gold,2);
    if(e)circle(ctx,mx(e.x),my(e.y),6,null,coral,2);
    labText(ctx,'West',32,345,14);labText(ctx,'East',269,345,14);
    const len=Math.hypot(200,s.end-s.start),x=d=>393+d/len*280,y=d=>139+d/len*280;
    labText(ctx,'Depth section · synthetic events',355,52,18);
    const sign=s.margin?-1:1;
    arrow(ctx,452,98,452+28*sign,98,gold,2);arrow(ctx,608,98,608-28*sign,98,gold,2);
    for(const d of [0,50,100]){line(ctx,392,y(d),679,y(d),'#526b74');labText(ctx,d,384,y(d),13,pale,'right');}
    labText(ctx,'Depth (km)',352,121,13);
    for(const v of events)circle(ctx,x(v.along),y(v.depth),4,v.depth>50?coral:teal);
    if(e)circle(ctx,x(e.along),y(e.depth),8,null,gold,2);
    else labText(ctx,'No nearby events. Move an endpoint.',530,326,14,gold,'center');
    labText(ctx,'0',392,351,13);labText(ctx,fmt(len,0)+' km',679,351,13,pale,'right');labText(ctx,'Distance along transect',513,380,15,pale,'center');
    return [['Events in section',String(events.length)],['Selected distance',e?fmt(e.along,1)+' km':'—'],['Selected depth',e?fmt(e.depth,1)+' km':'—'],['Plate motion',s.margin?'Apart':'Together']];
  }
});
