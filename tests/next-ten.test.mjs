import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createContext,runInContext} from 'node:vm';

const env=createContext();
function load(file){runInContext(readFileSync(new URL('../src/js/'+file+'.js',import.meta.url),'utf8'),env);}
load('labs/runtime');
for(const file of ['measurement','energy-and-earth','field-surveys','optical-and-gas']){
  load('labs/investigations/'+file);
}
const value=expression=>runInContext(expression,env);
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' differs from '+y);

test('tare, displacement and mass accounting',()=>{
  near(value('densityReading({sample:0,size:0,place:1,tare:12}).balance'),54);
  near(value('densityReading({sample:0,size:0,place:2,tare:12}).level'),60);
  near(value('massBudget(0,100).balance'),149.2);
  near(value('massBudget(1,100).balance'),150);
});
test('oxygen slopes, seasons and steady conduction',()=>{
  near(value('leafRate(100)'),.06);assert.ok(value('leafRate(0)')<0);
  near(value('seasonReading(-34,-23.4).altitude'),79.4);
  near(value('seasonReading(-34,0).hours'),12);
  near(value('wallPower(.04,2,10)'),20);
});
test('quadrat area, blind traits and earthquake transect',()=>{
  near(value('ovalCounts.slice(0,4).reduce((a,b)=>a+b)/4'),3);
  assert.equal(value('new Set(bugSpecimens.map(b=>b.traits.join())).size'),6);
  near(value('Math.atan((quakeDepth(0,200)-quakeDepth(0,0))/200)*180/Math.PI'),26.565051);
});
test('thin lens and absolute pressure',()=>{
  near(value('lensReading(10,30).image'),15);near(value('lensReading(10,30).magnification'),-.5);
  assert.ok(value('lensReading(10,5).image')<0);
  near(value('airPressure(50)'),200);
});

test('the weighing notebook requires an empty-tray tare and clears on sample change',()=>{
  const lab=value("stemLabs.find(l=>l.id==='unknown-density')"),s=value("initialExperiment(stemLabs.find(l=>l.id==='unknown-density'))");
  const tare=lab.actions[0][1],record=lab.actions[1][1];
  s.place=1;tare(s);record(s);assert.equal(s.record.mass,undefined);
  s.place=0;tare(s);record(s);s.place=1;record(s);s.place=2;record(s);
  near(s.record.mass/(s.record.end-s.record.start),2.7);
  s.size=1;lab.changed(s,'size');assert.equal(s.place,0);assert.equal(Object.keys(s.record).length,0);
});

test('a covered tail leaves both candidate nymphs after all visible traits are used',()=>{
  const matches=value('matchesBugPath([[0,1],[1,0],[2,0],[3,0]])');
  assert.deepEqual(Array.from(matches,b=>b.name),['Damselfly nymph','Mayfly nymph']);
});

test('replicate quadrats, out-of-band events and focal-plane boundaries',()=>{
  const s={cells:[]},record=value('recordQuadrat');record(s,0);record(s,0);assert.equal(s.cells.length,1);
  assert.equal(value('sectionEvents({start:10,end:10,margin:0}).length'),0);
  assert.equal(value('sectionEvents({start:0,end:0,margin:0}).length'),11);
  assert.equal(value('lensReading(10,10).image'),Infinity);
  assert.equal(value('railReading({object:0,lens:28,screen:43.6,focal:10}).sharp'),true);
  near(value('leafRate(10)'),0);
});
