const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const boardEl = document.getElementById("board");
const cells = document.querySelectorAll(".cell");
const statusEl = document.getElementById("status");
const scoreXEl = document.getElementById("score-x");
const scoreOEl = document.getElementById("score-o");
const scoreDrawEl = document.getElementById("score-draw");
const newGameBtn = document.getElementById("new-game");
const resetScoresBtn = document.getElementById("reset-scores");
const modeBtns = document.querySelectorAll(".mode-btn");

let board = Array(9).fill(null);
let currentPlayer = "X";
let gameOver = false;
let mode = "pvp";
let scores = { X: 0, O: 0, draw: 0 };

function getWinner() {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: null, line: null };
  }
  return null;
}

function updateStatus() {
  if (gameOver) return;
  if (mode === "cpu" && currentPlayer === "O") {
    statusEl.textContent = "Computer gândește...";
  } else {
    statusEl.textContent = `Rândul lui ${currentPlayer}`;
  }
}

function renderBoard() {
  cells.forEach((cell, i) => {
    cell.textContent = board[i] || "";
    cell.className = "cell";
    if (board[i]) cell.classList.add(board[i].toLowerCase());
    cell.disabled = gameOver || board[i] !== null;
  });
}

function highlightWin(line) {
  line.forEach((i) => cells[i].classList.add("win"));
}

function endGame(result) {
  gameOver = true;
  cells.forEach((cell) => (cell.disabled = true));

  if (result.winner) {
    highlightWin(result.line);
    statusEl.textContent = `${result.winner} a câștigat!`;
    scores[result.winner]++;
    scoreXEl.textContent = scores.X;
    scoreOEl.textContent = scores.O;
  } else {
    statusEl.textContent = "Egalitate!";
    scores.draw++;
    scoreDrawEl.textContent = scores.draw;
  }
}

function makeMove(index) {
  if (gameOver || board[index] !== null) return false;
  board[index] = currentPlayer;
  renderBoard();

  const result = getWinner();
  if (result) {
    endGame(result);
    return true;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  updateStatus();
  return true;
}

function getBestMove() {
  const empty = board.map((v, i) => v === null ? i : null).filter((i) => i !== null);

  for (const i of empty) {
    board[i] = "O";
    if (getWinner()?.winner === "O") {
      board[i] = null;
      return i;
    }
    board[i] = null;
  }

  for (const i of empty) {
    board[i] = "X";
    if (getWinner()?.winner === "X") {
      board[i] = null;
      return i;
    }
    board[i] = null;
  }

  if (board[4] === null) return 4;

  const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];

  return empty[Math.floor(Math.random() * empty.length)];
}

function cpuMove() {
  if (gameOver) return;
  const move = getBestMove();
  makeMove(move);
}

function handleCellClick(e) {
  const index = parseInt(e.target.dataset.index, 10);
  if (!makeMove(index)) return;

  if (!gameOver && mode === "cpu" && currentPlayer === "O") {
    setTimeout(cpuMove, 400);
  }
}

function newGame() {
  board = Array(9).fill(null);
  currentPlayer = "X";
  gameOver = false;
  cells.forEach((cell) => cell.classList.remove("win"));
  renderBoard();
  updateStatus();
}

function resetScores() {
  scores = { X: 0, O: 0, draw: 0 };
  scoreXEl.textContent = "0";
  scoreOEl.textContent = "0";
  scoreDrawEl.textContent = "0";
}

function setMode(newMode) {
  mode = newMode;
  modeBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === newMode);
  });
  newGame();
}

cells.forEach((cell) => cell.addEventListener("click", handleCellClick));
newGameBtn.addEventListener("click", newGame);
resetScoresBtn.addEventListener("click", resetScores);
modeBtns.forEach((btn) => btn.addEventListener("click", () => setMode(btn.dataset.mode)));

newGame();
