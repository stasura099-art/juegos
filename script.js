const board = document.getElementById("board");
const scoreEl = document.getElementById("score");
const movesEl = document.getElementById("moves");
const restartBtn = document.getElementById("restartBtn");
const messageEl = document.getElementById("message");

const width = 8;
const totalCells = width * width;
const candyTypes = ["🍓", "🍋", "🍇", "🍬", "🍭", "🧁"];

let candies = [];
let selectedIndex = null;
let score = 0;
let moves = 30;
let busy = false;
let gameOver = false;

function randomCandy() {
  return candyTypes[Math.floor(Math.random() * candyTypes.length)];
}

function createBoard() {
  board.innerHTML = "";
  candies = [];

  for (let i = 0; i < totalCells; i++) {
    candies.push(randomCandy());

    const cell = document.createElement("div");
    cell.className = "cell";
    cell.dataset.index = i;
    cell.addEventListener("click", () => handleCellClick(i));
    board.appendChild(cell);
  }

  removeInitialMatches();
  render();
}

function render() {
  const cells = document.querySelectorAll(".cell");

  cells.forEach((cell, index) => {
    cell.textContent = candies[index] || "";
    cell.classList.toggle("selected", index === selectedIndex);
  });

  scoreEl.textContent = score;
  movesEl.textContent = moves;
}

function handleCellClick(index) {
  if (busy || gameOver) return;

  if (selectedIndex === null) {
    selectedIndex = index;
    render();
    return;
  }

  if (selectedIndex === index) {
    selectedIndex = null;
    render();
    return;
  }

  if (!areNeighbors(selectedIndex, index)) {
    selectedIndex = index;
    render();
    return;
  }

  swapAndCheck(selectedIndex, index);
}

function areNeighbors(a, b) {
  const sameRow = Math.floor(a / width) === Math.floor(b / width);
  const horizontal = sameRow && Math.abs(a - b) === 1;
  const vertical = Math.abs(a - b) === width;

  return horizontal || vertical;
}

async function swapAndCheck(a, b) {
  busy = true;

  swap(a, b);
  selectedIndex = null;
  render();

  await wait(150);

  const matches = findMatches();

  if (matches.size === 0) {
    swap(a, b);
    render();
    busy = false;
    return;
  }

  moves--;
  await resolveBoard();

  if (moves <= 0) {
    endGame();
  }

  busy = false;
  render();
}

function swap(a, b) {
  const temp = candies[a];
  candies[a] = candies[b];
  candies[b] = temp;
}

async function resolveBoard() {
  let matches = findMatches();

  while (matches.size > 0) {
    markMatches(matches);
    score += matches.size * 10;
    render();

    await wait(250);

    clearMatches(matches);
    dropCandies();
    fillEmptySpaces();
    render();

    await wait(180);

    matches = findMatches();
  }
}

function findMatches() {
  const matched = new Set();

  for (let row = 0; row < width; row++) {
    let count = 1;

    for (let col = 1; col < width; col++) {
      const current = row * width + col;
      const previous = current - 1;

      if (candies[current] && candies[current] === candies[previous]) {
        count++;
      } else {
        if (count >= 3) {
          for (let k = 0; k < count; k++) {
            matched.add(previous - k);
          }
        }

        count = 1;
      }
    }

    if (count >= 3) {
      const end = row * width + width - 1;

      for (let k = 0; k < count; k++) {
        matched.add(end - k);
      }
    }
  }

  for (let col = 0; col < width; col++) {
    let count = 1;

    for (let row = 1; row < width; row++) {
      const current = row * width + col;
      const previous = current - width;

      if (candies[current] && candies[current] === candies[previous]) {
        count++;
      } else {
        if (count >= 3) {
          for (let k = 0; k < count; k++) {
            matched.add(previous - k * width);
          }
        }

        count = 1;
      }
    }

    if (count >= 3) {
      const end = (width - 1) * width + col;

      for (let k = 0; k < count; k++) {
        matched.add(end - k * width);
      }
    }
  }

  return matched;
}

function markMatches(matches) {
  const cells = document.querySelectorAll(".cell");

  matches.forEach(index => {
    cells[index].classList.add("matched");
  });
}

function clearMatches(matches) {
  matches.forEach(index => {
    candies[index] = null;
  });

  document.querySelectorAll(".cell").forEach(cell => {
    cell.classList.remove("matched");
  });
}

function dropCandies() {
  for (let col = 0; col < width; col++) {
    const column = [];

    for (let row = width - 1; row >= 0; row--) {
      const index = row * width + col;

      if (candies[index]) {
        column.push(candies[index]);
      }
    }

    for (let row = width - 1; row >= 0; row--) {
      const index = row * width + col;
      candies[index] = column[width - 1 - row] || null;
    }
  }
}

function fillEmptySpaces() {
  for (let i = 0; i < totalCells; i++) {
    if (!candies[i]) {
      candies[i] = randomCandy();
    }
  }
}

function removeInitialMatches() {
  let matches = findMatches();

  while (matches.size > 0) {
    matches.forEach(index => {
      candies[index] = randomCandy();
    });

    matches = findMatches();
  }
}

function endGame() {
  gameOver = true;
  messageEl.classList.remove("hidden");
  messageEl.innerHTML = `Juego terminado<br />Puntuación: ${score}`;
}

function restartGame() {
  score = 0;
  moves = 30;
  selectedIndex = null;
  busy = false;
  gameOver = false;
  messageEl.classList.add("hidden");
  createBoard();
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

restartBtn.addEventListener("click", restartGame);

createBoard();
