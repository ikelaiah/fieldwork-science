import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createContext, runInContext} from 'node:vm';

const context=createContext();
for(const file of ['runtime','investigations/chromatography','investigations/mechanics','investigations/water-and-shade','investigations/networks-and-counts']){
  const path=new URL('../src/js/labs/'+file+'.js',import.meta.url);
  runInContext(readFileSync(path,'utf8'),context,{filename:path.pathname});
}
const models=runInContext('({inkBands,leverTrial,springTrial,catchmentBudget,potometerTrial,tubeResponse,mixingTrial,shadeLength,cableSurvey,decaySeries,stemLabs,initialExperiment})',context);
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,actual+' ≠ '+expected);

test('ink reference migrations use the selected solvent and a common origin',()=>{
  close(6*models.inkBands(0)[0],3);
  assert.notDeepEqual(models.inkBands(1),models.inkBands(0));
});
test('unequal loads balance when their opposing moments match',()=>{
  const s={leftForce:2,leftArm:30,rightForce:3,rightArm:20};
  assert.equal(models.leverTrial(s).tilt,0);
  close(models.leverTrial(s).left,.6);
  assert.equal(models.leverTrial({...s,rightArm:25}).tilt,-1);
});
test('the water budget closes at every surface and both slider limits',()=>{
  for(const cover of [0,1,2])for(const rain of [5,30,60])for(const minutes of [0,1,30,60]){
    const b=models.catchmentBudget({cover,rain,minutes});
    close(b.input,b.infiltrated+b.stored+b.runoff);
    assert.ok(Math.min(b.infiltrated,b.stored,b.runoff)>=0);
  }
  close(models.catchmentBudget({cover:2,rain:40,minutes:20}).runoff,0);
  assert.ok(models.catchmentBudget({cover:2,rain:40,minutes:21}).runoff>0);
});
test('a spring unloads elastically from the previous peak and reset removes its set',()=>{
  const lab=models.stemLabs.find(l=>l.id==='springs-and-elastic-limits'),s=models.initialExperiment(lab);
  close(models.springTrial(s).extension,.04);
  for(const [force,extension] of [[4,.08],[6,.16],[0,.04]]){
    s.force=force;lab.changed(s,'force');close(models.springTrial(s).extension,extension);
  }
  close(models.springTrial(models.initialExperiment(lab)).set,0);
});
test('bubble displacement decreases with humidity at equal time',()=>{
  const dry=models.potometerTrial({humidity:25,time:20}),humid=models.potometerTrial({humidity:75,time:20});
  close(dry.distance,6);close(humid.distance,2);close(dry.volume,2*dry.distance);
});
test('two consecutive resonance peaks measure the model speed',()=>{
  for(const length of [.21,.63])close(models.tubeResponse(length,400,336),1);
  assert.ok(models.tubeResponse(.42,400,336)<.04);close(2*(.63-.21)*400,336);
});
test('mixing conserves energy including optional vessel heating',()=>{
  const s={coldMass:100,hotMass:100,cold:20,hot:60,vessel:0};
  const ideal=models.mixingTrial(s),cup=models.mixingTrial({...s,vessel:1});
  close(ideal.final,40);close(ideal.lost,ideal.gained);
  assert.ok(cup.final<ideal.final);close(cup.lost,cup.gained+cup.cup);
});
test('similar shadows recover a four-metre flagpole at every available elevation',()=>{
  close(models.shadeLength(2,45),2);
  for(let angle=20;angle<=75;angle++)close(2*models.shadeLength(4,angle)/models.shadeLength(2,angle),4);
});
test('all connected station graphs have length at least 75 m and one achieves it',()=>{
  const connected=[];
  for(let bits=0;bits<32;bits++){
    const graph=models.cableSurvey(Array.from({length:5},(_,i)=>Boolean(bits & (1<<i))));
    if(graph.count===4)connected.push(graph.length);
  }
  assert.equal(Math.min(...connected),75);
  assert.equal(models.cableSurvey([true,true,true,false,false]).count,4);
});
test('decay reference halves above background and a repeat samples a new count series',()=>{
  const s={source:0,noise:0,time:0,trial:0,half:6,background:8};
  const ref=models.decaySeries(s);close(ref[0]-8,160);close(ref[6]-8,80);close(ref[12]-8,40);
  assert.ok(models.decaySeries({...s,source:1}).every(v=>v===8));
  const noisy=models.decaySeries({...s,noise:1});
  assert.deepEqual(models.decaySeries({...s,noise:1,time:6}),noisy);
  assert.notDeepEqual(models.decaySeries({...s,noise:1,trial:1}),noisy);
});
