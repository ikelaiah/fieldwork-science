import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createContext,runInContext} from 'node:vm';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const model=createContext({});
// Load the actual lesson definitions without instantiating a browser or drawing a scene.
const catalogue=read('src/js/nsw/catalogue.js');
for(const [,name] of catalogue.matchAll(/setup:\s*(\w+)/g))model[name]=()=>{};
runInContext(catalogue,model);
for(const [,file] of read('scripts/build.mjs').matchAll(/'(labs\/[\w/-]+\.js)'/g)){
  runInContext(read('src/js/'+file),model,{filename:file});
}
const {nsw,stem,guides}=runInContext(`({
  nsw:[...primaryLabs,...year7Experiments,...year8To10Experiments,...year10And11Experiments,...year12Experiments],
  stem:stemLabs,guides:classroomGuides
})`,model);

test('every activity has a distinct link, teaching steps and explicit model assumptions',()=>{
  const ids=new Set();
  for(const lab of [...nsw,...stem]){
    assert.ok(lab.id && !ids.has(lab.id),lab.id);
    ids.add(lab.id);
    assert.ok(lab.question && lab.model && (lab.investigation||guides[lab.id])?.length>=2,lab.id);
    assert.match(lab.resource[1],/^https:\/\//,lab.id);
  }
  for(const lab of nsw)assert.ok(lab.code && (lab.syllabus||lab.syllabusUrl),lab.id);
});

for(const title of ['Classroom usability and reliability','Accessibility review']){
  test(title+' identifies evidence for each live lab exactly once',()=>checkEvidence(title));
}

function checkEvidence(title){
  const section=read('tasks/lesson-review.md').split('## '+title)[1].split(/\n## /)[0];
  const rows=section.split('\n').filter(line=>line.startsWith('| ['));
  assert.equal(rows.length,100);
  for(const lab of [...nsw,...stem]){
    const matches=rows.filter(row=>row.includes('/#'+lab.id+')'));
    assert.equal(matches.length,1,lab.id);
    const [,link,evidence]=matches[0].split('|').map(s=>s.trim());
    assert.ok(link.startsWith('['+lab.name+'](') && evidence,lab.id);
  }
}

test('the investigation review has one age and task note per live lab',()=>{
  const section=read('tasks/lesson-review.md').split('## Investigation quality and age appropriateness')[1].split(/\n## /)[0];
  const rows=section.split('\n').filter(line=>line.startsWith('| ['));
  assert.equal(rows.length,100);
  for(const lab of [...nsw,...stem]){
    const matches=rows.filter(row=>row.includes('/#'+lab.id+')'));
    assert.equal(matches.length,1,lab.id);
    const [,link,entry,note]=matches[0].split('|').map(s=>s.trim());
    assert.ok(link.startsWith('['+lab.name+']('),lab.id);
    if(lab.stem)assert.match(entry,/^Years? \d/,lab.id);
    else assert.equal(entry,'Year '+lab.year,lab.id);
    assert.ok(note,lab.id);
  }
});

test('all defined control defaults can be selected again after adjustment',()=>{
  for(const lab of [...nsw,...stem])for(const c of lab.controls||[]){
    const label=lab.id+' / '+c.key;
    if(c.options)assert.ok(Number.isInteger(c.value) && c.value>=0 && c.value<c.options.length,label);
    else{
      assert.ok(c.min<=c.value && c.value<=c.max && c.step>0,label);
      const index=(c.value-c.min)/c.step;
      assert.ok(Math.abs(index-Math.round(index))<1e-7,label);
    }
  }
});

test('lunar and terrestrial circular speeds can be selected to the displayed precision',()=>{
  const v=stem.find(l=>l.id==='orbit-release').controls.find(c=>c.key==='v');
  for(const [radius,mu] of [[6371,398600.44],[1737.4,4902.8]]){
    const speed=Math.sqrt(mu/(radius+120));
    const nearest=v.min+Math.round((speed-v.min)/v.step)*v.step;
    assert.ok(nearest<=v.max && nearest.toFixed(2)===speed.toFixed(2));
  }
});

test('the seasonal investigation reproduces the December comparison and zero tilt',()=>{
  const dec=model.solarDeclination({date:3,tilt:22.9});
  const south=model.seasonReading(-34,dec),north=model.seasonReading(34,dec);
  assert.equal(south.altitude.toFixed(1),'78.9');
  assert.equal(south.hours.toFixed(1),'14.2');
  assert.equal(north.hours.toFixed(1),'9.8');
  for(const date of [0,1,2,3])for(const lat of [-34,34]){
    assert.equal(model.seasonReading(lat,model.solarDeclination({date,tilt:0})).hours,12);
  }
});

test('the two school circuit branches sum to the source current and open independently',()=>{
  runInContext(read('src/js/nsw/circuit-builder.js'),model);
  const parts=model.patchExample('parallel');
  const [source,lamp,resistor]=['cell','lamp','resistor'].map(k=>parts.findIndex(p=>p.kind===k));
  const {amps}=model.patchSolve(parts);
  assert.ok(Math.abs(amps[source]+amps[lamp]+amps[resistor])<1e-9);
  assert.ok(amps[lamp]>0 && amps[resistor]>0);
  parts[resistor].open=true;
  const result=model.patchSolve(parts);
  assert.equal(Math.abs(result.amps[resistor]),0);
  assert.ok(Math.abs(result.amps[lamp]+result.amps[source])<1e-9);
});
