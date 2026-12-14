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
    assert.match(markup,/<h3>Your working \(optional\)<\/h3>/,lab.id);
    assert.match(markup,/Check a step or try different inputs on paper/,lab.id);
    assert.match(markup,/You don’t need to repeat the full solution/,lab.id);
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
