// 진짜 Windows에서 켜진 앱을 확인해요. 사용법: node scripts/windows-smoke.js <실행 파일>
const { spawn, execFileSync } = require("node:child_process");
const assert = require("node:assert/strict");
const koffi = require("koffi");

const lib = koffi.load("user32.dll");
koffi.struct("POINT", { x: "int32_t", y: "int32_t" });
koffi.struct("RECT", { left: "int32_t", top: "int32_t", right: "int32_t", bottom: "int32_t" });
const FindWindow = lib.func("intptr_t __stdcall FindWindowW(str16 cls, str16 title)");
const GetWindowRect = lib.func("bool __stdcall GetWindowRect(intptr_t hwnd, _Out_ RECT *rect)");
const WindowFromPoint = lib.func("intptr_t __stdcall WindowFromPoint(POINT point)");
const GetAncestor = lib.func("intptr_t __stdcall GetAncestor(intptr_t hwnd, uint32_t flags)");
const SetCursorPos = lib.func("bool __stdcall SetCursorPos(int x, int y)");
const mouseEvent = lib.func("void __stdcall mouse_event(uint32_t f, uint32_t x, uint32_t y, uint32_t d, uintptr_t e)");

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const ps = (code) => execFileSync("powershell", ["-NoProfile", "-Command", code], { encoding: "utf8" });
const shell = (method) => ps(`(New-Object -ComObject Shell.Application).${method}()`);

function rectOf(hwnd) {
  const rect = {};
  assert.ok(GetWindowRect(hwnd, rect));
  return rect;
}

const petHandle = () => FindWindow(null, "캐릭터");

// 캐릭터 한가운데에서 실제로 맨 앞에 보이는 창이 캐릭터인가?
function petIsOnTop() {
  const pet = petHandle();
  const r = rectOf(pet);
  const point = { x: (r.left + r.right) >> 1, y: (r.top + r.bottom) >> 1 };
  return Number(GetAncestor(WindowFromPoint(point), 2)) === Number(pet);
}

async function check(name, run) {
  await run();
  console.log(`통과: ${name}`);
}

async function main() {
  shell("MinimizeAll");
  await wait(1500);
  SetCursorPos(5, 5);
  const app = spawn(process.argv[2], [], { stdio: "ignore" });
  for (let i = 0; i < 60 && !petHandle(); i++) await wait(1000);
  assert.ok(petHandle(), "캐릭터 창이 뜨지 않았어요");
  await wait(3000);

  await check("캐릭터가 걷는다", async () => {
    const before = rectOf(petHandle()).left;
    await wait(1000);
    assert.notEqual(rectOf(petHandle()).left, before);
  });
  await check("바탕화면에서 보인다", async () => assert.equal(petIsOnTop(), true));

  const cover = spawn("powershell", ["-NoProfile", "-Command",
    "Add-Type -AssemblyName System.Windows.Forms; $f = New-Object Windows.Forms.Form; $f.Text = 'cover'; $f.WindowState = 'Maximized'; [void]$f.ShowDialog()"]);
  for (let i = 0; i < 30 && !FindWindow(null, "cover"); i++) await wait(500);
  await wait(1500);
  await check("다른 창을 열면 뒤로 가려진다", async () => assert.equal(petIsOnTop(), false));

  shell("ToggleDesktop");
  await wait(2000);
  await check("바탕 화면 보기(Win+D)를 해도 보인다", async () => assert.equal(petIsOnTop(), true));

  await check("빈 바탕화면을 눌러도 보인다", async () => {
    SetCursorPos(600, 300);
    mouseEvent(2, 0, 0, 0, 0);
    mouseEvent(4, 0, 0, 0, 0);
    await wait(1000);
    assert.equal(petIsOnTop(), true);
  });

  await check("캐릭터를 누르면 일지 창이 열린다", async () => {
    const r = rectOf(petHandle());
    SetCursorPos((r.left + r.right) >> 1, (r.top + r.bottom) >> 1);
    await wait(300);
    mouseEvent(2, 0, 0, 0, 0);
    mouseEvent(4, 0, 0, 0, 0);
    await wait(2500);
    assert.ok(FindWindow(null, "유지보수 일지"));
  });

  cover.kill();
  app.kill();
}

main().then(() => process.exit(0), (error) => {
  console.error(error);
  process.exit(1);
});
