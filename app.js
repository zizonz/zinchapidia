// =====================================================
// zinchapidia - 문화생활 기록장의 동작을 담당하는 파일
// =====================================================

// 1) 카테고리 목록
//    여기에 항목을 추가/수정하면 탭이 자동으로 바뀌어요.
const CATEGORIES = [
  { id: "movie", name: "영화", emoji: "🎬" },
  { id: "drama", name: "드라마", emoji: "📺" },
  { id: "book", name: "책", emoji: "📚" },
  { id: "music", name: "음악", emoji: "🎵" },
  { id: "show", name: "공연", emoji: "🎭" },
];

// 브라우저 저장소(localStorage)에 쓸 이름표
const STORAGE_KEY = "zinchapidia-records";

// 2) 앱의 "상태" (지금 화면에 필요한 값들)
let records = loadRecords();        // 저장된 모든 기록
let currentCategory = "movie";      // 지금 보고 있는 카테고리
let selectedRating = 0;             // 폼에서 고른 별점 (0~5)

// 자주 쓰는 화면 요소를 미리 찾아두기
const tabs = document.getElementById("tabs");
const form = document.getElementById("record-form");
const starInput = document.getElementById("star-input");
const list = document.getElementById("record-list");
const emptyMessage = document.getElementById("empty-message");

// -----------------------------------------------------
// 저장/불러오기
// localStorage 는 문자열만 저장할 수 있어서
// JSON.stringify(객체 → 문자열), JSON.parse(문자열 → 객체)로 바꿔요.
// -----------------------------------------------------
function loadRecords() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
}

function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

// 별점 숫자를 ★★★☆☆ 모양으로 바꿔주는 함수
function starsHTML(rating) {
  let html = "";
  for (let i = 1; i <= 5; i++) {
    html += `<span class="${i <= rating ? "filled" : ""}">★</span>`;
  }
  return html;
}

// -----------------------------------------------------
// 화면 그리기
// -----------------------------------------------------
function renderTabs() {
  tabs.innerHTML = "";
  for (const category of CATEGORIES) {
    const button = document.createElement("button");
    button.textContent = `${category.emoji} ${category.name}`;
    if (category.id === currentCategory) {
      button.classList.add("active");
    }
    button.addEventListener("click", () => {
      currentCategory = category.id;
      render();
    });
    tabs.appendChild(button);
  }
}

function renderStarInput() {
  starInput.innerHTML = starsHTML(selectedRating);
  // 각 별에 클릭 이벤트 달기: n번째 별을 누르면 n점
  starInput.querySelectorAll("span").forEach((star, index) => {
    star.addEventListener("click", () => {
      selectedRating = index + 1;
      renderStarInput();
    });
  });
}

function renderList() {
  // 지금 카테고리의 기록만 골라서, 최근 날짜가 위로 오게 정렬
  const filtered = records
    .filter((record) => record.category === currentCategory)
    .sort((a, b) => b.date.localeCompare(a.date));

  list.innerHTML = "";
  for (const record of filtered) {
    const item = document.createElement("li");
    item.innerHTML = `
      <span class="record-title"></span>
      <span class="record-date">${record.date}</span>
      <div class="stars">${starsHTML(record.rating)}</div>
      <p class="record-comment"></p>
      <button class="delete-button" title="삭제">🗑️</button>
    `;
    // 직접 입력한 글자는 textContent 로 넣어야 안전해요 (HTML로 해석되지 않게)
    item.querySelector(".record-title").textContent = record.title;
    item.querySelector(".record-comment").textContent = record.comment;
    item.querySelector(".delete-button").addEventListener("click", () => {
      deleteRecord(record.id);
    });
    list.appendChild(item);
  }

  // 기록이 하나도 없을 때만 안내 문구 보이기
  emptyMessage.style.display = filtered.length === 0 ? "block" : "none";
}

function render() {
  const category = CATEGORIES.find((c) => c.id === currentCategory);
  document.getElementById("form-title").textContent = `새 ${category.name} 기록`;
  document.getElementById("list-title").textContent = `${category.emoji} ${category.name} 기록`;
  renderTabs();
  renderStarInput();
  renderList();
}

// -----------------------------------------------------
// 기록 추가/삭제
// -----------------------------------------------------
form.addEventListener("submit", (event) => {
  event.preventDefault(); // 폼 제출 시 페이지가 새로고침되는 기본 동작 막기

  if (selectedRating === 0) {
    alert("별점을 골라주세요!");
    return;
  }

  records.push({
    id: Date.now(), // 지금 시각(밀리초)을 고유 번호로 사용
    category: currentCategory,
    title: document.getElementById("title").value.trim(),
    date: document.getElementById("date").value,
    rating: selectedRating,
    comment: document.getElementById("comment").value.trim(),
  });
  saveRecords();

  // 폼 비우기
  form.reset();
  setToday();
  selectedRating = 0;
  render();
});

function deleteRecord(id) {
  if (!confirm("이 기록을 삭제할까요?")) return;
  records = records.filter((record) => record.id !== id);
  saveRecords();
  render();
}

// 날짜 칸에 오늘 날짜를 기본으로 넣기
function setToday() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  document.getElementById("date").value = local.toISOString().slice(0, 10);
}

// 처음 시작할 때 한 번 실행
setToday();
render();
