# 유지보수 일지 (1주차 시험용)

초록 네모가 바탕화면 아래쪽을 돌아다니고, 누르면 창이 열려요. 다른 프로그램을 열면 그 뒤로 가려져요. 회사 PC에서 켜지는지 확인하려고 만든 앱이에요.

## 실행과 테스트

이 폴더에서 실행해요. [Node.js](https://nodejs.org)가 필요해요.

```
npm install     처음 한 번
npm start       앱 켜기
npm test        자동 테스트
npm run build   설치 없이 켜지는 Windows 실행 파일을 dist 폴더에 만들기
```

앱을 끄려면 네모를 눌러 "앱 끝내기"를 누르거나, 시계 옆 초록 아이콘을 오른쪽 클릭해 "끝내기"를 골라요.

## 파일 구조

| 파일 | 하는 일 |
| --- | --- |
| `src/main.js` | 창 만들기, 캐릭터 움직이기, 트레이 메뉴 |
| `src/desktop-pin.js` | 캐릭터를 바탕화면에 붙이기 (Windows 전용) |
| `src/walker.js` | 다음 위치 계산. 속도는 맨 위 `SPEED`에서 바꿔요 |
| `src/preload.js` | 화면이 앱에게 부탁할 수 있는 일 목록 |
| `src/pet.*` | 돌아다니는 네모. 색은 `pet.css`에서 바꿔요 |
| `src/panel.*` | 네모를 누르면 열리는 창 |
| `test/walker.test.js` | 위치 계산 자동 테스트 |
| `scripts/windows-smoke.js` | 진짜 Windows에서 켜서 확인하는 검사. GitHub에 올리면 자동으로 돌아요 |

## Claude Code로 고쳐보기

고칠 것을 말로 부탁하고, 앱을 끈 다음 `npm start`로 다시 켜서 확인해요.

- 네모 색을 분홍색으로 바꿔줘
- 네모가 더 천천히 걷게 해줘
- 가끔 멈춰서 5초 쉬게 해주고, 테스트도 추가해줘
