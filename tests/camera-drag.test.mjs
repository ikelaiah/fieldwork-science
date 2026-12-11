import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createContext, runInContext} from 'node:vm';

test('a near-face landmark follows a horizontal drag around the orbit target', () => {
  const context = createContext();
  for (const path of ['vendor/three-r160.min.js', 'js/shared/simulation.js']) {
    runInContext(readFileSync(new URL('../src/' + path, import.meta.url), 'utf8'), context);
  }
  const {PerspectiveCamera, Vector3, MathUtils} = context.THREE;
  const camera = new PerspectiveCamera(34, 1.5, .05, 120);
  const target = new Vector3(2, 1, -1);
  function aim(yaw) {
    const angle = MathUtils.degToRad(yaw);
    camera.position.set(6 * Math.sin(angle), 2, 6 * Math.cos(angle)).add(target);
    camera.lookAt(target);
    camera.updateMatrixWorld();
  }
  for (const startYaw of [-35, 0, 32]) {
    aim(startYaw);
    const landmark = target.clone().lerp(camera.position, .2);
    for (const deltaX of [-40, 0, 40]) {
      const yaw = context.draggedCameraYaw(startYaw, deltaX, .18);
      aim(yaw);
      const screenX = landmark.clone().project(camera).x;
      if (deltaX === 0) assert.ok(Math.abs(screenX) < 1e-12);
      else assert.equal(Math.sign(screenX), Math.sign(deltaX));
      assert.ok(Math.abs(context.draggedCameraYaw(yaw, -deltaX, .18) - startYaw) < 1e-12);
    }
  }
});

test('horizontal orbit starts from the current slider angle and respects a locked view', () => {
  const context = createContext();
  runInContext(readFileSync(new URL('../src/js/shared/simulation.js', import.meta.url), 'utf8'), context);
  const slider = {value: '12', disabled: false};
  let draws = 0;
  const drag = context.horizontalOrbitDrag(slider, .2, () => draws++);
  drag(100, 20, true);
  drag(130, 40, false);
  assert.equal(slider.value, 6);
  drag(100, 10, false);
  assert.equal(slider.value, 12);
  slider.value = '5';
  drag(130, 20, true);
  drag(100, 20, false);
  assert.equal(slider.value, 11);
  slider.disabled = true;
  assert.equal(drag(75, 20, true), false);
  drag(50, 20, false);
  assert.equal(slider.value, 11);
  assert.equal(draws, 3);
});
