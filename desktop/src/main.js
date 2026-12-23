// 앱의 시작점: 창을 만들고, 캐릭터를 움직이고, 트레이 메뉴를 관리해요.
const { app, BrowserWindow, Menu, Tray, ipcMain, screen, session } = require("electron");
const path = require("node:path");
const { createWalker, step, toBounds, contains } = require("./walker");
const { pinToDesktop } = require("./desktop-pin");

const PET_SIZE = 64;
const TICK_MS = 33; // 약 1초에 30번 움직여요

let petWindow = null;
let panelWindow = null;
let tray = null;
let walker = null;

// 두 창에 똑같이 적용하는 보안 설정: 화면 코드는 PC 기능을 직접 쓸 수 없어요.
const webPreferences = {
  preload: path.join(__dirname, "preload.js"),
  contextIsolation: true,
  nodeIntegration: false,
  sandbox: true,
  spellcheck: false,
};

function createPet() {
  const area = screen.getPrimaryDisplay().workArea;
  walker = createWalker(area, PET_SIZE);

  petWindow = new BrowserWindow({
    ...toBounds(walker, area),
    frame: false,
    transparent: true,
    resizable: false,
    hasShadow: false,
    skipTaskbar: true,
    show: false, // 바탕화면에 붙인 다음에 보여줘요
    focusable: false, // 일하는 중에 키보드 입력을 빼앗지 않아요
    webPreferences,
  });
  petWindow.loadFile(path.join(__dirname, "pet.html"));
  petWindow.once("ready-to-show", showPet);

  let last = Date.now();
  const timer = setInterval(() => {
    const now = Date.now();
    const seconds = Math.min((now - last) / 1000, 0.1); // 절전 후 순간이동 방지
    last = now;
    if (!petWindow.isVisible()) return;

    // 매번 다시 읽어서 해상도나 모니터가 바뀌어도 화면 안에 남아요
    const current = screen.getPrimaryDisplay().workArea;
    // 마우스를 올리면 멈춰서 누르기 쉬워요
    if (contains(petWindow.getBounds(), screen.getCursorScreenPoint())) return;

    walker = step(walker, current, seconds);
    petWindow.setBounds(toBounds(walker, current));
  }, TICK_MS);
  petWindow.on("closed", () => clearInterval(timer));
}

function openPanel() {
  if (panelWindow) {
    panelWindow.show();
    panelWindow.focus();
    return;
  }
  panelWindow = new BrowserWindow({
    width: 420,
    height: 360,
    title: "유지보수 일지",
    autoHideMenuBar: true,
    webPreferences,
  });
  panelWindow.loadFile(path.join(__dirname, "panel.html"));
  panelWindow.on("closed", () => {
    panelWindow = null;
  });
}

// 창은 보일 때마다 앞으로 나오려고 해서, 보여준 직후 다시 바탕화면에 붙여요.
function showPet() {
  petWindow.showInactive();
  pinToDesktop(petWindow);
}

function togglePet() {
  if (petWindow.isVisible()) petWindow.hide();
  else showPet();
}

function createTray() {
  tray = new Tray(path.join(__dirname, "../assets/tray.png"));
  tray.setToolTip("유지보수 일지");
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: "일지 열기", click: openPanel },
      { label: "숨기기 / 보이기", click: togglePet },
      { type: "separator" },
      { label: "끝내기", click: () => app.quit() },
    ])
  );
}

// 두 번 실행하면 캐릭터를 또 만들지 않고, 이미 켜진 앱을 보여줘요.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (petWindow) showPet();
  });
  // 일지 창을 닫아도 캐릭터는 남아요. 앱은 "끝내기"로만 꺼져요.
  app.on("window-all-closed", () => {});

  app.whenReady().then(() => {
    // 맞춤법 사전을 인터넷에서 내려받지 않게 해요. 이 앱은 인터넷을 쓰지 않아요.
    session.defaultSession.setSpellCheckerEnabled(false);
    ipcMain.on("open-panel", openPanel);
    ipcMain.on("toggle-pet", togglePet);
    ipcMain.on("quit", () => app.quit());
    createPet();
    createTray();
  });
}
