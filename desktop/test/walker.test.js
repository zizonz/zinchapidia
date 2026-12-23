const test = require("node:test");
const assert = require("node:assert/strict");
const { SPEED, createWalker, step, toBounds, contains } = require("../src/walker");

const area = { x: 0, y: 0, width: 1000, height: 700 };

test("1초 동안 정해진 속도만큼 오른쪽으로 걷는다", () => {
  assert.equal(step(createWalker(area, 64), area, 1).x, SPEED);
});

test("오른쪽 끝에 닿으면 돌아선다", () => {
  const turned = step({ x: 930, direction: 1, size: 64 }, area, 1);
  assert.equal(turned.x, 936);
  assert.equal(turned.direction, -1);
});

test("왼쪽 끝에 닿으면 돌아선다", () => {
  const turned = step({ x: 10, direction: -1, size: 64 }, area, 1);
  assert.equal(turned.x, 0);
  assert.equal(turned.direction, 1);
});

test("화면이 작아져도 화면 안으로 돌아온다", () => {
  const small = { x: 0, y: 0, width: 500, height: 400 };
  const moved = step({ x: 900, direction: 1, size: 64 }, small, 0.03);
  assert.equal(moved.x, 436);
  assert.equal(toBounds(moved, small).y, 336);
});

test("왼쪽 모니터처럼 좌표가 음수여도 화면 안에서 걷는다", () => {
  const leftScreen = { x: -1920, y: 0, width: 1920, height: 1040 };
  let walker = createWalker(leftScreen, 64);
  for (let i = 0; i < 5000; i++) {
    walker = step(walker, leftScreen, 0.033);
    assert.ok(walker.x >= -1920 && walker.x <= -64);
  }
});

test("마우스가 캐릭터 위에 있는지 구별한다", () => {
  const bounds = { x: 100, y: 100, width: 64, height: 64 };
  assert.equal(contains(bounds, { x: 100, y: 163 }), true);
  assert.equal(contains(bounds, { x: 164, y: 120 }), false);
});
