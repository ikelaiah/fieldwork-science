const outcropCases=['Creek cutting','Headland','Covered contact'];
const eventChoices=['Fault happened later','Dyke intruded later','Contact gives insufficient evidence'];
// A single vertical slip offsets the beds and any dyke already present.
function outcropShift(section,drop){return section===0?-drop:0;}
function drawOutcropSection(ctx,section,x,y,w,h){
  const sx=v=>x+(v+1)*w/2,sy=v=>y+h-v*h;
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  const colours=['#aa7661','#d9b67f','#827f6e'];
  for(const side of [-1,1]){
    const left=side<0?-1:0,right=left+1,drop=side>0?.18:0;
    for(let i=0;i<3;i++){
      ctx.fillStyle=colours[i];ctx.fillRect(sx(left),sy((i+1)*.35-drop),w/2,h*.35+1);
      line(ctx,sx(left),sy(i*.35-drop),sx(right),sy(i*.35-drop),'#564d4b',2);
    }
    const dy=t=>.47+.33*t+outcropShift(section,drop);
    line(ctx,sx(left),sy(dy(left)),sx(right),sy(dy(right)),'#403b48',12);
  }
  // Only the offset beds record the older fault in the headland exposure.
  if(section===1){line(ctx,sx(0),sy(.04),sx(0),sy(.419),'#443a38',2);line(ctx,sx(0),sy(.52),sx(0),sy(.86),'#443a38',2);}
  else line(ctx,sx(0),sy(.04),sx(0),sy(.86),'#443a38',2);
  if(section===2){ctx.fillStyle='#687157';ctx.fillRect(sx(-.24),y,w*.24,h);}
  ctx.restore();
}
registerStemLab({
  describe(s) {
    return 'The light bed is offset across the fault. '+[
      'The two segments of the dark dyke are also offset at the fault.',
      'The dark dyke continues across the offset beds without a break.',
      'Surface cover hides the intersection of the dyke and fault.'
    ][s.section];
  },
  id:'outcrop-events',name:'Which geological event came first?',subject:SCIENCE,topic:'Relative dating · Suggested Year 11 Earth and Environmental Science',book:'physics',
  resource:['British Geological Survey · Rocks and minerals','https://www.bgs.ac.uk/discovering-geology/rocks-and-minerals/'],
  summary:'Inspect a rock cutting and use offset beds and intrusive contacts to reconstruct its history.',
  question:'What contact would prove whether the fault or the dyke came last?',
  description:'Follow a bed across the fault. Then follow the dark intrusive sheet (dyke) across the same contact. Decide what the exposure lets you infer.',
  model:'Three schematic exposures of initially level beds. A visible offset represents fault displacement. Surface cover can hide the decisive contact.',
  investigation:['Inspect both faces of the creek cutting. Trace the light bed and the dark dyke up to the fault.',
    'The beds were deposited first. Decide which came later, the fault or the dyke. Select the contact that supports your answer, then check.',
    'Repeat at the headland and covered contact. When the intersection is hidden, which events can you still put in order?'],
  controls:[choiceControl('section','Exposure',outcropCases),choiceControl('answer','After the beds were deposited…',eventChoices),choiceControl('evidence','Supporting observation',['Dyke is displaced','Dyke crosses displaced beds continuously','Cover hides the intersection'])],
  initial:()=>({checked:false}),changed(s){s.checked=false;},
  actions:[['Check sequence and evidence',s=>{s.checked=true;s.message=s.answer===s.section && s.evidence===s.section?'Both the order and the observation fit this exposure.':'Follow the dyke to its intersection with the fault and reconsider both choices.';}]],
  paint(ctx,s){
    apparatusPlate(ctx,'Outcrop face','Trace each layer to the vertical fault.');
    drawOutcropSection(ctx,s.section,17,145,301,174);
    labText(ctx,'Front exposure',24,352);
    labText(ctx,'Geologist’s field section',353,62,20);
    drawOutcropSection(ctx,s.section,352,103,340,192);
    labText(ctx,'Light band · marker bed',356,325,16,gold);
    labText(ctx,'Dark diagonal · igneous dyke',356,354,16);
    return [['Exposure',outcropCases[s.section]],['First event','Bed deposition'],['Interpretation',s.checked?(s.answer===s.section && s.evidence===s.section?'Supported':'Reconsider contact'):'Unchecked']];
  }
});
