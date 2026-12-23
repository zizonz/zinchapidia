// 캐릭터가 "어디로 움직일지"만 계산하는 파일이에요.
// 화면이나 Electron을 전혀 모르기 때문에 자동 테스트하기 쉬워요.

const SPEED = 60; // 1초에 움직이는 거리(픽셀)

// area: 작업 표시줄을 뺀 화면 영역 { x, y, width, height }
// size: 캐릭터 한 변의 길이
function createWalker(area, size) {
  return { x: area.x, direction: 1, size };
}

// seconds 만큼 시간이 지난 뒤의 캐릭터를 돌려줘요.
function step(walker, area, seconds) {
  const left = area.x;
  const right = Math.max(left, area.x + area.width - walker.size);
  let x = walker.x + walker.direction * SPEED * seconds;
  let direction = walker.direction;

  if (x >= right) {
    x = right;
    direction = -1;
  } else if (x <= left) {
    x = left;
    direction = 1;
  }
  return { ...walker, x, direction };
}

// 창을 놓을 실제 위치. 항상 화면 맨 아래(작업 표시줄 바로 위)예요.
function toBounds(walker, area) {
  return {
    x: Math.round(walker.x),
    y: area.y + area.height - walker.size,
    width: walker.size,
    height: walker.size,
  };
}

function contains(bounds, point) {
  return (
    point.x >= bounds.x &&
    point.x < bounds.x + bounds.width &&
    point.y >= bounds.y &&
    point.y < bounds.y + bounds.height
  );
}

module.exports = { SPEED, createWalker, step, toBounds, contains };
