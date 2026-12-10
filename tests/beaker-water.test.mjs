import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createContext, runInContext} from 'node:vm';

test('water stays level and keeps its volume when the source beaker tips', () => {
  const context = createContext();
  for (const path of ['vendor/three-r160.min.js', 'js/nsw/separating-mixtures.js', 'js/spatial/chemistry-bench.js']) {
    runInContext(readFileSync(new URL('../src/' + path, import.meta.url), 'utf8'), context);
  }
  let water;
  const update = context.beakerWater({mesh(geometry) { return water = {geometry}; }});
  for (const tilt of [0, -.3, -.6]) {
    update(125, tilt);
    const vertices = water.geometry.attributes.position;
    let totalWidth = 0, weightedDepth = 0;
    const surface = [];
    for (let i=0; i<vertices.count; i+=4) {
      const width = vertices.getZ(i+1) - vertices.getZ(i);
      const depth = vertices.getY(i+2) - vertices.getY(i);
      weightedDepth += width * depth;
      totalWidth += width;
      surface.push(vertices.getX(i)*Math.sin(tilt) + vertices.getY(i+2)*Math.cos(tilt));
    }
    assert.ok(Math.max(...surface) - Math.min(...surface) < .00001);
    assert.ok(Math.abs(weightedDepth / totalWidth - .915/2) < .00003);
  }
  update(0, 0);
  assert.equal(water.visible, false);
  update(125, 0);
  assert.equal(water.visible, true);
});
