import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createContext, runInContext} from 'node:vm';

test('both meter leads clear the tabletop at every circuit and fuse contact', () => {
  const context = createContext();
  for (const path of ['vendor/three-r160.min.js', 'js/spatial/electricity.js']) {
    runInContext(readFileSync(new URL('../src/' + path, import.meta.url), 'utf8'), context);
  }
  const terminals = [
    [-3, .32, -.4], [-3, .32, .68], [-.8, .30, -.6], [.15, .30, -.6],
    [1.25, .30, -.6], [2.25, .30, -.6], [-1.4, .16, -1.18], [-1, .16, -1.18]
  ];
  const tabletopY = -.07 + .045 / 2;
  for (const terminal of terminals) {
    for (const side of [-1, 1]) {
      const geometry = context.meterCableGeometry(terminal, side);
      geometry.computeBoundingBox();
      assert.ok(geometry.boundingBox.min.y > tabletopY, `Lead ${side} at ${terminal} touches the tabletop`);
      geometry.dispose();
    }
  }
});
