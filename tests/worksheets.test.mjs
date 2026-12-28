import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createContext, runInContext} from 'node:vm';

const read = path => readFileSync(new URL('../'+path, import.meta.url),'utf8');
const model = createContext({setupMoon() {}});
const sources = [];
for (const [,file] of read('scripts/build.mjs').matchAll(/'((?:shared\/(?:canvas|simulation)|nsw\/[\w-]+|labs\/[\w/-]+|working\/[\w-]+)\.js)'/g)) {
  if (file==='nsw/moon-phases.js') continue; // creates a canvas at load time
  sources.push(read('src/js/'+file));
}
runInContext(sources.join('\n'),model);
const {worksheets,nsw,stemLabs,rainfallData} = runInContext(`({
  worksheets,stemLabs,rainfallData,
  nsw:[...primaryLabs,...year7Experiments,...year8To10Experiments,...year10And11Experiments,...year12Experiments]
})`,model);

function steps(id,inputs) {
  const before = JSON.stringify(inputs);
  const rows = worksheets[id](inputs).filter(Boolean);
  assert.equal(JSON.stringify(inputs),before,id+' mutated the lesson');
  assert.ok(rows.length>0,id);
  for (const row of rows) {
    assert.ok(row[0] && row[1] && row.every(v=>typeof v==='string'),id);
    assert.doesNotMatch(row.join(' '),/NaN|undefined|Infinity|null|\[object/,id);
  }
  return rows;
}
function answer(id,inputs,label) {
  return steps(id,inputs).find(row=>row[0]===label)?.[2];
}

test('both catalogues and the index identify every science and mathematics worksheet',()=>{
  const observational = new Set(['outcrop-events','material-circuit-tester','virtual-microscope','rock-cycle','materials-test-bench']);
  const labs = [...nsw,...stemLabs];
  const eligible = labs.filter(l=>!observational.has(l.id));
  assert.deepEqual(Object.keys(worksheets).sort(),Array.from(eligible,l=>l.id).sort());
  const links = [...read('tasks/calculation-worksheets.md').matchAll(/index\.html#([\w-]+)/g)].map(m=>m[1]);
  assert.deepEqual(links.sort(),Object.keys(worksheets).sort());
  for (const lab of labs) {
    const available = eligible.includes(lab);
    assert.equal(model.worksheetMarkup(lab).includes('print-working'),available,lab.id);
    assert.equal(model.worksheetSearch(lab.id).includes('worksheet'),available,lab.id);
    assert.equal(model.worksheetLabel(lab.id).includes(lab.subject==='Mathematics'?'Worked solution':'Worked calculations'),available,lab.id);
  }
});

test('every primary and STEM worksheet handles control limits, choices and actions without changing state',()=>{
  for (const lab of [...nsw,...stemLabs].filter(l=>l.controls && worksheets[l.id])) {
    const initial = model.initialExperiment(lab);
    steps(lab.id,initial);
    for (const control of lab.controls) {
      for (const value of control.options?.keys() ?? [control.min,control.max]) {
        const s = model.initialExperiment(lab);
        s[control.key] = value;
        lab.changed?.(s,control.key);
        steps(lab.id,s);
      }
    }
    for (const [,action] of lab.actions||[]) {
      action(initial);
      steps(lab.id,initial);
    }
  }
});

test('trolley displacement depends on mass and starting motion, including at zero net force',()=>{
  const trial = {right:6,left:2,mass:2,speed:0,time:2};
  for (const [settings, expected] of [
    [{}, ['4 N','2 m/s²','4 m/s','4 m']],
    [{mass:4}, ['4 N','1 m/s²','2 m/s','2 m']],
    [{left:6}, ['0 N','0 m/s²','0 m/s','0 m']],
    [{left:6,speed:-3}, ['0 N','0 m/s²','-3 m/s','-6 m']],
    [{time:.05}, ['4 N','2 m/s²','0.1 m/s','0.0025 m']]
  ]) {
    assert.deepEqual(Array.from(steps('forces-and-motion',{...trial,...settings}),row=>row[2]),expected);
  }
});

test('reference calculations keep units, signed values and full intermediate precision',()=>{
  const forces = {right:2,left:6,mass:3,speed:0,time:1.5};
  assert.equal(answer('forces-and-motion',forces,'Velocity'),'-2 m/s');
  assert.equal(answer('forces-and-motion',forces,'Displacement'),'-1.5 m');
  assert.equal(answer('rainfall-evidence',{points:rainfallData},'Per decade'),'106.4 mm/decade');
  assert.equal(answer('pendulum-data-lab',{length:.5,matching:[1.4,1.44]},'Mean period'),'1.42 s');
  assert.equal(answer('limiting-reagent',{a:40,b:60,mixed:true},'Calcium carbonate'),'0.400 g');
  assert.equal(answer('tsunami-shoaling',{depth:4000,minutes:15},'Wavelength'),'178.3 km');
  assert.equal(answer('balance-a-lever',{leftForce:2,leftArm:30,rightForce:3,rightArm:20},'Net moment'),'0 N·m');
  assert.equal(answer('double-slit',{source:0,a:0,b:12,intervals:5,separation:.25,distance:1},'Wavelength'),'600.0 nm');
  assert.equal(answer('classroom-wall',{material:0,inside:20,outside:10,width:2,hours:2},'Energy'),'40 Wh');
  assert.equal(answer('catchment-after-rain',{rain:30,minutes:30,cover:0},'Runoff'),'13.5 L');
  assert.equal(answer('unit-crossing',{kind:0,reverse:1,v:10},'Convert'),'36 km/h');
});

test('hidden samples, pre-mix states and incomplete measurements stay hidden',()=>{
  const acid = {a:.1,v:25,ph:7,mystery:true,endpoint:null};
  assert.equal(answer('acid-base-titration',acid,'Acid amount'),undefined);
  assert.equal(answer('acid-base-titration',{...acid,endpoint:25},'Endpoint estimate'),'0.1 mol/L');
  assert.equal(answer('limiting-reagent',{a:40,b:60,mixed:false},'Calcium carbonate'),undefined);
  assert.equal(answer('unknown-density',{record:{}},'Density'),undefined);
  assert.equal(answer('unknown-density',{record:{start:40,end:60,mass:54},tare:12},'Density'),'2.70 g/cm³');
  assert.equal(answer('lens-image-bench',{object:10,lens:20,screen:45,focal:10},'Image distance'),undefined);
  assert.equal(answer('seismic-waves',{degrees:120},'P arrival'),undefined);
  assert.equal(answer('school-oval-quadrats',{cells:[0,1,2,3],reveal:0},'Population estimate'),'300 plants');
});

test('trial data are used directly, including repeated observations and previous loading',()=>{
  const s = {time:6,background:8,half:6,source:0,noise:1,trial:4};
  assert.equal(answer('half-life-from-counts',s,'Net observation'),(model.decaySeries(s)[6]-8)+' counts');
  assert.equal(answer('springs-and-elastic-limits',{force:0,peak:6,k:50},'Total extension'),'4 cm');
  const last = model.confidenceInterval([18,19,20,21,22],95);
  assert.equal(answer('confidence-intervals',{n:5,confidence:95,last,passed:8,count:10},'Coverage'),'80.0%');
  const fused = {closed:1,blown:true,a:6,b:12,source:6,wiring:1,limit:1};
  assert.equal(answer('circuit-service',fused,'Supply current'),'0 A');
  assert.equal(answer('circuit-service',fused,'Fuse voltage'),'6 V');
});

test('changing management after a season preserves the numbers that produced the current populations',()=>{
  const s = {year:0,grass:70,deer:25,wolves:4,restore:0,removal:0};
  const predicted = answer('reserve-network',s,'Next grazer index');
  model.reserveSeason(s);
  s.removal=6;
  assert.equal(answer('reserve-network',s,'grazer index'),predicted);
  model.reserveSeason(s);
  assert.equal(answer('reserve-network',s,'grazer index'),model.workNumber(s.deer));
});

test('calculations cover both open and closed circuits and signed meter readings',()=>{
  const series = {mode:'series',voltage:6,closed:true,terminals:[3,2]};
  assert.equal(answer('circuits-lab',series,'Probe voltage'),'-3 V');
  assert.equal(answer('circuits-lab',series,'Lamp power'),'0.75 W');
  assert.equal(answer('circuits-lab',{...series,mode:'parallel'},'Lamp power'),'3.00 W');
  assert.equal(answer('circuits-lab',{...series,closed:false},'Supply current'),'0.00 A');
  const parts = model.patchExample('parallel'), result = model.patchSettle(parts);
  const board = {parts,result,cell:0,selected:2,tool:'volts',probes:[3,8]};
  assert.equal(answer('circuit-builder',board,'A4 to B4'),(result.volts[3]-result.volts[8]).toFixed(2)+' V');
});

test('all 18 maths activities give worked steps and a conclusion for the study question',()=>{
  const maths = stemLabs.filter(lab=>lab.subject==='Mathematics');
  assert.equal(maths.length,18);
  for (const lab of maths) {
    const rows = steps(lab.id,model.initialExperiment(lab));
    assert.ok(rows.length>=3 && rows.some(row=>row[2]),lab.id);
    assert.equal(rows.at(-1)[0],'Conclusion',lab.id);
    assert.ok(model.worksheetMarkup(lab).includes(lab.question),lab.id);
  }
});

test('fractions, stock and fuel use the current quantities and retain exact results',()=>{
  assert.equal(answer('fraction-bench',{a:3,b:6,c:4,d:8},'Compare'),'3/6 = 4/8');
  assert.equal(answer('fraction-bench',{a:0,b:1,c:1,d:12},'Compare'),'0/1 < 1/12');
  assert.equal(answer('portion-counter',{n:15,d:6},'Simplify'),'2 1/2');
  assert.equal(answer('portion-counter',{n:0,d:5},'Simplify'),'0');
  const stock = {stock:302,take:47,h:0,t:0,sent:0};
  const rows = steps('depot-exchange',stock);
  assert.match(rows[2][0],/Exchange 100/);
  assert.match(rows[3][0],/Exchange 10/);
  assert.equal(answer('depot-exchange',stock,'After dispatch'),'255 items');
  assert.equal(answer('depot-exchange',{...stock,h:2,t:4,sent:1},'After dispatch'),'255 items');
  assert.equal(answer('range-planner',{route:0,rate:8,fuel:18},'Fuel balance'),'1.04 L left');
  assert.equal(answer('range-planner',{route:1,rate:10,fuel:5},'Fuel balance'),'14.4 L short');
});

test('algebra solutions distinguish equivalence from a single match and solve all challenges',()=>{
  const s = {a:3,b:2,k:3,c:6,x:-2};
  assert.equal(answer('expression-press',s,'Solve for equality'),'All x');
  assert.equal(answer('expression-press',{...s,c:5},'Solve for equality'),'No solution');
  assert.equal(answer('expression-press',{...s,k:5,c:5},'Solve for equality'),'x = 1/2');
  for (const [target,expected] of [[1,'(x + 2)(x + 3)'],[2,'(x + 3)(x − 4)'],[3,'(x + 3)(x − 3)']]) {
    const inputs = {target,p:-2,q:7,x:4};
    assert.equal(answer('factor-frame',inputs,'Evaluate'),'22');
    assert.equal(answer('factor-frame',inputs,'Challenge solution'),expected);
  }
  assert.equal(answer('parabola-bench',{a:1,b:-2,c:-2},'Turning point'),'(1, -3)');
  assert.equal(answer('parabola-bench',{a:-.75,b:.5,c:1},'Axis of symmetry'),'x = 1/3');
  assert.equal(answer('parabola-bench',{a:0,b:2,c:3},'Shape'),'Line');
  assert.equal(answer('parabola-bench',{a:0,b:0,c:3},'Shape'),'Constant');
  assert.equal(answer('function-translator',{family:2,a:-2,b:2,h:-1,k:3},'Image of (π/2, 1)'),'(-0.2146, 1)');
});

test('geometric solutions use the actual stacks, coordinates and scale factors',()=>{
  const stacks = {h:[0,1,0,1,3,1,4,0,1],row:2,col:0};
  assert.equal(answer('projection-workshop',stacks,'Front view'),'4, 3, 1');
  assert.equal(answer('projection-workshop',stacks,'Side view'),'1, 3, 4');
  const slope = {ax:4,ay:4,bx:-4,by:-2};
  assert.equal(answer('gradient-survey',slope,'Gradient'),'0.75');
  assert.equal(answer('gradient-survey',{...slope,bx:4},'Gradient'),'Undefined');
  assert.equal(answer('gradient-survey',{...slope,bx:4,by:4},'Gradient'),'Coincident points');
  assert.equal(answer('square-surfaces',{a:5,b:12},'Hypotenuse'),'13 u');
  assert.equal(answer('scale-print',{cx:1,cy:1,k:-2},'Image of (0, 2)'),'(3, -1)');
  assert.equal(answer('scale-print',{cx:1,cy:1,k:0},'Image area'),'0 square units');
  for(const angle of [0,65,90,170,270,360]) {
    assert.equal(answer('ellipse-string',{a:6,r:.65,angle},'Total string'),'12 u');
  }
});

test('statistics and chance solutions use the observed data and respect a hidden census',()=>{
  const data = [18,12,12,10,9,7,5,3,2];
  assert.equal(answer('dotplot-bench',{data},'Interquartile range'),'8');
  const s = {parts:8,favour:3,n:100,hits:39};
  for(const [rule,chance] of [[0,'37.5%'],[1,'14.0625%'],[2,'60.9375%']]) {
    assert.equal(answer('spinner-trials',{...s,rule},'Theoretical chance'),chance);
    assert.equal(answer('spinner-trials',{...s,rule},'Observed chance'),'39%');
  }
  const survey = {bias:0,n:5,sample:[4,8,12,16,20],show:0};
  assert.equal(answer('sampling-transect',survey,'Sample mean'),'12 units');
  assert.equal(answer('sampling-transect',survey,'Population mean'),undefined);
  assert.equal(answer('sampling-transect',{...survey,show:1},'Absolute error'),'1.5 units');
  assert.equal(answer('sampling-transect',{...survey,sample:[]},'Sample mean'),undefined);
});

test('the cable minimum holds for all 32 networks and fitted lines agree with both data sets',()=>{
  let best = Infinity;
  for(let mask=0;mask<32;mask++) {
    const laid = Array.from({length:5},(_,i)=>Boolean(mask & (1<<i)));
    const {length,count} = model.cableSurvey(laid);
    if(count===4) best = Math.min(length,best);
    assert.equal(answer('connect-field-stations',{laid,edge:0},'Installed length'),length+' m');
  }
  assert.equal(best,75);
  assert.equal(answer('connect-field-stations',{laid:[true,true,true,true,false],edge:3},'Check your layout'),'45 m extra');
  const line = {slope:2.4,intercept:1,outlier:0};
  assert.equal(answer('fit-a-line',line,'Predict at 6 s'),'15.4 L');
  assert.equal(answer('fit-a-line',line,'Root mean squared error'),'2.51 L');
  assert.equal(answer('fit-a-line',line,'Best slope'),'2.8619 L/s');
  assert.equal(answer('fit-a-line',{...line,outlier:1},'Best slope'),'1.67024 L/s');
});

test('practice space is explicitly optional in the shared on-screen and printed content',()=>{
  for (const lab of [...nsw,...stemLabs].filter(lab=>worksheets[lab.id])) {
    const markup = model.worksheetMarkup(lab);
    assert.match(markup,/<div class="worksheet-notes">/,lab.id);
    assert.ok(markup.includes('<span class="print-scope">On your printed worksheet (optional)</span>'), lab.id);
    assert.ok(markup.includes('<span class="paper-only">Your working (optional)</span>'), lab.id);
    if (lab.id === 'moon-phases') {
      assert.match(markup, /Sketch the Moon as it looks from Earth/);
      assert.match(markup, /Include extension maths \(cosine and modulo\)/);
      assert.doesNotMatch(markup, /try different inputs/);
    } else {
      assert.match(markup,/Check a step or try different inputs on paper/,lab.id);
      assert.match(markup,/You don’t need to repeat the full solution/,lab.id);
    }
  }
});

test('electricity worksheets are searchable and account for both lamps over one hour',()=>{
  const labs = [...nsw,...stemLabs].filter(lab=>worksheets[lab.id] && lab.keywords?.includes('electricity'));
  assert.deepEqual(labs.map(lab=>lab.id).sort(),['ac-generator','circuit-builder','circuit-service','circuits-lab','solar-panel-angle']);
  const s = {mode:'series',voltage:5,closed:true,terminals:[2,3]};
  assert.equal(answer('circuits-lab',s,'Energy in one hour'),'1.04167 Wh');
  const parallel = {...s,mode:'parallel'};
  assert.equal(answer('circuits-lab',parallel,'Energy in one hour'),'4.16667 Wh');
  assert.match(steps('circuits-lab',parallel).find(r=>r[0]==='Energy in one hour')[1],/15000 J/);
  assert.equal(answer('circuits-lab',{...s,closed:false},'Energy in one hour'),'0 Wh');
});

test('the circuit construction sheet adds parallel currents without double counting series loads',()=>{
  function check(parts,expected) {
    const result = model.patchSettle(parts);
    const board = {parts,result,cell:0,selected:1,probes:[],tool:'inspect'};
    assert.equal(model.patchSupplyBranches(parts,0).length,expected);
    const total = answer('circuit-builder',board,'Branch total');
    assert.equal(total,expected ? model.workNumber(Math.abs(result.amps[0]))+' A' : undefined);
  }
  const parallel = model.patchExample('parallel');
  check(parallel,2);
  const resistor = parallel.find(p=>p.kind==='resistor');
  [resistor.a,resistor.b] = [resistor.b,resistor.a];
  check(parallel,2);
  resistor.open = true;
  check(parallel,1);
  const series = model.patchExample('lamp');
  series[4] = model.patchPart('resistor',8,13,12);
  check(series,1);
  series[1].open = true;
  check(series,0);
});

test('fused circuit shows actual branch currents and load power separately from demand',()=>{
  const s = {closed:1,blown:false,source:6,a:6,b:12,wiring:1,limit:2};
  assert.equal(answer('circuit-service',s,'Load A'),'1 A');
  assert.equal(answer('circuit-service',s,'Load B'),'0.5 A');
  assert.equal(answer('circuit-service',s,'Branch total'),'1.5 A');
  assert.equal(answer('circuit-service',s,'Load power'),'9 W');
  assert.equal(answer('circuit-service',{...s,limit:1},'Load power'),'0 W');
  assert.equal(answer('circuit-service',{...s,closed:0},'Branch total'),'0 A');
  assert.equal(answer('circuit-service',{...s,wiring:0},'Load power'),'2 W');
});

// Check printed results separately from the lab readouts. A regex checks
// the explanation, including steps for which there is no numerical answer.
const verified = new Set();
function worked(id, settings, expected) {
  verified.add(id);
  test('working · '+id+' · '+Object.keys(expected).join(', '),()=>{
    const lab = [...nsw,...stemLabs].find(l=>l.id===id);
    const state = {...(lab.controls && model.initialExperiment(lab)), ...settings};
    const rows = steps(id,state);
    for (const [label,value] of Object.entries(expected)) {
      const row = rows.find(r=>r[0]===label);
      assert.ok(row,label);
      if (value instanceof RegExp) assert.match(row[1],value,label);
      else assert.equal(row[2],value,label);
    }
  });
}

worked('seedling-light-trial',{day:0},{'Reference leaf area':'12 cm²','Test plant growth':'0.0 cm²'});
worked('water-phase-window',{heat:16},{Melting:'0 °C','Liquid mass':'41.61677 g'});
worked('water-phase-window',{heat:302.9},{'Water vapour':'100 °C','Liquid mass':'0 g'});
worked('seed-flight',{height:3,kind:1,wind:2,travel:50},{'Full flight':'6 s','Height left':'1.5 m','Wind drift':'6 m'});
worked('dissolving-bench',{mass:25,volume:50,substance:0},{Dissolved:'18 g','Left over':'7 g'});
worked('pulse-recovery',{active:3,pace:1,elapsed:2},{'Heart rate':'123 beats/min','Breathing rate':'31 breaths/min'});
worked('moon-phases',{day:29.5*3/4},{'Cycle angle':'270°','Lit disc':'50%'});
worked('forces-and-motion',{right:2,left:6,speed:3,mass:2,time:2},{Velocity:'-1 m/s',Displacement:'2 m'});
worked('separate-a-mixture',{poured:.25,saltCollected:false,waterMl:100},{'Sand on paper':'2 g','Salt collected':'0 g'});
worked('pendulum-data-lab',{length:.5,matching:[1.41,1.43,1.42]},{Period:'1.42 s','Mean period':'1.42 s',Range:'0.02 s'});
worked('breathing-and-blood-flow',{exercise:true},{'Time per beat':'0.46154 s','Time per breath':'2.14286 s'});
worked('first-18-elements',{element:1,mass:2},{Protons:'1 proton',Neutrons:'1 neutron','Neutral atom':'1 electron'});
worked('circuits-lab',{voltage:6,mode:'parallel',terminals:[3,2],closed:true},{'Lamp network':'6 Ω','Probe voltage':'-6 V','Both lamps':'6 W','Energy in one hour':'6 Wh'});
{
  const parts=model.patchExample('lamp');
  // One 12 Ω lamp, battery resistance 0.2 Ω and six 0.01 Ω connections.
  worked('circuit-builder',{parts,result:model.patchSolve(parts),cell:0,selected:2,tool:'inspect',probes:[]},
    {'Battery A2–B2':'0.49 A','Branch total':'0.4894 A'});
}
worked('immune-memory',{day:7,memory:true,selected:'memory'},{'Repeat exposure':'1','Relative response':'87 / 100'});
worked('greenhouse-effect',{absorption:1},{'Surface emission':'476.35 W/m²','Infrared to space':'238.175 W/m²'});
worked('rainfall-evidence',{points:[[2010,1],[2011,4],[2012,2]]},{'Trend per year':'0.5 mm/yr','Per decade':'5.0 mm/decade'});
worked('reaction-rates',{temperature:20,crushed:false,elapsed:Math.log(2)/.044},{'Rate constant':'0.044 s⁻¹','Gas produced':'32.5 mL'});
worked('ripple-tank',{v:2.4,f:2,measuring:true,a:2.8,b:1.5},{'Predicted wavelength':'1.20 cm','Marker spacing':'1.30 cm'});
worked('natural-selection',{generation:0,history:[.3],rates:{light:.78,dark:.78}},{'Pale moths':'49.0%','Dark moths':'51.0%','Next generation':'0.3'});
worked('osmosis',{outside:500,progress:1},{'Equilibrium ratio':'0.6','Cell volume':'60%'});
worked('trolley-collisions',{massA:1,massB:1,velocityA:2,velocityB:-1,mode:'elastic',after:true},
  {'Final velocity A':'-1 m/s','Final velocity B':'2 m/s','Energy after':'2.50 J','Momentum after':'1 kg·m/s'});
worked('limiting-reagent',{a:60,b:40,mixed:true},{'1:1 reaction':'4 mmol','Calcium carbonate':'0.400 g'});
worked('seismic-waves',{degrees:45},{'Table fraction':'0.5','P arrival':'8.2 min','S arrival':'14.8 min'});
worked('seismic-waves',{degrees:120},{'Shadow zone':/no direct P or S/});
worked('cooling-models',{at:35,revealed:true,observed:28.3},{'Linear prediction':'3.4 °C','Absolute errors':'24.95 °C and 0.41433 °C'});
worked('pea-inheritance',{first:'Rr',second:'rr',outcomes:['Rr','Rr','rr','rr'],sample:{round:6,n:10}},
  {'Expected round':'50%','Observed round':'60%'});
worked('ac-generator',{turns:100,field:.4,rotation:2,angle:270},{'Flux per turn':'0 mWb','Induced emf':'-10.05 V'});
worked('acid-base-titration',{a:.1,v:25,ph:7},{'Net concentration':'0 mol/L','Water equilibrium':'1.0000 × 10⁻⁷ mol/L',pH:'7.00'});
worked('acid-base-titration',{a:.1,v:45,ph:model.titrationPH(.1,45)},{'Water equilibrium':/D − C/,pH:'12.46'});
worked('tsunami-shoaling',{depth:250,minutes:15},{'Wave height':'1.20 m',Wavelength:'44.6 km'});
worked('fair-trial',{design:{allocation:'random',effect:0,labels:'blinded'},result:{treatment:[47,49],control:[48,52]}},
  {'Focus drink':'48 pts',Comparison:'50 pts','Observed difference':'-2.0 pts'});
worked('confidence-intervals',{n:5,confidence:95,last:{low:20.01,high:22.01,mean:21.01,sd:Math.sqrt(5)/2.776445},passed:0,count:1},
  {'Latest interval':/misses 20 cm/,Coverage:'0.0%'});

worked('motion-graphs-track',{time:4},{Velocity:'-3 m/s',Displacement:'0 m'});
worked('float-or-sink',{block:1.2,liquid:1},{Weight:'1.18 N','Volume displaced':'100.0 cm³',Upthrust:'0.98 N'});
worked('solar-panel-angle',{tilt:55},{'Best tilt':'55°','Panel power':'256.0 W'});
worked('ph-dilution',{start:6,steps:6},{'Diluted acid':'9.9000 × 10⁻¹³ mol/L','Solution pH':'≈ 7.00'});
worked('paper-chromatography',{marks:[1,6,2,5]},{'Reference A':'0.20','Reference B':'0.80'});
worked('balance-a-lever',{rightForce:4},{'Left moment':'0.6 N·m','Net moment':'-0.2 N·m'});
worked('springs-and-elastic-limits',{peak:6,k:50,force:1},{'Elastic stretch':'2 cm','Permanent set':'4 cm','Total extension':'6 cm'});
worked('sound-in-a-resonance-tube',{marks:[21,63]},{Wavelength:'84 cm',Response:'100.0%','Measured speed':'336 m/s'});
worked('friction-sled',{time:3},{'Static limit':'4 N',Meter:'3 N'});
worked('erosion-trays',{minutes:30,weigh:1},{'Rain on 1 m²':'10 L',Runoff:'6.76667 L',Sediment:'10.82667 g',Balance:'13.33 g'});
worked('atom-ledger',{a:2,b:1,c:2},{'Mg atoms':'2 → 2 atoms','O atoms':'2 → 2 atoms'});
worked('flower-visit',{source:2,stage:3},{'Pollen received':'100%','Fruit set':'80%'});
worked('hidden-magnet',{x:2,y:0,polarity:1},{'Compass bearing':'270°'});
worked('starch-digestion',{time:10},{'First two minutes':'8 units','Remaining starch':'2.94 units','Average loss':'0.7057 units/min'});
worked('meiosis-gametes',{stage:2,pool:[2,2,2,2]},{'This division':'4 gametes','Pooled gametes':'8 gametes',Frequencies:'25% / 25% / 25% / 25%'});
worked('dynamic-equilibrium',{time:1,doseTime:1},{'Initial evolution':'2.09762 mmol/L','A after addition':'3.09762 mmol/L','Concentration of B':'0.90238 mmol/L'});
worked('double-slit',{b:-18,distance:1.5},{'Mean spacing':'3.6 mm',Wavelength:'600.0 nm'});
worked('catchment-after-rain',{},{Infiltration:'1 L',Storage:'0.5 L',Runoff:'13.5 L'});
worked('leaf-water-loss',{},{'Water uptake':'12 µL',Displacement:'6 mm','Check rate':'0.6 µL/min'});
worked('mix-hot-and-cold-water',{vessel:1,mixed:true},{Equilibrium:'37.8 °C','Heat lost':'9.29 kJ','Energy check':'9.29 kJ'});
worked('mix-hot-and-cold-water',{mixed:true,coldMass:175,hotMass:50,cold:35,hot:80},
  {Equilibrium:'45.0 °C','Heat lost':'7.32 kJ','Cold water gain':'7.32 kJ','Energy check':'7.32 kJ'});
worked('school-shade-survey',{revealed:true},{'Post shadow':'2 m','Similar triangles':'4 m'});
worked('half-life-from-counts',{time:12},{'Expected source':'40 counts','Expected total':'48 counts','Net observation':'40 counts'});
worked('unknown-density',{record:{mass:54,start:40,end:60},tare:12},{Volume:'20 cm³',Density:'2.70 g/cm³'});
worked('where-did-mass-go',{closed:0,progress:50},{Balance:'149.6 g','Gas outside':'0.4 g','Mass check':'150 g'});
worked('leaf-oxygen',{light:10,slope:.02},{'Net rate':'0 mg/L/min','After 10 minutes':'6 mg/L','Fit error':'0.02 mg/L/min'});
worked('sydney-seasons',{tilt:0},{'Sydney noon':'56.0°','Sydney daylight':'12.0 h','North daylight':'12.0 h'});
worked('classroom-wall',{width:4,hours:6},{Thickness:'0.04 m',Power:'10 W',Energy:'60 Wh'});
worked('freshwater-key',{order:[0,1]},{'Possible paths':'4 combinations','Distinct paths':'3 of 6'});
worked('school-oval-quadrats',{cells:[0,1,2,3],reveal:1},{Density:'3 plants/m²','Population estimate':'300 plants',Census:'328 plants'});
worked('plate-boundary-evidence',{start:-40,end:-20,pick:25},{'Along section':'59.7 km','Event depth':'43.0 km'});
worked('plate-boundary-evidence',{pick:100},{'Event depth':'110.0 km','End-to-end dip':'26.56505°'});
worked('lens-image-bench',{object:18,lens:24},{'Image distance':'-15 cm',Magnification:'2.5×','Image height':'5 cm'});
worked('lens-image-bench',{object:0,lens:20,focal:5},{'Image height':/outside the screen/});
worked('trapped-air',{volume:50},{Pressure:'200.0 kPa','Product check':'10000 kPa·mL'});

worked('fit-a-line',{}, {'Best slope':'2.8619 L/s','Best intercept':/961.6 ÷ 336/,'Square and add':'50.3 L²'});
worked('connect-field-stations',{laid:[true,true,true,false,false],edge:1},
  {'Installed length':'75 m','Reachable stations':'4 of 4','Selected change':'2 of 4'});
worked('fraction-bench',{a:9,b:2,c:0,d:8},{'Strip A':'100%',Compare:'2/2 > 0/8'});
worked('depot-exchange',{stock:100,take:99},{'Exchange 100':/Unpack one hundred/,'After dispatch':'1 item'});
worked('range-planner',{route:1,rate:8,fuel:10},{'Fuel needed':'15.52 L','Fuel balance':'5.52 L short'});
worked('projection-workshop',{h:[1,0,4,0,1,0,0,0,0]},{'Top view':'3 occupied','Front view':'1, 1, 4','Side view':'4, 1, 0'});
worked('expression-press',{k:4,c:5},{'Identity test':'Different expressions','Solve for equality':'x = 1'});
worked('portion-counter',{n:18,d:8},{Remainder:'2 pieces',Simplify:'2 1/4'});
worked('dotplot-bench',{data:[6,5,1,4,2,3,7,8,9]},{Median:'5','Lower quartile':'2.5','Upper quartile':'7.5',Range:'8'});
worked('spinner-trials',{rule:1,parts:2,favour:3},{'Both gold':'1','Theoretical chance':'100%'});
worked('spinner-trials',{rule:2,parts:4,favour:1,n:16,hits:8},{'At least one gold':'7/16','Expected successes':'7','Absolute gap':'6.25 percentage points'});
worked('factor-frame',{p:-3,q:3,x:2},{'Collect terms':'x² − 9',Evaluate:'-5','Expansion check':'-5'});
worked('gradient-survey',{ax:2,bx:-2,ay:1,by:4},{Gradient:'-0.75','Reverse the points':'-3/4'});
worked('square-surfaces',{a:3,b:4},{Pythagoras:'25 u²','Double both legs':'100 u²',Conclusion:'10 u'});
worked('scale-print',{k:-1.5},{'Image of (0, 2)':'(0, -3)','Area factor':'2.25×','Image area':'13.5 square units'});
worked('parabola-bench',{a:-.75,b:5,c:-5},{'Axis of symmetry':'x = 10/3','Turning point':'(3.33333, 3.33333)'});
worked('function-translator',{family:1,b:.5,a:-1,h:-1},{Substitute:'y = −(0.5(x + 1))² + 1','Image of (1, 1)':'(1, 0)'});
worked('ellipse-string',{a:5,r:.6,angle:0},{'Pin A to pencil':'9 u','Pin B to pencil':'1 u','Total string':'10 u'});
worked('sampling-transect',{sample:[1,1,1,1,5],n:5,show:1},{'Sample mean':'1.8 units','Population mean':'10.5 units','Absolute error':'8.7 units'});

worked('unit-crossing',{kind:3,v:1},{Convert:'0.45359 kg','Reverse check':/0.45359237 ÷ 1/});
worked('pond-watch',{temp:14,load:8,hour:4},{'Dissolved oxygen':'5.0 mg/L','Stress indicator':'Low'});
worked('shadow-alignment',{size:.85,offset:0,miss:0},{Coverage:'72.25%'});
worked('reserve-network',{restore:1,removal:6},{'Next vegetation index':'81.2','Next grazer index':'20.38077','Next predator index':'4.34'});
worked('orbit-release',{v:1},{'Ideal periapsis':'53.28513 km','Closest radius':'6371 km'});
worked('quake-headstart',{town:20,station:20,lag:20},{'Warning margin':'-17.61905 s'});
worked('padding-drop',{d:15},{'Kinetic energy':'18 J','Average force':'1200 N','Stopping time':'10.0 ms'});
worked('habitat-gases',{hour:12},{Production:'0.65 units/h',Respiration:'0.294 units/h','Next hour':'8.356 units'});
worked('stellar-fingerprint',{v:-1200},{'Fractional shift':'-0.004002769','First observed line':'408.6 nm','Peak wavelength':'508 nm'});
worked('seedling-window',{day:7,seeds:Array(18).fill(true)},{'Expected purple':'75%',Height:'6.0 cm','Observed purple':'100%'});
worked('parent-detective',{guess:1,results:[false,true,true,true,true]},{'Test cross':'50%','Five purple in a row':'3.125%','Observed purple':'80%'});
worked('coastal-carbon',{ppm:840},{pH:'7.86',Carbonate:'118.3 µmol/L','Saturation Ω':'1.88'});
worked('circuit-service',{closed:1,wiring:1,a:2,b:18,source:4.5,limit:2.5},{Resistance:'1.8 Ω','Current demand':'2.5 A','Branch total':'2.5 A','Load power':'11.25 W'});
worked('trait-plots',{trait:1,weed:0,pest:0,spray:1},{'Control yield':'55 index points','Trait yield':'98 index points',Difference:'43.0 index points'});
worked('prism-table',{angle:66,inc:31,n:1.42,lambda:540,beam:1},{'Second face':'1.0000005744','Internal reflection':/exceeds 1/});
worked('prism-table',{angle:56,inc:25,n:1.55},{'Second face':'0.9999958383',Deviation:'58.8°'});

test('every worksheet has a named reference calculation',()=>{
  assert.equal(verified.size,95);
  assert.deepEqual([...verified].sort(),Object.keys(worksheets).sort());
});

test('Moon worksheets only ask about B when the printout includes it', () => {
  const sheet = model.worksheetMarkup(nsw.find(lab => lab.id === 'moon-phases'));
  assert.match(sheet, /id="collect-b" type="button" hidden/);
  for (const [count, include] of [[0,true], [1,true], [1,false], [2,false]]) {
    const {question, task} = model.moonWorksheetPrompts(count, include, true);
    assert.ok(sheet.includes(question) && sheet.includes(task));
    assert.doesNotMatch(question + task, /\bB\b|both|two phases/);
  }
  const pair = model.moonWorksheetPrompts(2, true, true);
  assert.match(pair.question, /Use the positions of the Sun, Earth and Moon/);
  assert.match(pair.task, /Sketch both Moon positions.*bright in B/);
  assert.match(model.moonWorksheetPrompts(2, true, false).task, /between A and B/);
});

test('Moon printing offers independent options for the pair and the maths', () => {
  const moon = nsw.find(lab => lab.id === 'moon-phases');
  const sheet = model.worksheetMarkup(moon);
  assert.match(sheet, /id="print-pair" checked/);
  assert.match(sheet, /id="print-maths" checked/);
  assert.ok(!model.worksheetMarkup(nsw.find(lab => lab.id === 'forces-and-motion')).includes('print-maths'));
});

test('Moon worksheet identifies captures by exact day before rounding', () => {
  const pair = [{day: 7.375}, {day: 22.125}];
  const label = model.moonTrialLabel;
  assert.equal(label(7.375, pair), 'Current trial · First quarter · Day 7.4 · Matches A');
  assert.equal(label(22.125, pair), 'Current trial · Last quarter · Day 22.1 · Matches B');
  assert.equal(label(7.4, pair), 'Current trial · First quarter · Day 7.4 · A was saved at day 7.375. The current day is 7.4. Both display as 7.4.');
  assert.equal(label(7.375, [pair[0], pair[0]]), 'Current trial · First quarter · Day 7.4 · Matches A and B');
});

test('Moon rounding instructions appear only inside the calculation disclosure', () => {
  const sheet = model.worksheetMarkup(nsw.find(lab => lab.id === 'moon-phases'));
  const [intro, calculation] = sheet.split('<div id="calculation">');
  assert.doesNotMatch(intro, /Round only/);
  assert.match(calculation.split('</div>')[0], /Round only your final answer/);
});

test('Moon percentages reserve 0 and 100 for the actual events in all readings', () => {
  for (const [day, value] of [[0,'0%'], [0.1,'<1%'], [7.375,'50%'], [14.6,'>99%'],
    [14.75,'100%'], [14.8,'>99%'], [29.4,'<1%'], [29.5,'0%']]) {
    assert.equal(model.moonIllumination(day), value);
    assert.equal(answer('moon-phases', {day}, 'Lit disc'), value);
    assert.ok(model.moonCycleExplanation(day).includes('see ' + value + ' of'));
  }
});
