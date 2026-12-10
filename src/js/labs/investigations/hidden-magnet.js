function compassField(x,y,polarity){
  // Two opposite ideal poles at (+/- 0.8, 0) in the plotting plane.
  let bx=0,by=0;
  for(const pole of [-1,1]){
    const dx=x-.8*pole,scale=(polarity?-1:1)*pole/(dx*dx+y*y)**1.5;
    bx+=dx*scale;by+=y*scale;
  }
  return Math.atan2(by,bx);
}
function sampleCompass(s){
  if(s.y===0 && Math.abs(s.x)<=1){s.message='Move the compass outside the covered magnet.';return;}
  if(!s.samples.some(p=>p.x===s.x && p.y===s.y))s.samples.push({x:s.x,y:s.y,angle:compassField(s.x,s.y,s.polarity)});
}
registerStemLab({
  id:'hidden-magnet',name:'Map a hidden magnet',subject:SCIENCE,topic:'Magnetic fields · Years 5–9',book:'physics',
  summary:'Plot compass directions around a concealed bar magnet and predict where its north pole is.',
  question:'Which combination of readings lets you locate the concealed north pole?',
  description:'The arrow shows the north-seeking end of a compass. Outside a magnet the field points away from its north pole and towards its south pole.',
  model:'A horizontal plane with two ideal opposite poles and no background magnetic field. The central box hides the magnet.',
  investigation:['Sample at least three positions around the cover. Use both ends and one point above the centre.',
    'Predict which end is north, then check. Capture your map.',
    'Reverse the magnet and revisit the same coordinates. Compare the new arrow directions with your first map.'],
  controls:[rangeControl('x','Grid east coordinate',-3,3,2),rangeControl('y','Grid north coordinate',-2,2,1),choiceControl('guess','Predicted north end',['West','East'])],
  initial:()=>({polarity:Math.random()<.5?1:0,samples:[],revealed:false}),
  dataTable:{title:'Compass field notebook',columns:['East','North','Bearing from north'],rows:s=>s.samples.map(p=>[p.x,p.y,fmt((450-p.angle*180/Math.PI)%360,0)+'°'])},
  actions:[['Plot compass reading',sampleCompass],['Check prediction',s=>{
    if(!s.samples.length){s.message='Plot a reading before checking.';return;}
    s.revealed=true;s.message=s.guess===1-s.polarity?'Your prediction matches the magnet.':'The north pole is at the other end. Inspect the recorded arrows.';
  }],['Reverse and cover',s=>{s.polarity=1-s.polarity;s.revealed=false;s.samples=[];s.message='Poles reversed. Revisit the same coordinates.';}]],
  paint(ctx,s){
    const px=x=>355+x*86,py=y=>234-y*62;
    plate(ctx,'Compass survey','Select a coordinate and plot the direction of the north-seeking needle.');
    for(let x=-3;x<=3;x++){line(ctx,px(x),95,px(x),369,'#46606a');labText(ctx,x,px(x),389,14,pale,'center');}
    for(let y=-2;y<=2;y++){line(ctx,81,py(y),631,py(y),'#46606a');labText(ctx,y,60,py(y),14);}
    roundBox(ctx,px(-1)-14,py(0)-18,200,36,5,'#50646b');
    labText(ctx,s.revealed?(s.polarity?'N                   S':'S                   N'):'Covered magnet',355,py(0),17,pale,'center');
    const outside=s.y!==0||Math.abs(s.x)>1;
    function needle(x,y,a,col){arrow(ctx,px(x)-16*Math.cos(a),py(y)+16*Math.sin(a),px(x)+16*Math.cos(a),py(y)-16*Math.sin(a),col,3,7);}
    for(const p of s.samples)needle(p.x,p.y,p.angle,teal);
    circle(ctx,px(s.x),py(s.y),23,null,gold,2);
    if(outside)needle(s.x,s.y,compassField(s.x,s.y,s.polarity),gold);
    const bearing=(450-compassField(s.x,s.y,s.polarity)*180/Math.PI)%360;
    return [['Compass position','('+s.x+', '+s.y+')'],['Bearing from north',outside?fmt(bearing,0)+'°':'Covered'],['Plotted',String(s.samples.length)],['North end',s.revealed?(s.polarity?'West':'East'):'Concealed']];
  }
});
