function spectrumColour(l) {
  const hue=l<440?273-(l-380)*.45:l<490?246-(l-440)*1.25:l<580?184-(l-490)*1.48:l<650?51-(l-580)*.73:0;
  return 'hsl('+hue+',86%,54%)';
}
const spectralLines=[[410.2,434.0,486.1,656.3],[447.1,501.6,587.6,667.8],[518.4,589.0,589.6]];
registerStemLab({
  describe(s) {
    return 'Rest and observed wavelengths in nm. '+spectralLines[s.kind].map(line=>
      line+' shifts to '+fmt(line*(1+s.v/299792.458),1)).join('. ');
  },
  id: 'stellar-fingerprint',
  name: 'Stellar fingerprint',
  subject: SCIENCE,
  topic: 'Light and astronomy',
  sourceTopic: "Star Spectra",
  summary: 'Match absorption lines and see how motion shifts their wavelengths.',
  description: 'Elements absorb at characteristic wavelengths. Radial motion shifts their lines together. Wien’s law relates the continuum peak to surface temperature.',
  model: 'The continuum and its peak are shown in the star’s rest frame. Only the selected lines show the low-speed Doppler shift v/c. In real spectra the continuum shifts too. Line strengths are illustrative.',
  question: 'Does increasing temperature shift a spectral line in the same way as radial motion?',
  book: 'astronomy',
  controls: [choiceControl('kind','Line set',['Hydrogen','Helium','Magnesium and sodium']),rangeControl('v','Receding velocity',-3000,3000,1200,100,'km/s'),rangeControl('temp','Temperature',3000,12000,5700,100,'K')],
  paint: (ctx,s)=>{
    plate(ctx,'Spectroscope','Top · laboratory reference     Bottom · moving star');
    const x=l=>42+(l-380)/320*636,lines=spectralLines[s.kind];
    for(const [row,factor] of [[0,1],[1,1+s.v/299792.458]]){
      const y=115+row*110;
      for(let l=380;l<700;l++){ctx.fillStyle=spectrumColour(l);ctx.fillRect(x(l),y,2.1,56);
        if(row){const intensity=(500/l)**5*Math.expm1(14387769/(500*s.temp))/Math.expm1(14387769/(l*s.temp));
          ctx.fillStyle='rgba(12,17,29,'+Math.max(0,Math.min(.85,1-.68*intensity))+')';ctx.fillRect(x(l),y,2.1,56);}}
      for(const l of lines)line(ctx,x(l*factor),y,x(l*factor),y+56,'#10151d',2.7);
    }
    for(let l=400;l<=700;l+=50)labText(ctx,l,x(l),330,14,pale,'center');labText(ctx,'Wavelength (nm)',357,367,17,pale,'center');
    return [['First rest line',fmt(lines[0],1)+' nm'],['Observed line',fmt(lines[0]*(1+s.v/299792.458),1)+' nm'],['Continuum peak',fmt(2897772/s.temp,0)+' nm']];}
});

const alleleLabels=['PP (two capitals)','Pp (one capital)','pp (both lowercase)'];
function purpleChance(a,b){return 1-[0,.5,1][a]*[0,.5,1][b];}
function plantGrow(s){s.day=Math.min(28,s.day+1);}
function sow(s){s.day=0;s.seeds=Array.from({length:18},()=>Math.random()<purpleChance(s.a,s.b));}
registerStemLab({
  describe(s) {
    const genotype=i=>['two capital P alleles','one capital P and one lowercase p','two lowercase p alleles'][i];
    return 'Parent A has '+genotype(s.a)+'. Parent B has '+genotype(s.b)+'.';
  },
  id: 'seedling-window',
  name: 'Seedling growth window',
  subject: SCIENCE,
  topic: 'Growth and inheritance',
  sourceTopic: "Fast Plants 1 - Growth and Genetics",
  summary: 'Cross two model parents, grow a tray and compare inherited stem colour with height.',
  description: 'Each offspring receives one allele from each parent. In this single-locus model P is dominant. Light changes the model growth rate while the inherited alleles stay fixed.',
  model: 'Height follows an illustrative growth curve under constant light. Stem colour can be scored from day 3.',
  question: 'Which affects the inherited ratio in this model: changing the light or changing a parent?',
  book: 'biology',
  controls: [choiceControl('a','Parent A',alleleLabels,1),choiceControl('b','Parent B',alleleLabels,1),rangeControl('light','Light index',.25,1,.75,.05)],
  paint: (ctx,s)=>{
    const h=18*s.light*(1-Math.exp(-s.day/12)),observed=s.seeds.filter(Boolean).length;
    plate(ctx,'Greenhouse tray','Day '+s.day+' · individual stems are colour-coded after germination.');
    fieldPanel(ctx,stemPhotos.seedling,16,88,284,284);
    s.seeds.forEach((p,i)=>{const x=332+i%6*60,y=162+Math.floor(i/6)*85,z=h*2.7;
      roundBox(ctx,x-10,y,21,9,3,'#927958');
      if(s.day>0){line(ctx,x,y,x,y-z,s.day>=3&&p?'#d19feb':'#98ca94',3.5);oval(ctx,x-4,y-z,8,3,.48,'#78aa79');oval(ctx,x+4,y-z,8,3,-.48,'#91bf89');}});
    return [['Day',String(s.day)],['Height',fmt(h,1)+' cm'],['Expected purple',fmt(100*purpleChance(s.a,s.b))+'%'],['Purple in tray',s.day<3?'Too early':observed+' of 18']];},
  initial:()=>{const s={a:1,b:1};sow(s);return {day:0,seeds:s.seeds};},
  changed:(s,k)=>{if(k==='a'||k==='b')sow(s);},
  actions:[['Grow one day',plantGrow],['Grow one week',s=>{s.day=Math.min(28,s.day+7);}],['Sow new tray',sow]]
});

function newParent(s){s.parent=Math.random()<.5?0:1;s.results=[];s.revealed=false;s.message='Test the purple parent against a recessive tester.';}
registerStemLab({
  id: 'parent-detective',
  name: 'Unknown parent test cross',
  subject: SCIENCE,
  topic: 'Genetic inference',
  sourceTopic: "Fast Plants 2 - Mystery Parent",
  summary: 'Use offspring counts to infer the genotype of a purple-stemmed parent.',
  description: 'A purple plant can have two dominant alleles (PP) or just one (Pp). Crossing it with a green plant (pp, two recessive alleles) can reveal a recessive allele. Several purple offspring alone cannot prove the parent has two dominant alleles.',
  model: 'Draws are independent. Every offspring is equally likely to survive and be scored.',
  question: 'How much evidence do five purple offspring provide compared with twenty?',
  book: 'biology',
  controls: [choiceControl('guess','Your hypothesis',alleleLabels.slice(0,2))],
  paint: (ctx,s)=>{
    const purple=s.results.filter(Boolean).length;
    plate(ctx,'Test cross · unknown × pp','Violet dots show the dominant phenotype. Only the latest 40 offspring are shown.');
    fieldPanel(ctx,stemPhotos.seedling,16,90,250,276);
    s.results.slice(-40).forEach((v,i)=>{const x=299+i%8*51,y=129+Math.floor(i/8)*48;circle(ctx,x,y,13,v?'#ad81c4':'#85b47c',gold,1.3);});
    if(!s.results.length)labText(ctx,'Grow a batch to inspect its stems.',290,219,17);
    return [['Offspring',String(s.results.length)],['Purple',String(purple)],['Green',String(s.results.length-purple)],['Parent',s.revealed?alleleLabels[s.parent]:'Unknown']];},
  initial:()=>{const s={};newParent(s);return s;},
  actions:[['Grow 5 offspring',s=>{for(let i=0;i<5;i++)s.results.push(Math.random()<purpleChance(s.parent,2));s.message='Compare the two possible test crosses.';}],
   ['Reveal parent',s=>{s.revealed=true;s.message=(s.guess===s.parent?'Your hypothesis matches. ':'This sample came from a different genotype. ')+'The parent was '+alleleLabels[s.parent]+'.';}],['New unknown',newParent]]
});

function carbonWater(ppm,alk) {
  const dissolved=.034*ppm/1e6,k1=1e-6,k2=10**-9.1;
  let lo=6,hi=10;
  for(let i=0;i<48;i++){const ph=(lo+hi)/2,h=10**-ph;
    const sum=k1*dissolved/h+2*k1*k2*dissolved/(h*h)+1e-14/h-h;
    if(sum<alk/1000)lo=ph;else hi=ph;}
  const ph=(lo+hi)/2,h=10**-ph;
  return {ph,bicarbonate:k1*dissolved/h*1e6,carbonate:k1*k2*dissolved/(h*h)*1e6};
}
registerStemLab({
  id: 'coastal-carbon',
  name: 'Coastal carbonate lab',
  subject: SCIENCE,
  topic: 'Ocean chemistry',
  sourceTopic: "Ocean Carbon Equilibrium",
  summary: 'Equilibrate model seawater with atmospheric CO₂ and examine carbonate availability.',
  description: 'More dissolved carbon dioxide changes the balance among carbon dioxide, bicarbonate and carbonate. At fixed alkalinity, increasing CO₂ lowers pH and carbonate concentration.',
  model: 'A fixed-temperature equilibrium omits salinity variation, borate chemistry and biology. The illustrative aragonite saturation uses fixed calcium. Below Ω = 1, the water favours dissolution of exposed aragonite.',
  question: 'At the same alkalinity, how does doubling atmospheric CO₂ change available carbonate?',
  book: 'chemistry',
  controls: [rangeControl('ppm','Atmospheric CO₂',180,1200,420,10,'ppm'),rangeControl('alk','Total alkalinity',1.7,3,2.3,.05,'mmol eq/L')],
  paint: (ctx,s)=>{
    const result=carbonWater(s.ppm,s.alk);
    plate(ctx,'Air–sea equilibrium','Curve · carbonate at the selected alkalinity');
    const g=axes(ctx,180,1200,0,600,'Atmospheric CO₂ (ppm)','Carbonate (µmol/L)');
    graphCurve(ctx,g,ppm=>carbonWater(ppm,s.alk).carbonate,teal);
    circle(ctx,g.x(s.ppm),g.y(result.carbonate),6,gold);
    return [['pH',fmt(result.ph,2)],['Carbonate',fmt(result.carbonate,1)+' µmol/L'],['Bicarbonate',fmt(result.bicarbonate,0)+' µmol/L'],['Aragonite saturation Ω',fmt(.0103*result.carbonate*1e-6/6.5e-7)]];}
});

function circuitNet(s){
  // Divide once so exact half-amp demands stay equal to the selected rating.
  const sum=s.a+s.b,product=s.a*s.b,parallel=s.wiring===1;
  const resistance=parallel?product/sum:sum;
  const prospective=parallel?s.source*sum/product:s.source/sum;
  if(s.closed&&!s.blown&&prospective>s.limit)s.blown=true;
  const active=s.closed&&!s.blown,current=active?prospective:0;
  const va=parallel?(active?s.source:0):current*s.a, vb=parallel?(active?s.source:0):current*s.b;
  return {current,resistance,va,vb,prospective};
}
registerStemLab({
  describe(s) {
    return (s.wiring?'Loads on parallel branches. ':'Loads in one series path. ')+
      (s.closed?'Switch closed. ':'Switch open. ')+(s.blown?'Fuse blown.':'Fuse intact.');
  },
  id: 'circuit-service',
  name: 'Fused circuit workbench',
  subject: SCIENCE,
  topic: 'Electric circuits',
  sourceTopic: "Circuits",
  keywords: 'electricity electrical current voltage resistance power ohm series parallel',
  summary: 'Configure a source, switch, fuse and two loads, then probe the circuit.',
  description: 'In series, loads share current and divide voltage. In parallel, they share voltage. The fuse opens when the model current exceeds its rating.',
  model: 'Meters and wires are ideal. This model uses positive fixed resistances and instantaneous fuse operation. Resistance is measured with the supply disconnected.',
  question: 'Which wiring draws more current from the same battery and can trip its fuse?',
  book: 'physics',
  controls: [choiceControl('wiring','Load arrangement',['Series','Parallel']),rangeControl('source','DC supply',1,12,6,.5,'V'),rangeControl('a','Load A',2,24,6,1,'Ω'),rangeControl('b','Load B',2,24,12,1,'Ω'),
   rangeControl('limit','Fuse rating',.5,5,2,.5,'A'),choiceControl('probe','Meter',['Supply current','Voltage across A','Voltage across B','Total resistance','Voltage across fuse'])],
  paint: (ctx,s)=>{
    const v=circuitNet(s),w=teal;plate(ctx,'DC service bench','Switch, protect the circuit, then move the meter.');
    const wire=(x,y,a,b)=>line(ctx,x,y,a,b,'#b59e77',3);
    wire(105,125,105,291);const end=s.wiring?498:614;
    wire(105,291,end,291);
    if(!s.wiring)wire(end,291,end,125);
    wire(105,125,167,125);line(ctx,167,125,207,s.closed?125:103,gold,4);wire(207,125,290,125);
    roundBox(ctx,243,111,53,28,5,s.blown?'#963f38':'#536957');labText(ctx,s.blown?'Open':'Fuse',270,125,12,pale,'center');
    wire(296,125,end,125);
    roundBox(ctx,75,180,61,62,5,'#3d555e');labText(ctx,s.source+' V',105,211,15,gold,'center');
    if(s.wiring){wire(370,125,370,291);wire(498,125,498,291);}
    for(const [i,res] of [s.a,s.b].entries()){
      const x=370+i*128,y=s.wiring?209:125;
      roundBox(ctx,x-41,y-18,82,36,6,'#4d6a72',w);labText(ctx,(i?'B ':'A ')+res+' Ω',x,y,14,pale,'center');
    }
    const meter=s.rewiring || s.moving?'—':[fmt(v.current)+' A',fmt(v.va)+' V',fmt(v.vb)+' V',s.closed?'Open switch first':fmt(v.resistance)+' Ω',s.closed?fmt(s.blown?s.source:0)+' V':'Close switch to test'][s.probe];
    labText(ctx,'Meter   '+meter,65,354,24,gold);labText(ctx,s.blown?'Fuse open':s.closed?'Switch closed':'Switch open',642,354,17,pale,'right');
    return [['Meter',meter],['Supply current',s.rewiring?'—':fmt(v.current)+' A'],['Fuse',s.blown?'Blown':'Intact']];},
  initial:()=>({closed:0,blown:false}),
  actions:[['Toggle switch',s=>{s.closed=1-s.closed;}],['Replace fuse',s=>{if(s.closed)s.message='Open the switch before replacing the fuse.';else s.blown=false;}]]
});

registerStemLab({
  id: 'trait-plots',
  name: 'Paired crop plots',
  subject: SCIENCE,
  topic: 'Traits and evidence',
  sourceTopic: "Genetic Engineering",
  summary: 'Compare a conventional maize plot with a model trait under identical field conditions.',
  description: 'A trait can affect yield differently in different environments. A fair comparison changes the trait while keeping conditions equal in both plots.',
  model: 'This is a conceptual comparison of already-established traits. Yield values are illustrative indices and do not predict real field performance.',
  question: 'Does a trait that helps under insect pressure also help when that pressure is absent?',
  book: 'biology',
  controls: [choiceControl('trait','Comparison trait',['Insect resistance','Herbicide tolerance']),rangeControl('pest','Insect pressure',0,100,45,5,'%'),
   rangeControl('weed','Weed competition',0,100,45,5,'%'),choiceControl('spray','Herbicide treatment on both plots',['Absent','Present'])],
  paint: (ctx,s)=>{
    const yieldOf=modified=>{const insect=1-.52*s.pest/100*(modified&&s.trait===0?.18:1);
      const weed=1-.35*s.weed/100*(s.spray?.12:1);
      const crop=s.spray?(modified&&s.trait===1?.98:.55):1;
      return 100*insect*weed*crop;};
    const control=yieldOf(false),withTrait=yieldOf(true);
    plate(ctx,'Controlled field comparison','Both plots receive the same environmental conditions.');
    fieldPanel(ctx,stemPhotos.maize);stemBar(ctx,365,165,302,21,control/100,gold,'Conventional · '+fmt(control,1));
    stemBar(ctx,365,273,302,21,withTrait/100,teal,'With trait · '+fmt(withTrait,1));
    return [['Control yield index',fmt(control,1)],['Trait yield index',fmt(withTrait,1)],['Difference',fmt(withTrait-control,1)]];}
});

function prismRay(apex,incident,n) {
  const rad=Math.PI/180,A=apex*rad,i=incident*rad,r1=Math.asin(Math.sin(i)/n),r2=A-r1;
  const sinE=n*Math.sin(r2);
  if(Math.abs(sinE)>1)return {r1,r2,internal:true};
  const e=Math.asin(sinE);return {r1,r2,e,delta:(i+e-A)/rad,internal:false};
}
registerStemLab({
  describe(s) {
    const wavelengths=s.beam?[s.lambda]:[400,550,700];
    return wavelengths.map(lambda=>{
      const ray=prismRay(s.angle,s.inc,s.n+.016*((550/lambda)**2-1));
      return lambda+' nm. Internal incidence at the second face '+fmt(ray.r2*180/Math.PI,1)+' degrees, '+
        (ray.internal?'reflected inside the prism':'emerges at '+fmt(ray.e*180/Math.PI,1)+' degrees from the normal');
    }).join('. ');
  },
  id: 'prism-table',
  name: 'Optical prism table',
  subject: SCIENCE,
  topic: 'Refraction and dispersion',
  sourceTopic: "Basic Prism",
  summary: 'Adjust a glass prism and trace incident, refracted and emerging light.',
  description: 'Snell’s law determines the direction at each face. The refractive index varies slightly with wavelength, so different colours can leave at different angles.',
  model: 'This idealised 2D prism uses a simple dispersion law. Internally reflected rays are traced to their next face. Intensities are illustrative.',
  question: 'Which combination of angle and refractive index prevents the ray from emerging through the second face?',
  book: 'physics',
  controls: [rangeControl('angle','Prism apex',35,72,60,1,'°'),rangeControl('inc','Incidence from normal',20,72,48,1,'°'),rangeControl('n','Glass index at 550 nm',1.35,1.8,1.52,.01),
   choiceControl('beam','Light',['White','Single wavelength']),rangeControl('lambda','Selected wavelength',400,700,550,5,'nm')],
  paint: (ctx,s)=>{
    plate(ctx,'Prism optical bench','Angles are measured from the face normal.');
    const A=s.angle*Math.PI/180,h=213,half=h*Math.tan(A/2),tip=[354,95],left=[354-half,308],right=[354+half,308];
    const facet=ctx.createLinearGradient(left[0],104,right[0],310);
    facet.addColorStop(0,'#dbedf34d');facet.addColorStop(.43,'#76b9c42e');facet.addColorStop(.78,'#a5d4d83b');facet.addColorStop(1,'#e1f2ee64');
    poly(ctx,[tip,left,right],facet,'#c1d5d5',1.6);
    ctx.save();ctx.beginPath();ctx.moveTo(...tip);ctx.lineTo(...left);ctx.lineTo(...right);ctx.closePath();ctx.clip();
    line(ctx,tip[0]+1,tip[1]+5,left[0]+4,left[1]-3,'#ebfbff94',2);
    line(ctx,left[0]+4,left[1]-3,right[0]-4,right[1]-3,'#4f989f',2);ctx.restore();
    const enter=[354-half*.49,95+h*.49];
    const normal=A/2,incident=normal-s.inc*Math.PI/180;
    function faceNormal(p,dir){
      ctx.save();ctx.setLineDash([4,4]);line(ctx,p[0]-43*Math.cos(dir),p[1]-43*Math.sin(dir),p[0]+43*Math.cos(dir),p[1]+43*Math.sin(dir),'#d5d6cbac',1.4);ctx.restore();
    }
    faceNormal(enter,normal);
    line(ctx,enter[0]-185*Math.cos(incident),enter[1]-185*Math.sin(incident),...enter,s.beam?spectrumColour(s.lambda):pale,3);
    function trace(l,c){
      const n=s.n+.016*((550/l)**2-1),r=prismRay(s.angle,s.inc,n),ang=normal-r.r1;
      const t=Math.tan(A/2),d=(354+(enter[1]-95)*t-enter[0])/(Math.cos(ang)-Math.sin(ang)*t);
      const hit=[enter[0]+d*Math.cos(ang),enter[1]+d*Math.sin(ang)];
      if(l===430||s.beam)faceNormal(hit,-A/2);
      line(ctx,...enter,...hit,c,1.8);
      // Reflection at the right face must point downwards towards the base.
      const direction=r.internal?Math.PI-A-ang:r.e-A/2;
      let len=210;
      if(r.internal&&Math.sin(direction)>0)len=Math.min(len,(308-hit[1])/Math.sin(direction));
      line(ctx,...hit,hit[0]+len*Math.cos(direction),hit[1]+len*Math.sin(direction),c,2);
      return r;
    }
    if(!s.beam)for(const l of [430,470,510,570,610,670])trace(l,spectrumColour(l));
    const result=s.beam?trace(s.lambda,spectrumColour(s.lambda)):prismRay(s.angle,s.inc,s.n);
    return [['Reference wavelength',(s.beam?s.lambda:550)+' nm'],['First refraction',fmt(result.r1*180/Math.PI,1)+'°'],['Second face',result.internal?'Total internal reflection':'Transmitted'],['Deviation',result.internal?'—':fmt(result.delta,1)+'°']];}
});
