const slitSources=[{label:'Orange source',nm:600,colour:'#ffb153'},{label:'Green source',nm:540,colour:'#82e387'},{label:'Unknown source',nm:480,colour:'#76c7ff'}];
function slitReading(s){
  const spacing=slitSources[s.source].nm*s.distance/(1000*s.separation);
  const span=Math.abs(s.b-s.a);
  return {spacing,span,estimate:span?span/s.intervals*s.separation*1000/s.distance:null};
}
function fringeIntensity(position,spacing){return Math.cos(Math.PI*position/spacing)**2;}
function fringeStrip(ctx,x,y,width,height,s){
  const v=slitReading(s),source=slitSources[s.source];
  ctx.save();ctx.fillStyle='#15202a';ctx.fillRect(x,y,width,height);
  ctx.fillStyle=source.colour;
  for(let i=0;i<width;i++){
    ctx.globalAlpha=fringeIntensity((i/width-.5)*48,v.spacing);
    ctx.fillRect(x+i,y,1,height);
  }
  ctx.restore();
}
registerStemLab({
  describe(s) {
    const {spacing}=slitReading(s);
    const centres=Array.from({length:Math.floor(24/spacing+1e-8)},(_,i)=>fmt((i+1)*spacing,2));
    return 'The central bright band is at 0 mm. Other bright centres occur on both sides at distances of '+centres.join(', ')+' mm.';
  },
  id:'double-slit',name:'Measure light with two slits',subject:SCIENCE,topic:'Wave optics · Suggested Year 12 Physics',book:'physics',
  summary:'Measure several bright-fringe intervals and infer the wavelength of an unknown light source.',
  question:'Does changing the screen distance change your wavelength estimate?',
  description:'Two coherent slits produce regularly spaced bright bands near the centre. Wavelength is fringe spacing multiplied by slit separation and divided by screen distance.',
  model:'Two ideal narrow slits of equal brightness, small angles and a 48 mm central screen window. The slit separation is enlarged in the apparatus view. The single-slit envelope is omitted. Colours identify model sources.',
  investigation:['Use orange light, 0.25 mm separation and a screen at 1 m. Place A at the central maximum and B five bright intervals away.',
    'Set Bright-to-bright intervals to 5. Capture A. Move the screen to 1.5 m. Reposition B five bright intervals from the centre and capture B. Compare fringe spacing and estimated wavelength.',
    'Select Unknown source. Reposition the cursors and estimate its wavelength before checking. Why measure five intervals instead of one?'],
  controls:[choiceControl('source','Source',slitSources.map(v=>v.label)),rangeControl('separation','Slit separation',.20,.50,.25,.05,'mm'),rangeControl('distance','Screen distance',.5,1.5,1,.1,'m'),rangeControl('a','Cursor A',-24,24,0,.1,'mm'),rangeControl('b','Cursor B',-24,24,12,.1,'mm'),rangeControl('intervals','Bright-to-bright intervals',1,12,5)],
  initial:()=>({revealed:false}),changed(s){s.revealed=false;},
  actions:[['Check source wavelength',s=>{s.revealed=true;s.message='Compare your estimate with the model source.';}]],
  paint(ctx,s){
    apparatusPlate(ctx,'Double-slit rail','Move the screen, then inspect its centre with the fixed ruler.');
    const end=116+112*s.distance,offset=20*s.separation;
    line(ctx,24,251,304,251,pale,6);roundBox(ctx,31,218,40,24,4,'#8c9392');
    line(ctx,116,196,116,258,blue,4);
    for(const y of [229-offset,229+offset]){
      line(ctx,71,229,116,y,gold,1);
      line(ctx,116,y,end,229,gold,1);
      circle(ctx,116,y,2,gold);
    }
    line(ctx,end,184,end,258,pale,5);labText(ctx,'Slits',99,284,15);labText(ctx,'Screen',end-22,284,15);
    labText(ctx,'Screen centre · mm',355,62,19);
    const px=mm=>359+(mm+24)*7;
    fringeStrip(ctx,359,116,336,125,s);
    for(let v=-24;v<=24;v+=2){line(ctx,px(v),242,px(v),v%8?248:255,pale);if(v%8===0)labText(ctx,v,px(v),270,12,pale,'center');}
    for(const [name,pos,col,y] of [['A',s.a,teal,95],['B',s.b,gold,298]]){
      line(ctx,px(pos),112,px(pos),242,col,2);labText(ctx,name,px(pos),y,16,col,'center');
    }
    const v=slitReading(s);
    const estimate=v.span?fmt(v.estimate,1)+' nm':'—';
    labText(ctx,'Cursor span   '+fmt(v.span)+' mm',358,339);
    labText(ctx,v.span?'Estimate   '+estimate:'Choose two different fringes',358,374,19,gold);
    return [['Cursor span',fmt(v.span)+' mm'],['Mean spacing',v.span?fmt(v.span/s.intervals,3)+' mm':'—'],['Estimated λ',estimate],['Source λ',s.revealed?slitSources[s.source].nm+' nm':'Concealed']];
  }
});
