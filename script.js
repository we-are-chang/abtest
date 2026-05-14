const rowsL = document.getElementById("rowsL");
const rowsR = document.getElementById("rowsR");
const addRowsButton = document.getElementById("addRowsButton");
const shuffleButton = document.getElementById("shuffleButton");
const mixShuffleButton = document.getElementById("mixShuffleButton");
const copyButton = document.getElementById("copyButton");
const result = document.getElementById("result");
const memo = document.getElementById("memo");

const INITIAL_ROWS = 5;
const ADD_ROWS_UNIT = 3;
const MAX_DISPLAY_PAIRS = 3;
const MEMO_STORAGE_KEY = "ab_shuffle_memo";

function fisherYatesShuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function createRow(side, index) {
  const row = document.createElement("div");
  row.className = "entry-row";
  row.dataset.side = side;

  const sideLabel = side === "L" ? "左" : "右";

  const input = document.createElement("input");
  input.type = "text";
  input.className = "entry-input";
  input.placeholder = `${sideLabel}${index + 1}`;

  row.append(input);

  return row;
}

function appendRows(container, side, count) {
  const currentCount = container.querySelectorAll(".entry-row").length;
  for (let i = 0; i < count; i += 1) {
    container.appendChild(createRow(side, currentCount + i));
  }
}

function initializeRows() {
  appendRows(rowsL, "L", INITIAL_ROWS);
  appendRows(rowsR, "R", INITIAL_ROWS);
}

function getFilledValues(container) {
  return [...container.querySelectorAll(".entry-row")]
    .map((row) => row.querySelector(".entry-input").value.trim())
    .filter(Boolean);
}

function renderResult(title, lines, notes = []) {
  const body = lines.length > 0 ? lines.join("\n") : "入力がありません。";
  const noteText = notes.length > 0 ? `\n\n---\n${notes.join("\n")}` : "";
  result.textContent = `${title}\n\n${body}${noteText}`;
}

function shuffleKeepGroups() {
  const arrayL = getFilledValues(rowsL);
  const arrayR = getFilledValues(rowsR);

  if (arrayL.length === 0 || arrayR.length === 0) {
    renderResult("左右そのまま", [], ["左と右の両方に入力してください。"]);
    return;
  }

  const shuffledL = fisherYatesShuffle(arrayL);
  const shuffledR = fisherYatesShuffle(arrayR);
  const pairCount = Math.min(shuffledL.length, shuffledR.length);
  const pairs = [];
  const displayCount = Math.min(pairCount, MAX_DISPLAY_PAIRS);
  for (let i = 0; i < displayCount; i += 1) {
    pairs.push(`${shuffledL[i]} × ${shuffledR[i]}`);
  }

  const notes = [];
  if (pairCount > displayCount) {
    notes.push(`ほかに ${pairCount - displayCount}組あります。`);
  }
  if (shuffledL.length > pairCount) {
    notes.push(`使わない左: ${shuffledL.slice(pairCount).join(" / ")}`);
  }
  if (shuffledR.length > pairCount) {
    notes.push(`使わない右: ${shuffledR.slice(pairCount).join(" / ")}`);
  }

  renderResult("左右そのまま", pairs, notes);
}

function shuffleMixed() {
  const arrayL = getFilledValues(rowsL);
  const arrayR = getFilledValues(rowsR);
  const all = [...arrayL, ...arrayR];

  if (all.length < 2) {
    renderResult("全部まとめる", [], ["2つ以上入力してください。"]);
    return;
  }

  const shuffledAll = fisherYatesShuffle(all);
  const pairs = [];
  const totalPairCount = Math.floor(shuffledAll.length / 2);
  const displayPairCount = Math.min(totalPairCount, MAX_DISPLAY_PAIRS);
  for (let i = 0; i < displayPairCount * 2; i += 2) {
    pairs.push(`${shuffledAll[i]} × ${shuffledAll[i + 1]}`);
  }

  const notes = [];
  if (totalPairCount > displayPairCount) {
    notes.push(`ほかに ${totalPairCount - displayPairCount}組あります。`);
  }
  if (shuffledAll.length % 2 !== 0) {
    const last = shuffledAll[shuffledAll.length - 1];
    notes.push(`余り: ${last}`);
    notes.push("次に回すか、ダミーを使えます。");
  }

  renderResult("全部まとめる", pairs, notes);
}

async function copyResult() {
  const value = result.textContent || "";
  if (!value || value.startsWith("ここに、ならべかえの けっか")) {
    return;
  }

  try {
    await navigator.clipboard.writeText(value);
    copyButton.textContent = "コピー完了";
    setTimeout(() => {
      copyButton.textContent = "コピー";
    }, 1200);
  } catch {
    copyButton.textContent = "コピー失敗";
    setTimeout(() => {
      copyButton.textContent = "コピー";
    }, 1200);
  }
}

addRowsButton.addEventListener("click", () => {
  appendRows(rowsL, "L", ADD_ROWS_UNIT);
  appendRows(rowsR, "R", ADD_ROWS_UNIT);
});

shuffleButton.addEventListener("click", shuffleKeepGroups);
mixShuffleButton.addEventListener("click", shuffleMixed);
copyButton.addEventListener("click", copyResult);

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
    if (event.shiftKey) {
      shuffleMixed();
      return;
    }
    shuffleKeepGroups();
  }
});

function restoreMemo() {
  memo.value = localStorage.getItem(MEMO_STORAGE_KEY) || "";
}

memo.addEventListener("input", () => {
  localStorage.setItem(MEMO_STORAGE_KEY, memo.value);
});

initializeRows();
restoreMemo();
