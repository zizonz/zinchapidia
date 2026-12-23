// 캐릭터 창을 바탕화면에 붙여요 (Windows 전용).
// Electron에는 "맨 뒤로 보내기" 기능이 없어서 Windows 기능을 직접 불러요.

const HWND_BOTTOM = 1;
const GWLP_HWNDPARENT = -8;
const SWP_NOSIZE = 0x0001;
const SWP_NOMOVE = 0x0002;
const SWP_NOACTIVATE = 0x0010;
const SWP_NOOWNERZORDER = 0x0200;

let user32 = null;

function loadUser32() {
  if (user32) return user32;
  const koffi = require("koffi");
  const lib = koffi.load("user32.dll");
  user32 = {
    FindWindow: lib.func("intptr_t __stdcall FindWindowW(str16 className, str16 title)"),
    SetWindowLongPtr: lib.func(
      "intptr_t __stdcall SetWindowLongPtrW(intptr_t hwnd, int index, intptr_t value)"
    ),
    SetWindowPos: lib.func(
      "bool __stdcall SetWindowPos(intptr_t hwnd, intptr_t after, int x, int y, int w, int h, uint32_t flags)"
    ),
  };
  return user32;
}

function handleOf(browserWindow) {
  return browserWindow.getNativeWindowHandle().readBigInt64LE();
}

// 바탕화면(Progman)을 주인으로 정하면 "바탕 화면 보기"(Win+D)를 눌러도 남아 있어요.
// 그다음 맨 뒤로 보내서 다른 프로그램 창이 항상 캐릭터를 가리게 해요.
function pinToDesktop(browserWindow) {
  if (process.platform !== "win32") return;
  const api = loadUser32();
  const hwnd = handleOf(browserWindow);
  const desktop = api.FindWindow("Progman", null);
  if (desktop) api.SetWindowLongPtr(hwnd, GWLP_HWNDPARENT, desktop);
  api.SetWindowPos(
    hwnd, HWND_BOTTOM, 0, 0, 0, 0,
    SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE | SWP_NOOWNERZORDER
  );
}

module.exports = { pinToDesktop };
