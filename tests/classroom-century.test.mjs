import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';

const context=createContext();
const evaluate=code=>runInContext(code,context);
for(const file of ['runtime',...['friction','erosion','atom-ledger','flower-visit','hidden-magnet','starch','outcrop','meiosis','equilibrium','double-slit'].map(name=>'investigations/'+name)]){
  evaluate(readFileSync(new URL('../src/js/labs/'+file+'.js',import.meta.url),'utf8'));
}
function labTrial(id,code){
  return evaluate(`(()=>{const lab=stemLabs.find(l=>l.id===${JSON.stringify(id)});const s=initialExperiment(lab);
    const act=i=>lab.actions[i][1](s);const set=(k,v)=>{s[k]=v;lab.changed?.(s,k)};${code}})()`);
}
const close=(actual,expected,tolerance=1e-8)=>assert.ok(Math.abs(actual-expected)<=tolerance,actual+' ≠ '+expected);

test('loaded sled breaks free at the static threshold and moves at the smaller steady pull',()=>{
  for(const [sec,pull] of [[0,0],[1,2],[2,4],[4,3]])close(evaluate('sledPull({surface:0,weight:10,time:'+sec+'}).force'),pull);
  close(evaluate('sledPull({surface:0,weight:20,time:5}).force'),6);
});
test('filter mass accounts for exported sediment under comparable storms',()=>{
  const reading=cover=>evaluate('erosionTrial({cover:'+cover+',slope:10,rain:20,minutes:30})');
  const bare=reading(0),mulch=reading(1);
  close(bare.rain,10);close(bare.filter-2.5,bare.sediment);close(bare.sediment,10.826666666666668);
  assert.ok(mulch.sediment<bare.sediment && mulch.runoff<bare.runoff);
  close(evaluate('erosionTrial({cover:0,slope:20,rain:40,minutes:0}).filter'),2.5);
});
test('fixed formulas balance at the smallest reference coefficients',()=>{
  for(const [reaction,a,b,c] of [[0,2,1,2],[1,2,1,2],[2,4,3,2]]){
    assert.equal(evaluate('atomLedger('+JSON.stringify({reaction,a,b,c})+').every(r=>r.left===r.right)'),true);
  }
  assert.equal(evaluate('atomLedger({reaction:2,a:1,b:1,c:1}).every(r=>r.left===r.right)'),false);
});
test('pollen deposition, tube formation and mature fruit are distinct outcomes',()=>{
  assert.equal(evaluate('flowerGroup({stage:1,source:1}).deposit'),true);
  assert.equal(evaluate('flowerGroup({stage:3,source:1}).fruit'),0);
  assert.equal(evaluate('flowerGroup({stage:2,source:2}).tube'),true);
  assert.equal(evaluate('flowerGroup({stage:2,source:2}).fruit'),0);
  assert.equal(evaluate('flowerGroup({stage:3,source:2}).fruit'),8);
});
test('compass reverses at every external grid point and does not duplicate readings',()=>{
  for(let x=-3;x<=3;x++)for(let y=-2;y<=2;y++){
    if(y===0 && Math.abs(x)<=1)continue;
    close(evaluate('Math.cos(compassField('+x+','+y+',1)-compassField('+x+','+y+',0))'),-1);
  }
  assert.equal(labTrial('hidden-magnet','act(0);act(0);set("x",0);set("y",0);act(0);return s.samples.length;'),1);
});
test('calibrated early starch decrease, matched control and notebook persistence',()=>{
  close(evaluate('(starchReading({enzyme:1,temp:1},0)-starchReading({enzyme:1,temp:1},2))/2'),1);
  close(evaluate('starchReading({enzyme:0,temp:3},12)'),10);
  assert.equal(labTrial('starch-digestion','act(0);act(0);set("time",2);act(0);set("temp",2);return s.samples.length===2 && s.time===0;'),true);
});
test('each geological interpretation needs both the sequence and its evidence',()=>{
  for(let i=0;i<3;i++){
    assert.equal(labTrial('outcrop-events',`set("section",${i});set("answer",${i});set("evidence",${i});act(0);return s.message.startsWith("Both");`),true);
  }
  assert.equal(labTrial('outcrop-events','set("evidence",1);act(0);return s.message.startsWith("Both");'),false);
});
test('completed divisions contribute four products once per division',()=>{
  assert.equal(labTrial('meiosis-gametes','act(0);set("stage",2);act(0);act(0);set("orientation",1);set("stage",2);act(0);return s.pool.join();'),'2,2,2,2');
});
test('adding reactant changes only the immediate forward rate and restores the equilibrium ratio',()=>{
  const before=evaluate('reversibleReading({time:15,doseTime:null})');
  const after=evaluate('reversibleReading({time:15,doseTime:15})');
  close(after.a-before.a,1);close(after.reverse,before.reverse);close(after.forward-before.forward,.4);
  const final=evaluate('reversibleReading({time:40,doseTime:15})');
  close(final.a+final.b,4);close(final.b/final.a,2,.00001);close(final.forward,final.reverse,.00001);
  assert.ok(final.reverse>0);
});
test('five double-slit intervals recover wavelength at two distances',()=>{
  for(const [distance,b] of [[1,12],[1.5,18]]){
    const v=evaluate('slitReading('+JSON.stringify({distance,separation:.25,source:0,a:0,b,intervals:5})+')');
    close(v.estimate,600);close(v.spacing*5,b);
    close(evaluate('fringeIntensity('+b+','+v.spacing+')'),1);
  }
});
