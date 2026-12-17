function lensReading(focal,object){
  if(object===focal)return {image:Infinity,magnification:null};
  const image=focal*object/(object-focal);
  return {image,magnification:-image/object};
}
function railReading(s){
  const object=s.lens-s.object,screen=s.screen-s.lens,{image,magnification}=lensReading(s.focal,object);
  // A finite aperture projects a blur circle on either side of the image plane.
  const blur=Math.abs(1-screen/image)*2;
  return {object,screen,image,magnification,blur,sharp:image>0&&Number.isFinite(image)&&blur<=.04};
}
// Heights are measured upwards from the optical axis in cm.
// A ray from the 2 cm tip hits the lens at y, then changes slope by -y/f.
function lensScreenHeight(y, object, screen, focal){
  return y + screen*((y-2)/object-y/focal);
}
registerStemLab({
  describe(s) {
    const {image,sharp}=railReading(s);
    if(!Number.isFinite(image))return 'The outgoing rays are parallel.';
    if(image<0)return 'The outgoing rays spread apart. Their backward extensions meet on the object side.';
    return 'The rays converge '+(sharp?'on the screen.':image<s.screen-s.lens?'before reaching the screen.':'beyond the screen.');
  },
  id:'lens-image-bench',name:'Focus a real image on a screen',subject:SCIENCE,topic:'Geometrical optics',book:'physics',
  summary:'Slide a converging lens and screen along an optical rail to focus an illuminated arrow and measure its image.',
  description:'For a thin lens, 1/f = 1/u + 1/v. A real image can be projected onto a screen. Its signed magnification is −v/u.',
  model:'An ideal thin lens in air images a 2 cm arrow. The useful screen width is finite. The blur indicator uses a 2 cm aperture and a 0.04 cm tolerance for a sharp image.',
  question:'Where does the arrow come into focus, and what happens inside the focal length?',
  investigation:['Set the focal length to 10 cm, lens rail position to 27 cm and object rail position to 7 cm. Move the screen until the arrow is sharp. Capture A.',
    'Subtract the lens position from the screen position. Compare image height and orientation with the 2 cm object.',
    'Keep the lens fixed. Move only the object to 18 cm. How far is it now from the lens? Search for a sharp image and capture B. Use the outgoing rays to explain your result.'],
  controls:[rangeControl('object','Object rail position',0,18,0,1,'cm'),rangeControl('lens','Lens rail position',20,40,30,1,'cm'),rangeControl('screen','Screen rail position',42,80,50,.1,'cm'),rangeControl('focal','Focal length',5,15,10,1,'cm')],
  paint(ctx,s){
    const r=railReading(s);
    apparatusPlate(ctx,'Converging lens','Positions are measured along one optical rail.');
    const rail=p=>33+3.4*p;
    line(ctx,rail(0),245,rail(80),245,pale,4);arrow(ctx,rail(s.object),242,rail(s.object),192,gold,3);
    oval(ctx,rail(s.lens),220,8,42,0,'#9dd5e0',pale);line(ctx,rail(s.screen),179,rail(s.screen),245,pale,4);
    for(let t=0;t<=80;t+=10){line(ctx,rail(t),247,rail(t),258,pale);labText(ctx,t,rail(t),281,12,pale,'center');}
    labText(ctx,'Rail position (cm)',168,316,15,pale,'center');
    const edges=[1,-1].map(height=>[height,lensScreenHeight(height,r.object,r.screen,s.focal)]);
    const scale=Math.min(15,78/Math.max(...edges.map(([,end])=>Math.abs(end))));
    const x=p=>359+4*p,base=154,tip=base-2*scale;
    labText(ctx,'Ray diagram',356,46,19);line(ctx,356,base,690,base,'#89a1a8');line(ctx,x(s.lens),base-scale,x(s.lens),base+scale,blue,4);
    ctx.save();ctx.beginPath();ctx.rect(355,66,336,172);ctx.clip();
    arrow(ctx,x(s.object),base,x(s.object),tip,gold,2,Math.min(scale,6));
    for(const [height,end] of edges){
      const hit=base-height*scale,colour=height>0?teal:coral;
      line(ctx,x(s.object),tip,x(s.lens),hit,colour,2);
      line(ctx,x(s.lens),hit,x(s.screen),base-end*scale,colour,2);
    }
    line(ctx,x(s.screen),68,x(s.screen),236,pale,2);ctx.restore();
    roundBox(ctx,404,254,226,118,7,'#d7dcce');
    ctx.save();ctx.beginPath();ctx.rect(405,255,224,116);ctx.clip();
    const size=Math.min(86,46*r.screen/r.object),blur=Math.min(19,r.blur*7);
    const real=r.image>0 && Number.isFinite(r.image);
    ctx.filter='blur('+blur+'px)';if(real)arrow(ctx,517,273,517,273+size,'#524532',4,7);ctx.restore();
    labText(ctx,'Screen · '+(r.sharp?'sharp image':real?'out of focus':'no real image')+(real&&size===86?' · scaled to fit':''),518,392,15,pale,'center');
    return [['Object distance',r.object+' cm'],['Screen distance',fmt(r.screen,1)+' cm'],['Image type',r.image===Infinity?'Parallel rays':r.image<0?'Virtual · upright':'Real · inverted'],['Sharp image height',r.sharp?fmt(2*Math.abs(r.magnification))+' cm':'—']];
  }
});

function airPressure(volume){return 10000/volume;}
registerStemLab({
  id:'trapped-air',name:'What happens when trapped air is compressed?',subject:SCIENCE,topic:'Gas pressure',book:'physics',
  summary:'Move a piston, read absolute pressure and test how volume and pressure are related.',
  description:'At constant temperature the same gas particles hit the walls more frequently in a smaller volume. Boyle’s law relates absolute pressure to volume.',
  model:'The syringe holds a fixed amount of ideal gas at 20 °C. Compression is slow enough to keep it at that temperature. Tube dead space and piston friction are omitted.',
  question:'What quantity stays constant when the volume is halved?',
  investigation:['Start at 100 mL and record the pressure. Mark the point and capture A.',
    'Predict the reading at 50 mL, move the piston and mark a second point. Capture B. Multiply pressure by volume for both points.',
    'Try a third volume, then return to 100 mL. Does the pressure return to its starting reading? Why is absolute pressure needed?'],
  controls:[rangeControl('volume','Trapped volume',40,120,100,1,'mL')],initial:()=>({marks:[]}),
  actions:[['Mark pressure and volume',s=>{if(!s.marks.includes(s.volume))s.marks.push(s.volume); }]],
  paint(ctx,s){
    const p=airPressure(s.volume),left=50,right=left+1.8*s.volume;
    apparatusPlate(ctx,'Isothermal syringe','Sealed air at 20 °C. Read the gas-facing piston edge.');
    roundBox(ctx,left,174,226,65,7,null,pale,3);roundBox(ctx,left+2,177,right-left-2,59,3,'#57828c');
    line(ctx,right+6,207,300,207,pale,5);line(ctx,right+3,177,right+3,236,gold,6);
    for(let v=0;v<=120;v+=10){line(ctx,left+v*1.8,239,left+v*1.8,250,pale);if(v%20===0)labText(ctx,v,left+v*1.8,270,12,pale,'center');}
    labText(ctx,'Volume (mL)',154,310,16,pale,'center');
    labText(ctx,'Absolute pressure (kPa)',357,60,18);
    const x=v=>394+(v-40)*3.5,y=k=>331-(k-75)*1.26;
    for(const k of [100,150,200,250]){line(ctx,393,y(k),677,y(k),'#516c76');labText(ctx,k,384,y(k),12,pale,'right');}
    for(let v=40;v<120;v++)line(ctx,x(v),y(airPressure(v)),x(v+1),y(airPressure(v+1)),teal,2);
    for(const m of s.marks)circle(ctx,x(m),y(airPressure(m)),6,null,gold,2);circle(ctx,x(s.volume),y(p),4,coral);
    for(const v of [40,60,80,100,120])labText(ctx,v,x(v),351,13,pale,'center');
    labText(ctx,'Gas volume (mL)',525,383,16,pale,'center');
    return [['Absolute pressure',fmt(p,1)+' kPa'],['Volume',s.volume+' mL'],['PV product',fmt(p*s.volume,0)+' kPa·mL'],['Recorded points',s.marks.map(v=>v+' mL / '+fmt(airPressure(v),1)+' kPa').join(' · ')||'—']];
  }
});
