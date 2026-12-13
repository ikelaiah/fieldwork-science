import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createContext, runInContext} from 'node:vm';

const context = createContext({
  registerStemLab(){}, SCIENCE:'science', choiceControl(){}, rangeControl(){},
  reducedMotion:{matches:false}
});
for (const path of ['vendor/three-r160.min.js','js/nsw/circuits.js','js/labs/physical-science.js','js/spatial/electricity.js']) {
  runInContext(readFileSync(new URL('../src/' + path, import.meta.url), 'utf8'), context);
}
const {THREE, circuitReadings, circuitNet, benchMotion, probePosition, probeCable, flexibleLead}=context;
const terminals = [
  [-3,.32,-.4],[-3,.32,.68],[-.8,.30,-.6],[.15,.30,-.6],
  [1.25,.30,-.6],[2.25,.30,-.6],[-1.4,.16,-1.18],[-1,.16,-1.18]
];

test('5 V lamp lesson, signed probe pairs and open switch',()=>{
  for(const mode of ['series','parallel']){
    const setup={mode,voltage:5,closed:true,probe:'a'};
    const {totalCurrent,measuredVoltage,lampPower}=circuitReadings(setup);
    const series=mode==='series';
    assert.equal(totalCurrent,5/(series?24:6));
    assert.equal(measuredVoltage,series?2.5:5);
    assert.equal(lampPower,measuredVoltage**2/12);
    for(const closed of [true,false]){
      const potentials=closed ? [5,0,5,series?2.5:0,series?2.5:5,0] : [5,0,0,0,0,0];
      for(let i=0;i<6;i++)for(let j=0;j<6;j++){
        assert.equal(circuitReadings({...setup,closed,terminals:[i,j]}).measuredVoltage,potentials[i]-potentials[j]);
      }
    }
  }
});

test('the 1 A fuse latches only after the parallel circuit closes',()=>{
  const s={wiring:0,closed:1,source:6,a:6,b:12,limit:1,blown:false};
  let v=circuitNet(s);
  assert.equal(v.current,1/3);assert.equal(v.va,2);assert.equal(v.vb,4);
  s.closed=0;s.wiring=1;
  assert.equal(circuitNet(s).resistance,4);assert.equal(s.blown,false);
  s.closed=1;
  assert.equal(circuitNet(s).current,0);assert.equal(s.blown,true);
  s.wiring=0;
  assert.equal(circuitNet(s).current,0);
  s.blown=false;s.limit=1/3;
  assert.equal(circuitNet(s).current,1/3);
});

test('every moving lead stays tethered and clear of the tabletop with reusable buffers',()=>{
  const cable=flexibleLead({mesh:geometry=>({geometry})},0,.024,{});
  const {geometry}=cable.mesh, vertices=geometry.attributes.position;
  const feet=terminals.map(([x,y,z],n)=>new THREE.Vector3(x,y+(n<6?.21:.076),z));
  for(const side of [-1,1])for(const [i,start] of feet.entries()){
    const end=feet[(i+3)%feet.length];
    for(const t of [0,.1,.23,.4,.65,.76,.9,1]){
      const foot=probePosition(start,end,side,t);
      if(t>=.23&&t<=.76)assert.ok(foot.y>1.058);
      if(t===1)assert.ok(foot.equals(end));
      const path=probeCable(foot,side,.1);
      assert.ok(path.getPoint(0).distanceTo(new THREE.Vector3(-.18-side*.30,.30,1.12))<1e-6);
      assert.ok(path.getPoint(1).distanceTo(foot.clone().add(context.probeAxis(side)))<1e-6);
      cable.follow(path);geometry.computeBoundingBox();
      assert.ok(geometry.boundingBox.min.y>-.07+.045/2);
      assert.equal(geometry.attributes.position,vertices);
    }
  }
  geometry.dispose();
});

test('interrupted moves resume at the current pose and capture waits for contact',()=>{
  let tick;
  const capture={disabled:false};
  context.$=()=>capture;
  const ui={animate(ms,update){tick=update;update(0);},stop(){tick=null;}};
  const motion=benchMotion(ui,terminals,false);
  const a={terminals:[2,3],closed:true,mode:'series'}, b={...a,terminals:[4,5]};
  motion.prepare(a);
  const initial=motion.pose.feet[0];
  assert.equal(motion.prepare(b).moving,true);
  tick(.4);
  const halfway=motion.pose.feet[0];
  assert.ok(!initial.equals(halfway));assert.equal(capture.disabled,true);
  motion.prepare(a);
  assert.ok(motion.pose.feet[0].equals(halfway));
  tick(1);
  assert.equal(capture.disabled,false);assert.ok(motion.pose.feet[0].equals(initial));
  motion.reset();assert.equal(tick,null);
  context.reducedMotion.matches=true;
  motion.prepare(a);motion.prepare(b);
  assert.equal(tick,null);assert.equal(capture.disabled,false);
  context.reducedMotion.matches=false;
});

test('partial jumper and switch positions do not cause phantom fuse trips',()=>{
  let tick;
  context.$=()=>({});
  const ui={animate(ms,update){tick=update;update(0);},stop(){}};
  const motion=benchMotion(ui,terminals,true);
  const s={wiring:0,closed:1,source:6,a:6,b:12,limit:1,blown:false,probe:1};
  motion.prepare(s);s.wiring=1;
  assert.equal(circuitNet(motion.prepare(s)).current,0);
  tick(.5);assert.equal(circuitNet(motion.prepare(s)).current,0);assert.equal(s.blown,false);
  s.closed=0;motion.prepare(s);tick(1);
  s.closed=1;motion.prepare(s);tick(.8);
  assert.equal(circuitNet(motion.prepare(s)).current,0);assert.equal(s.blown,false);
  tick(1);circuitNet(motion.prepare(s));assert.equal(s.blown,true);
});
