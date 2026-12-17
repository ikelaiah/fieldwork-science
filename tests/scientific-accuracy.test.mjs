import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createContext, runInContext} from 'node:vm';

// Run the same catalogue and calculations as the standalone build. A drawing
// sink lets us test the actual readout rows returned by paint, not pixel colours.
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const ink = new Proxy(() => ink, {get: (_, key) => key === 'width' ? 1 : ink});
const model = createContext({
  setupMoon() {}, document: ink, hasImage: () => false, galleryView: null,
  labPhotos: {}, stemPhotos: {}, expansionAssets: {}, labImage: null, trolleyImage: null,
  skyBackground: ink, sunDisc: ink, moonDisc: ink, earthDisc: ink, solarPhoto: null, photo: null
});
const sources = [];
for (const [,file] of read('scripts/build.mjs').matchAll(/'((?:shared\/(?:canvas|simulation)|nsw\/[\w-]+|labs\/[\w/-]+|working\/[\w-]+)\.js)'/g)) {
  if (file !== 'nsw/moon-phases.js') sources.push(read('src/js/' + file));
}
runInContext(sources.join('\n'),model);
const {labs, worksheets, rockProcesses, materials, rainfallData} = runInContext(`({
  labs:[...primaryLabs,...year7Experiments,...year8To10Experiments,...year10And11Experiments,...year12Experiments,...stemLabs],
  worksheets, rockProcesses, materials, rainfallData
})`, model);
const byId = new Map(labs.map(lab => [lab.id,lab]));
const covered = new Set();
function check(id, verify) {
  const lab = byId.get(id);
  assert.ok(lab && !covered.has(id), id);
  covered.add(id);
  test(id, () => {
    const state = values => ({...(lab.controls && model.initialExperiment(lab)), ...values});
    const readings = values => Object.fromEntries(lab.paint(ink,state(values)));
    const answers = values => Object.fromEntries(worksheets[id](state(values)).filter(Boolean).map(([label,,answer]) => [label,answer]));
    verify(readings, answers, lab, state);
  });
}
function near(value, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(value - expected) <= tolerance, `${value} differs from ${expected}`);
}
const {equal, deepEqual, ok, match} = assert;

test('scene descriptions give readable evidence for the initial model', () => {
  for (const lab of labs.filter(lab => lab.describe)) {
    const description = lab.describe(model.initialExperiment(lab));
    ok(description.trim(),lab.id);
    assert.doesNotMatch(description,/NaN|undefined|\[object Object\]/,lab.id);
  }
});

test('text alternatives honour hidden evidence and changes in the model', () => {
  const describe = (id,values) => {
    const lab = byId.get(id);
    return lab.describe({...model.initialExperiment(lab),...values});
  };
  equal(describe('atom-ledger',{show:1}), 'The atom counts are covered.');
  match(describe('sampling-transect',{show:0}),/Census hidden\.$/);
  match(describe('sampling-transect',{show:1,bias:0}),/Census, 24, 24, 24, 24, 24\./);
  const before = describe('projection-workshop',{});
  const after = describe('projection-workshop',{h:[1,1,0,1,2,1,0,0,1]});
  assert.notEqual(before,after);
  equal(before.split('Front')[1],after.split('Front')[1]);
  match(describe('meiosis-gametes',{stage:2,orientation:1,pool:[0,2,2,0]}),/capital A and lowercase b, 2/);
});

check('seedling-light-trial', readout => {
  equal(readout({day:0})['Test leaf area'], '12.0 cm²');
  equal(readout({day:10,shade:1})['Test leaf area'], '23.0 cm²');
  const equalLight = readout({day:10,shade:2});
  equal(equalLight['Test leaf area'],equalLight['Reference leaf area']);
});
check('water-phase-window', () => {
  for (const [q,t] of [[0,-10],[2.1,0],[10,0],[35.5,0],[56.4,50],[77.3,100],[190.1,100],[302.9,100]]) {
    const {solid,liquid,gas,temp}=model.waterPhaseAt(q);
    near(temp,t);
    near(solid+liquid+gas,1);
    near(100 * liquid, q === 10 ? 100*7.9/33.4 : q === 190.1 ? 50 : q >= 35.5 && q <= 77.3 ? 100 : 0);
  }
});
check('seed-flight', readout => {
  equal(readout({travel:100})['Distance downwind'],'2.40 m');
  equal(readout({travel:100,wind:0})['Distance downwind'],'0.00 m');
  equal(readout({travel:100,kind:1,height:3,wind:3})['Distance downwind'],'18.00 m');
});
check('dissolving-bench', r => {
  equal(r().Dissolved,'18 g');
  equal(r({volume:100}).Dissolved,'25 g');
  equal(r({substance:2}).Dissolved,'0 g');
});
check('material-circuit-tester', r => {
  for (let sample=0;sample<4;sample++) {
    equal(r({sample}).Lamp, sample < 2 ? 'Lit' : 'Off');
    equal(r({sample,closed:0}).Lamp,'Off');
  }
});
check('pulse-recovery', r => {
  equal(r({elapsed:0})['Heart rate'],'80 beats/min');
  equal(r({elapsed:2})['Breathing rate'],'31 breaths/min');
  ok(parseInt(r({elapsed:4})['Heart rate']) < parseInt(r({elapsed:3})['Heart rate']));
});
check('moon-phases', (_,answers) => {
  [0,50,100,50,0].forEach((percent,i) => equal(answers({day:i*29.5/4})['Lit disc'],percent+'%'));
});
check('forces-and-motion', (_,answers) => {
  const trial={mass:2,speed:0,right:6,left:2,time:2};
  equal(answers(trial).Displacement,'4 m');
  equal(answers({...trial,left:6,speed:-3}).Displacement,'-6 m');
});
check('virtual-microscope', () => {
  const structures=runInContext('cellStructures',model);
  deepEqual(Array.from(structures.plant,s=>s.name),['Cell wall','Chloroplasts']);
  deepEqual(Array.from(structures.animal,s=>s.name),['Cell boundary','Cytoplasm','Nucleus']);
});
check('separate-a-mixture', (_,answers) => {
  const state={waterMl:100,sandCollected:true,saltCollected:false};
  const filtered=model.mixtureContents(state,null);
  equal(filtered.receivedMl,100);
  equal(answers({...state,...filtered})['Sand on paper'],'8 g');
  equal(answers({...state,...filtered})['Salt collected'],'0 g');
  equal(answers({...state,...filtered,waterMl:0,saltCollected:true})['Salt collected'],'4 g');
});
check('pendulum-data-lab', () => {
  near(model.swingPeriod(.5),1.4185,.0001);
  near(model.swingPeriod(1)/model.swingPeriod(.25),2);
});
check('breathing-and-blood-flow', (_,answers) => {
  equal(answers({exercise:false})['Time per breath'],'5 s');
  near(parseFloat(answers({exercise:true})['Time per beat']),60/130,.00001);
});
check('first-18-elements', (_,answers) => {
  equal(answers({element:6,mass:13}).Neutrons,'7 neutrons');
  equal(answers({element:1,mass:1}).Neutrons,'0 neutrons');
});
check('rock-cycle', () => {
  const route = id => rockProcesses.find(p=>p.id===id);
  equal(route('heat').to,'metamorphic');
  equal(route('melt').to,'magma');
  equal(route('cool').to,'igneous');
  ok(!route('compact').from.includes('magma'));
});
check('circuits-lab', () => {
  const power=(mode,closed=true)=>model.circuitReadings({mode,voltage:5,closed,probe:'a'}).lampPower;
  near(power('parallel'),25/12);
  near(power('parallel'),4*power('series'));
  equal(power('parallel',false),0);
});
check('circuit-builder', () => {
  const parts=model.patchExample('parallel');
  const {amps}=model.patchSolve(parts);
  const current=kind=>amps[parts.findIndex(p=>p.kind===kind)];
  near(current('cell')+current('lamp')+current('resistor'),0);
  ok(current('lamp')>0);
});
check('immune-memory', () => {
  equal(model.responseLevel(4,'first'),0);
  equal(model.responseLevel(7,'memory'),87);
  equal(model.responseLevel(14,'first'),42);
});
check('materials-test-bench', () => {
  equal(materials.copper.test[0],'Conducts');
  equal(materials.plastic.test[0],'Insulates');
  deepEqual(Array.from(materials.salt.test),['Insulates','Dissolves','Conducts']);
});
check('greenhouse-effect', () => {
  near(model.energyBalance(0).surfaceTemperature,-18.57,.01);
  for (const a of [0,.77,1]) {
    const {direct,atmospheric}=model.energyBalance(a);
    near(direct+atmospheric,238.175);
  }
});
check('rainfall-evidence', () => {
  equal(rainfallData.length,31);
  near(model.displayMean(rainfallData.map(p=>p[1])),1216,.5);
  near(model.linearFit(rainfallData).slope*10,106.4,.05);
  near(model.linearFit([[1,3],[2,3],[3,3]]).slope,0);
});
check('reaction-rates', () => {
  const k=model.rateConstant(20,false);
  near(model.gasVolume(k,0),0);
  near(model.gasVolume(k,Math.log(2)/k),32.5);
  near(model.gasVolume(model.rateConstant(20,true),1e4),65);
});
check('ripple-tank', (_,answers) => {
  equal(answers({v:2.4,f:1})['Predicted wavelength'],'2.40 cm');
  equal(answers({v:2.4,f:2})['Predicted wavelength'],'1.20 cm');
});
check('natural-selection', () => {
  near(model.darkMothShare(.3),.51);
  near(model.nextMothGeneration(.3,'mixed'),.3);
  ok(model.nextMothGeneration(.3,'dark')>.3);
  ok(model.nextMothGeneration(.3,'pale')<.3);
});
check('osmosis', () => {
  for(const outside of [200,300,500]){
    near(model.cellVolumeRatio(outside,0),1);
    near(outside*model.cellVolumeRatio(outside,1),300);
  }
  equal(model.osmosisDirection(300),'No net flow');
});
check('trolley-collisions', () => {
  for(const mode of ['elastic','stick']) for(const velocityB of [0,-2.5]){
    const v=model.collisionResult({massA:1.5,massB:1,velocityA:2,velocityB,mode});
    near(v.afterP,3+velocityB);
    if(mode==='elastic') near(v.afterK,v.beforeK);
    else { near(v.afterA,v.afterB); ok(v.afterK<v.beforeK); }
  }
});
check('limiting-reagent', () => {
  near(model.reagentYield(40,60).mass,.40036);
  equal(model.reagentYield(50,50).limiting,'Exact ratio');
  near(model.reagentYield(60,40).mass,.40036);
});
check('seismic-waves', () => {
  const mantle=model.seismicArrivals(60);
  ok(mantle.p<mantle.s);
  equal(model.seismicArrivals(120).p,null);
  equal(model.seismicArrivals(155).s,null);
  ok(model.seismicArrivals(155).p>0);
});
check('cooling-models', () => {
  const {linear,curve}=model.coolingModels();
  near(linear(35),3.35);
  near(curve(35),27.89,.01);
  near(curve(1e4),22);
});
check('pea-inheritance', () => {
  const round=(a,b)=>model.peaCross(a,b).filter(s=>s.includes('R')).length;
  equal(round('Rr','Rr'),3);
  equal(round('rr','rr'),0);
  equal(round('RR','rr'),4);
});
check('ac-generator', () => {
  const at=angle=>model.generatorReadings(100,.4,2,angle);
  near(at(0).flux,.008);
  near(at(0).emf,0);
  near(at(90).emf,10.0531,.0001);
  near(at(270).emf,-at(90).emf);
});
check('acid-base-titration', () => {
  near(model.titrationPH(.1,0),1);
  near(model.titrationPH(.1,25),7);
  near(model.titrationPH(.1,50),12.523,.001);
});
check('tsunami-shoaling', () => {
  const deep=model.shoalingReadings(4000,15), shallow=model.shoalingReadings(250,15);
  near(deep.wavelength,178.28,.01);
  near(deep.speed,713,.5);
  near(shallow.speed,deep.speed/4);
  near(shallow.height,2*deep.height);
});
check('fair-trial', () => {
  const cohort=Array.from({length:40},(_,i)=>({ability:50+i%2,noise:0}));
  const outcome=model.trialOutcome(cohort,{allocation:'random',labels:'blinded',effect:0});
  equal(model.displayMean(outcome.treatment),model.displayMean(outcome.control));
  const biased=model.trialOutcome(cohort,{allocation:'selected',labels:'open',effect:0});
  equal(model.displayMean(biased.treatment)-model.displayMean(biased.control),5);
});
check('confidence-intervals', () => {
  const result=model.confidenceInterval([18,19,20,21,22],95);
  near(result.sd,Math.sqrt(2.5));
  near(result.high,21.963,.001);
  ok(result.covers);
  ok(!model.confidenceInterval([22,22,22,22,22],95).covers);
});

check('motion-graphs-track', r => {
  equal(r().Velocity,'0 m/s');
  equal(r({time:4}).Position,'0 m');
  equal(r({time:4}).Velocity,'-3 m/s');
});
check('float-or-sink', r => {
  equal(r()['Liquid displaced'],'80 cm³');
  equal(r({block:1}).Outcome,'Suspended');
  const sunk=model.buoyancyState(1.2,1);
  near(sunk.upthrust,.981);
  ok(sunk.weight>sunk.upthrust);
});
check('solar-panel-angle', () => {
  near(model.solarPower(800,35,55),256);
  near(model.solarPower(800,90,90),0);
});
check('fit-a-line', r => {
  equal(r()['Predicted volume at 6 s'],'15.4 L');
  near(model.linearFit(model.flowFitPoints(false)).slope,2.8619,.00001);
  near(model.linearFit(model.flowFitPoints(true)).slope,1.67024,.00001);
});
check('ph-dilution', () => {
  near(model.dilutionPH(3,1),4,.00001);
  const diluted=model.dilutionPH(6,6);
  ok(diluted>6.999 && diluted<7);
});
check('paper-chromatography', r => {
  equal(r()['Cursor Rf'],'0.50');
  equal(r({cursor:7})['Cursor Rf'],'Above front');
  equal(r({marks:[0,6,3,4.7]})['Marked Rf A / B'],'0.50 / 0.78');
});
check('balance-a-lever', r => {
  equal(r().Beam,'Balanced');
  equal(r({rightArm:30}).Beam,'Right side falls');
  equal(r({leftForce:4}).Beam,'Left side falls');
});
check('springs-and-elastic-limits', r => {
  equal(r().Extension,'4 cm');
  equal(r({peak:6,force:0}).Extension,'4 cm');
  equal(r({peak:4,force:0}).Extension,'0 cm');
});
check('sound-in-a-resonance-tube', (r,_,lab,state) => {
  const s=state(), mark=lab.actions[0][1];
  mark(s); mark(s);
  equal(r(s)['Measured speed'],'—');
  s.length=63; mark(s);
  equal(r(s)['Measured speed'],'336 m/s');
  near(model.tubeResponse(.63,400,336),1);
  ok(model.tubeResponse(.42,400,336)<.05);
});
check('friction-sled', r => {
  equal(r().Meter,'0 N');
  equal(r({time:2}).Meter,'4 N');
  equal(r({time:3}).Meter,'3 N');
});
check('erosion-trays', (_,answers,lab,state) => {
  const bare=model.erosionTrial(state({minutes:30}));
  near(bare.rain,10);
  near(bare.filter-bare.sediment,2.5);
  ok(model.erosionTrial(state({minutes:30,cover:1})).sediment<bare.sediment);
  near(model.erosionTrial(state()).runoff,0);
});
check('atom-ledger', r => {
  equal(r().Ledger,'Unequal counts');
  for(const [reaction,a,b,c] of [[0,2,1,2],[1,2,1,2],[2,4,3,2]]) equal(r({reaction,a,b,c}).Ledger,'Balanced');
});
check('flower-visit', r => {
  equal(r({source:1,stage:3})['Stigmas with pollen'],'10 / 10');
  equal(r({source:1,stage:3})['Fruit set'],'0 / 10');
  equal(r({source:2,stage:3})['Fruit set'],'8 / 10');
});
check('hidden-magnet', r => {
  equal(r({x:2,y:0,polarity:0})['Bearing from north'],'90°');
  equal(r({x:2,y:0,polarity:1})['Bearing from north'],'270°');
  equal(r({x:0,y:0})['Bearing from north'],'Covered');
});
check('starch-digestion', r => {
  equal(r({time:2}).Starch,'8.00 units');
  equal(r({time:2,enzyme:0}).Starch,'10.00 units');
  near(model.starchReading({enzyme:1,temp:1,time:10}),8/Math.E);
});
check('outcrop-events', r => {
  for(const drop of [.18,.21]){
    near(model.outcropShift(0,drop),-drop);
    near(model.outcropShift(1,drop),0);
  }
  equal(r({section:2,checked:true,answer:2,evidence:2}).Interpretation,'Supported');
});
check('meiosis-gametes', () => {
  equal(model.divisionProducts(0).join(' '),'AB AB ab ab');
  equal(model.divisionProducts(1).join(' '),'Ab Ab aB aB');
});
check('dynamic-equilibrium', () => {
  const v=(time,doseTime=null)=>model.reversibleReading({time,doseTime});
  near(v(0).forward,1.2);
  near(v(20,20).a-v(20).a,1);
  near(v(40,10).a+v(40,10).b,4);
  near(v(40,10).forward,v(40,10).reverse,1e-7);
});
check('double-slit', (r,answers) => {
  equal(r()['Estimated λ'],'600 nm');
  equal(r({distance:1.5,b:18})['Estimated λ'],'600 nm');
  equal(r({b:0})['Estimated λ'],'—');
  equal(model.slitReading({a:0,b:0,source:0,distance:1,separation:.25,intervals:5}).estimate,null);
  ok(!('Wavelength' in answers({b:0})));
  near(model.fringeIntensity(1.2,2.4),0);
});

check('catchment-after-rain', (_,a,l,state) => {
  equal(model.catchmentBudget(state()).runoff,13.5);
  // All three surfaces must reach measurable runoff during the same storm.
  const onset = [0,1,2].map(cover => Array.from({length:31},(_,i)=>i)
    .find(minutes=>model.catchmentBudget(state({cover,minutes,rain:40})).runoff > 0.005));
  deepEqual(onset,[1,5,21]);
  for(const cover of [0,1,2]) for(const minutes of [0,10,30,60]){
    const b=model.catchmentBudget(state({cover,minutes}));
    near(b.infiltrated+b.stored+b.runoff,minutes/2);
    ok(b.runoff>=0);
  }
});
check('leaf-water-loss', (_,a,l,state) => {
  const p=model.potometerTrial(state());
  near(p.rate,.6);
  near(p.distance,6);
  near(p.volume,p.distance*2);
  near(model.potometerTrial(state({humidity:100})).rate,0);
});
check('mix-hot-and-cold-water', (r,a,l,state) => {
  equal(r({mixed:true}).Equilibrium,'40 °C');
  equal(model.mixingTrial(state()).lost,8360);
  const b=model.mixingTrial(state({vessel:1}));
  near(b.cup,105*(b.final-20));
  near(b.lost,b.gained+b.cup);
  ok(b.final<40);
});
check('school-shade-survey', r => {
  near(model.shadeLength(2,45),2);
  near(model.shadeLength(2,30),2*Math.sqrt(3));
  equal(r({revealed:true})['Flagpole height'],'4 m');
});
check('connect-field-stations', () => {
  const networks=Array.from({length:32},(_,mask)=>model.cableSurvey(
    Array.from({length:5},(_,i)=>!!(mask & (1<<i)))));
  equal(networks[7].count,4);
  equal(Math.min(...networks.filter(b=>b.count===4).map(b=>b.length)),75);
});
check('half-life-from-counts', (_,a,l,state) => {
  const totals=model.decaySeries(state());
  deepEqual([totals[0],totals[6],totals[12]],[168,88,48]);
  ok(model.decaySeries(state({source:1})).every(v=>v===8));
});
check('unknown-density', (_,a,l,state) => {
  for(const [sample,density] of [2.70,7.87,8.96].entries()) for(const size of [0,1,2]){
    const s=state({sample,size});
    l.actions[0][1](s);
    for(s.place of [0,1,2]) l.actions[1][1](s);
    near(s.record.mass/(s.record.end-s.record.start),density,.005);
  }
});
check('where-did-mass-go', () => {
  near(model.massBudget(0,100).balance,149.2);
  for(const closed of [0,1]) for(const t of [0,50,100]){
    const b=model.massBudget(closed,t);
    near(b.produced,b.retained+b.escaped);
    near(b.balance+b.escaped,150);
    if(closed) near(b.balance,150);
  }
});
check('leaf-oxygen', () => {
  near(model.leafRate(0),-.02);
  near(model.leafRate(10),0);
  near(model.leafRate(100),.06);
});
check('sydney-seasons', r => {
  equal(r({tilt:0})['Sydney daylight'],'12.0 h');
  equal(r()['Sydney noon'],'79.4°');
  equal(r()['Sydney daylight'],'14.3 h');
  equal(r()['North daylight'],'9.7 h');
});
check('classroom-wall', r => {
  equal(r()['Heater power'],'20 W');
  equal(r({width:2,hours:6})['Energy supplied'],'120 Wh');
  equal(r({width:4,hours:6})['Energy supplied'],'60 Wh');
});
check('freshwater-key', () => {
  const path=[[0,1],[2,0],[3,0]];
  equal(model.matchesBugPath(path).length,2);
  equal(model.matchesBugPath([...path,[4,1]])[0].name,'Damselfly nymph');
  for(const bug of model.matchesBugPath([])){
    equal(model.matchesBugPath(bug.traits.map((v,i)=>[i,v])).length,1);
  }
});
check('school-oval-quadrats', (r,a,l,state) => {
  const s=state({reveal:1});
  for(const cell of [0,1,1,2,3]) model.recordQuadrat(s,cell);
  equal(r(s)['Sample count'],'12 plants / 4 m²');
  equal(r(s)['Estimated total'],'300 plants');
  equal(r(s).Census,'328 plants');
});
check('plate-boundary-evidence', (_,a,l,state) => {
  const events=model.sectionEvents(state());
  equal(events.length,11);
  near(events[0].depth,10);
  near(events.at(-1).depth,110);
  near(events.at(-1).along,200);
  ok(model.sectionEvents(state({start:-20,end:20})).every(e=>Math.abs(e.offset)<=9));
});
check('lens-image-bench', (_,a,l,state) => {
  const real=model.lensReading(10,30),virtual=model.lensReading(10,5);
  near(real.image,15);
  near(real.magnification,-.5);
  ok(model.railReading(state({screen:45})).sharp);
  ok(model.railReading(state({lens:27,object:7,screen:47})).sharp);
  ok(model.railReading(state({lens:27,object:18,screen:47})).image<0);
  equal(model.lensReading(10,10).image,Infinity);
  near(virtual.image,-10);
  near(virtual.magnification,2);
});
check('trapped-air', () => {
  for(const v of [50,75,100]) near(model.airPressure(v)*v,10000);
});

check('fraction-bench', r => {
  equal(r().Comparison,'Equal');
  equal(r({a:2,b:3,c:3,d:5}).Comparison,'A is larger');
  equal(r({a:0}).Comparison,'B is larger');
});
check('depot-exchange', (r,a,l,state) => {
  const [[,hundred],[,ten],[,send]]=l.actions;
  const s=state();
  send(s);
  equal(s.sent,0);
  hundred(s); ten(s); send(s);
  equal(r(s)['Stock remaining'],'255');
  // Even after every available exchange the order must still be possible.
  const t=state({stock:100,take:99});
  hundred(t); ten(t); ten(t);
  equal(t.t,1);
  ok(!('Exchange 100' in a(t)));
  send(t);
  equal(r(t)['Stock remaining'],'1');
});
check('range-planner', (r,a) => {
  equal(r({route:1,fuel:18})['Fuel balance'],'2.48 L');
  equal(r({route:1,fuel:15})['Fuel balance'],'-0.52 L');
  equal(r()['Fuel balance'],'1.04 L');
  equal(r({rate:8.5})['Fuel balance'],'-0.02 L');
  equal(a({rate:8.5})['Fuel balance'],'0.02 L short');
  equal(r({route:2,rate:4.5,fuel:10})['Fuel balance'],'0.01 L');
});
check('projection-workshop', (r,a,l,state) => {
  const s=state({row:0,col:0});
  const before=a(s);
  model.blockEdit(s,1);
  const after=a(s);
  for(const key of ['Front view','Side view']) equal(before[key],after[key]);
  equal(after['Top view'],'6 occupied');
  equal(r(s).Blocks,'7');
  equal(r().Blocks,'6');
  equal(a()['Top view'],'5 occupied');
  const rows=a({h:[0,0,4,0,1,0,0,0,0]});
  equal(rows['Front view'],'0, 1, 4');
  equal(rows['Side view'],'4, 1, 0');
});
check('expression-press', r => {
  const samePoint=r({k:4,c:5});
  equal(samePoint['Grouped value'],samePoint['Proposed value']);
  equal(samePoint['All x?'],'Different expressions');
  equal(r({b:-2,c:-6})['All x?'],'Equivalent');
});
check('portion-counter', r => {
  equal(r()['Whole trays'],'2');
  equal(r()['Left over'],'3 / 4');
  equal(r({n:20,d:2})['Whole trays'],'10');
});
check('dotplot-bench', r => {
  equal(r().Median,'9');
  equal(r().Quartiles,'4 and 12');
  equal(r({data:[9,1,8,2,7,3,6,4,5]}).Quartiles,'2.5 and 7.5');
});
check('spinner-trials', r => {
  equal(r().Expected,'37.5%');
  for(const [rule,p] of ['50%','25%','75%'].entries()){
    equal(r({rule,favour:4}).Expected,p);
    equal(r({rule,favour:0}).Expected,'0%');
    equal(r({rule,favour:8}).Expected,'100%');
  }
});
check('factor-frame', r => {
  equal(r({p:1,q:4})['Linear coefficient b'],r({p:2,q:3})['Linear coefficient b']);
  assert.notEqual(r({p:1,q:4})['Constant c'],r({p:2,q:3})['Constant c']);
  equal(r()['Value at x = 5'],'56');
  const v=r({p:3,q:-4,target:2});
  equal(v['Linear coefficient b'],'-1');
  equal(v['Constant c'],'-12');
  equal(v['Factor challenge'],'Matched both coefficients');
});
check('gradient-survey', r => {
  equal(r().Slope,'0.75');
  equal(r({bx:-4}).Slope,'Undefined');
  equal(r({bx:-4,by:-2}).Slope,'Coincident points');
});
check('square-surfaces', r => {
  equal(r().Hypotenuse,'5 u');
  equal(r({a:12,b:5})['Hypotenuse square'],'169 u²');
});
check('scale-print', r => {
  const v=r({cx:1,cy:1,k:-2});
  equal(v['Image of (0, 2)'],'(3, -1)');
  equal(v['Area factor'],'4');
  equal(r({k:0})['Area factor'],'0');
});
check('parabola-bench', r => {
  equal(r()['Turning point'],'(1, -3)');
  equal(r({a:0}).Shape,'Line');
  equal(r({a:0,b:0}).Shape,'Constant');
});
check('function-translator', (r,a) => {
  const s={a:-2,b:2,h:1,k:-1,family:1};
  equal(r(s)['Horizontal scale'],'0.5×');
  equal(a(s)['Image of (1, 1)'],'(1.5, -3)');
  equal(a({...s,a:0})['Image of (1, 1)'],'(1.5, -1)');
});
check('ellipse-string', r => {
  for(const angle of [0,45,90,215,360]) equal(r({angle}).Sum,'12');
  equal(r({r:1})['Pin separation'],'0');
  equal(r({a:5,r:.6,angle:0})['Pin A to pencil'],'9');
});
check('sampling-transect', r => {
  equal(r({show:1})['Population mean'],'10.5');
  equal(r({sample:[1,1,1,1,5]})['Sample mean'],'1.8');
});
check('unit-crossing', r => {
  equal(r().Converted,'10 m/s');
  equal(r({reverse:1,v:10}).Converted,'36 km/h');
  equal(r({kind:1,v:1}).Converted,'1.60934 km');
  equal(r({kind:2,v:.5}).Converted,'500 mL');
  equal(r({kind:3,v:1}).Converted,'0.45359 kg');
  equal(r({kind:4,v:1}).Converted,'1,000 kg/m³');
});

check('pond-watch', (r,a,l,state) => {
  const s=state({temp:14,load:8,hour:4});
  ok(model.pondAt(s,4).oxygen<model.pondAt(s,14).oxygen);
  equal(r(s)['Dissolved oxygen'],'5.0 mg/L');
  equal(r(s)['Oxygen stress indicator'],'Low');
  equal(a(s)['Stress indicator'],'Low');
  equal(model.pondStress(2.9),'High');
  equal(model.pondStress(3),'Elevated');
});
check('shadow-alignment', (r,a) => {
  const s={size:.85,offset:0,miss:0};
  equal(r(s).Alignment,'Annular');
  equal(r(s)['Disc area covered'],'72.25%');
  equal(a(s).Coverage,'72.25%');
  equal(r({...s,size:1.02}).Alignment,'Total');
  equal(r({mode:1,offset:4}).Alignment,'Clear');
  near(model.discOverlap(1,1,1),2*Math.PI/3-Math.sqrt(3)/2);
});
check('reserve-network', (_,a,l,state) => {
  const s=state();
  model.reserveSeason(s);
  near(s.grass,78.2);
  near(s.deer,26.38076923,1e-7);
  near(s.wolves,4.34);
  const t=state({restore:1,removal:6});
  model.reserveSeason(t);
  near(t.grass-s.grass,3);
  near(s.deer-t.deer,6);
  near(t.wolves,s.wolves);
});
check('orbit-release', (r,a) => {
  equal(r({v:7.79}).Path,'Surface intercept');
  equal(r({v:7.84}).Path,'Near-circular orbit');
  equal(r({v:11.08}).Path,'Bound orbit');
  equal(r({v:11.09}).Path,'Escape trajectory');
  equal(a()['Escape speed'],'11.0823 km/s');
  equal(r({body:1,v:1.62}).Path,'Near-circular orbit');
  equal(r({body:1,v:2.3}).Path,'Escape trajectory');
});
check('quake-headstart', r => {
  equal(r({station:60,lag:18})['Warning margin'],'0.6 s');
  equal(r({station:65,lag:18})['Warning margin'],'-0.3 s');
  equal(r()['Warning margin'],'22.2 s');
  equal(r({station:60})['Warning margin'],'15.6 s');
  equal(r({station:20,town:20,lag:20})['Warning margin'],'-17.6 s');
});
check('padding-drop', (r,a,lab) => {
  const compression=lab.controls.find(c=>c.key==='d');
  ok(compression.min<=10 && compression.max>=40);
  equal(r({v:3,d:10})['Average force'],r({v:6,d:40})['Average force']);
  equal(r({v:6,d:10})['Average force'],'7,200 N');
  equal(r()['Initial energy'],'18 J');
  equal(r({d:15})['Average force'],'1,200 N');
  equal(r({d:30})['Average force'],'600 N');
  equal(r({d:30})['Stopping time'],'20 ms');
});
check('habitat-gases', (r,a,l,state) => {
  const s=state({hour:12});
  model.habitatStep(s);
  near(s.oxygen,8+.65-.294);
  Object.assign(s,{hour:23,oxygen:.1});
  model.habitatStep(s);
  equal(s.hour,0);
  near(s.oxygen,0);
  equal(r(s)['Hourly net'],'0 units/h');
  equal(a(s)['Hourly change'],'0 units/h');
});
check('stellar-fingerprint', r => {
  equal(r({v:0})['Observed line'],'410.2 nm');
  equal(r()['Observed line'],'411.8 nm');
  equal(r({v:-1200})['Observed line'],'408.6 nm');
  equal(r()['Continuum peak'],'508 nm');
  equal(r({temp:11400})['Continuum peak'],'254 nm');
});
check('seedling-window', r => {
  equal(r()['Expected purple'],'75%');
  equal(r({a:2,b:2})['Expected purple'],'0%');
  equal(r({a:0,b:2})['Expected purple'],'100%');
  equal(r({day:3,seeds:Array(18).fill(true)})['Purple in tray'],'18 of 18');
  ok(parseFloat(r({day:7,light:1}).Height)>parseFloat(r({day:7,light:.5}).Height));
});
check('parent-detective', (r,a) => {
  equal(r({parent:1,revealed:false}).Parent,'Unknown');
  match(r({parent:1,revealed:true}).Parent,/one capital/);
  match(r({parent:0,revealed:true}).Parent,/two capitals/);
  equal(a({guess:1})['Five purple in a row'],'3.125%');
  equal(a({guess:0})['Five purple in a row'],'100%');
  equal(r({results:[true,true,false]}).Green,'1');
});
check('coastal-carbon', r => {
  equal(r().pH,'8.12');
  equal(r()['Aragonite saturation Ω'],'3.18');
  for(const alk of [1.7,2.3,3]){
    let previous;
    for(const ppm of [180,420,840,1200]){
      const v=model.carbonWater(ppm,alk),h=10**(-v.ph);
      near(v.bicarbonate+2*v.carbonate+1e6*(1e-14/h-h),1000*alk);
      if(previous)ok(v.ph<previous.ph && v.carbonate<previous.carbonate);
      previous=v;
    }
  }
});
check('circuit-service', (r,a,l,state) => {
  const s=state({closed:1});
  near(model.circuitNet(s).current,1/3);
  equal(r({...s,wiring:1,limit:1}).Fuse,'Blown');
  const exact={...s,wiring:1,a:2,b:18,source:4.5,limit:2.5};
  equal(r(exact).Fuse,'Intact');
  equal(a(exact)['Supply current'],'2.5 A');
  for(let a=2;a<=24;a++)for(let b=2;b<=24;b++)for(let limit=.5;limit<=5;limit+=.5){
    const source=limit*a*b/(a+b);
    if(source>=1 && source<=12 && Number.isInteger(2*source)){
      equal(model.circuitNet({closed:1,wiring:1,a,b,limit,source}).current,limit);
    }
  }
});
check('trait-plots', r => {
  equal(r().Difference,'16.2');
  equal(r({pest:0}).Difference,'0');
  equal(r({trait:1,spray:0}).Difference,'0');
  equal(r({trait:1,spray:1,weed:0,pest:0}).Difference,'43');
});
check('prism-table', r => {
  equal(r({inc:20,n:1.52,beam:1,lambda:550})['Second face'],'Total internal reflection');
  equal(r({inc:50,n:1.52,beam:1,lambda:550})['Second face'],'Transmitted');
  equal(r({inc:20,n:1.35,beam:1,lambda:550})['Second face'],'Transmitted');
  const v=model.prismRay(60,48,1.52);
  near(1.52*Math.sin(v.r1),Math.sin(48*Math.PI/180));
  near(v.r1+v.r2,Math.PI/3);
  near(Math.sin(v.e),1.52*Math.sin(v.r2));
  equal(r().Deviation,'39°');
  equal(r({angle:72,n:1.8,inc:20,lambda:400,beam:1})['Second face'],'Total internal reflection');
});

test('each of the 100 catalogue entries has one named reference check', () => {
  equal(labs.length,100);
  equal(covered.size,100);
  for(const lab of labs)ok(covered.has(lab.id),lab.id);
});

test('water inset keeps all molecules separated and inside the magnifier', () => {
  for(let q=0;q<=305;q++){
    const dots=model.waterParticlePositions(q);
    equal(dots.length,36);
    dots.forEach(([x,y],i)=>{
      ok(Math.hypot(x-500,y-211)<112,'outside at '+q);
      for(let j=0;j<i;j++)ok(Math.hypot(x-dots[j][0],y-dots[j][1])>10.7,'overlap at '+q);
    });
  }
});

test('solute counts per unit area converge at equilibrium in a cell section', () => {
  for(let concentration=200;concentration<=500;concentration+=10){
    const {radius,edge,insideCount,outsideCount}=model.osmosisSection(concentration,1);
    near((radius/91)**3,300/concentration);
    const inside=radius**2, outside=edge**2-inside;
    near(insideCount/inside,outsideCount/outside,.5/inside+.5/outside);
    const start=model.osmosisSection(concentration,0);
    equal(start.insideCount,24);
    near(start.outsideCount/(edge**2-91**2),24/91**2*concentration/300,.5/(edge**2-91**2));
  }
});

test('cutaway and section paths stay in the correct layers at every station', () => {
  for(let angle=10;angle<=180;angle++){
    const {p,s}=model.seismicArrivals(angle);
    equal(p===null,angle>103&&angle<142);
    equal(s===null,angle>103);
    for(const [time,shear] of [[p,false],[s,true]]){
      if(time===null)continue;
      const point=t=>model.seismicPoint(angle,t,shear);
      near(point(0)[0],0);near(point(0)[1],1);
      near(point(1)[0],Math.sin(angle*Math.PI/180));near(point(1)[1],Math.cos(angle*Math.PI/180));
      let minimum=1;
      for(let i=0;i<=240;i++){
        const r=Math.hypot(...point(i/240));
        ok(r<=1+1e-10);
        minimum=Math.min(r,minimum);
      }
      if(angle<=103)ok(minimum>.546);
      else {
        ok(minimum<.546);
        near(Math.hypot(...point(.25)),.546);
        near(Math.hypot(...point(.75)),.546);
        if(angle===180)near(minimum,0);
      }
    }
  }
});

test('lens edge rays give the stated blur diameter and signed image height', () => {
  for(const object of [2,6,8,10,15,30,40])for(const f of [5,7,10,15]){
    const {image,magnification}=model.lensReading(f,object);
    const hit=(y,d)=>model.lensScreenHeight(y,object,d,f);
    for(const d of [2,15,56,60]){
      near(Math.abs(hit(1,d)-hit(-1,d)),2*Math.abs(1-d/image));
      near((hit(1,d)+hit(-1,d))/2,-2*d/object);
    }
    if(Number.isFinite(image))for(const y of [-1,1])near(hit(y,image),2*magnification);
  }
});

test('square coordinates and the drag inverse agree for all survey points', () => {
  for(const limit of [8,12]){
    const g=model.coordinateAxes(ink,limit);
    near(g.x(1)-g.x(0),g.y(0)-g.y(1));
    if(limit===8)for(let x=-8;x<=8;x++)for(let y=-8;y<=8;y++){
      const state={pin:'a'};
      byId.get('gradient-survey').gesture.move(state,g.x(x),g.y(y),false);
      equal(state.ax,x);equal(state.ay,y);
    }
  }
});

test('transect drag reads northing with the same distance scale as easting', () => {
  const {gesture}=byId.get('plate-boundary-evidence');
  for(let n=-40;n<=40;n+=10){
    const state={};
    gesture.move(state,32,235-n*274/200,true);
    gesture.move(state,306,235+n*274/200,true);
    equal(state.start,n);equal(state.end,n===0?0:-n);
  }
});

test('all nine coincident observations remain separately selectable', () => {
  const lab=byId.get('dotplot-bench');
  const dots=[];
  const ctx=new Proxy({arc:(x,y)=>dots.push([x,y])},{get:(obj,k)=>obj[k]??ink});
  const state={data:Array(9).fill(9),index:1};
  lab.paint(ctx,state);
  equal(dots.length,9);
  const [left,top,width,height]=lab.gesture.bounds;
  dots.forEach(([x,y],i)=>{
    ok(left<=x&&x<=left+width&&top<=y&&y<=top+height);
    lab.gesture.move(state,x,y,true);
    equal(state.index,i+1);
    equal(state.v,9);
  });
});

test('habitat oxygen bars use the same distance per unit at every light level', () => {
  const lab=byId.get('habitat-gases');
  for(const light of [.5,1,2]){
    const state={...lab.initial(),plants:20,animals:4,hour:12,light};
    const bars=[];
    const ctx=new Proxy({roundRect:(x,y,w,h)=>{if(h===20)bars.push(w);}},{get:(obj,k)=>obj[k]??ink});
    lab.paint(ctx,state);
    const [max,production,,respiration]=bars;
    near(production/max,.065*20*light/2.6);
    near(respiration/max,(.017*20+.031*4)/2.6);
  }
});
