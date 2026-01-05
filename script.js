const board = document.querySelector('.board');
const startbtn = document.querySelector('.start-game .btn');
const modal = document.querySelector('.modal');
const restartGameModal = document.querySelector('.restart-game');
const startGameModal = document.querySelector('.start-game');
const restartbtn = document.querySelector('.restart-game i');
const scoreDisplay = document.querySelector('#score');
const highScoreDisplay = document.querySelector('#high-score');
const timeElement = document.querySelector('#time');

/* ---------------- SCORE ---------------- */
let highScore = localStorage.getItem('highScore') || 0;
let score = 0;
highScoreDisplay.innerText = highScore;

/* ---------------- TIME ---------------- */
let time = 0;
let timeIntervalId = null;

/* ---------------- GAME ---------------- */
let intervalId = null;
let direction = 'down';

/* ---------------- GRID ---------------- */
const blockHeight = 40;
const blockWidth = 40;

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

// Set grid
board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
board.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

const blocks = [];

/* ---------------- SNAKE ---------------- */
const snake = [{ x: 1, y: 3 }];
let food = {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols)
};

/* ---------------- CREATE GRID ---------------- */
for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
        const block = document.createElement('div');
        block.classList.add('block');
        board.appendChild(block);
        blocks[`${r}-${c}`] = block;
    }
}

/* ---------------- CLEAR BOARD ---------------- */
function clearBoard() {
    for (let key in blocks) {
        blocks[key].classList.remove('fill', 'head', 'food');
    }
}

/* ---------------- TIMER ---------------- */
function startTimer() {
    clearInterval(timeIntervalId);
    time = 0;
    timeElement.innerText = "00:00";

    timeIntervalId = setInterval(() => {
        time++;
        const minutes = Math.floor(time / 60);
        const seconds = time % 60;

        timeElement.innerText =
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }, 1000);
}

function stopTimer() {
    clearInterval(timeIntervalId);
}

function endGame() {
    clearInterval(intervalId);
    stopTimer();
    clearBoard();

    modal.style.display = 'flex';
    startGameModal.style.display = 'none';
    restartGameModal.style.display = 'block';
    restartGameModal.querySelector('h3').innerText =
        `Game Over! Your Score: ${score}`;
}

/* ---------------- GAME LOOP ---------------- */
function render() {
    let head = { ...snake[0] };

    if (direction === 'right') head.y++;
    else if (direction === 'left') head.y--;
    else if (direction === 'up') head.x--;
    else if (direction === 'down') head.x++;

    /* 🚧 WALL COLLISION */
    if (head.x < 0 || head.y < 0 || head.x >= rows || head.y >= cols) {
        endGame();
        return;
    }

    /* 🐍 SELF COLLISION */
    if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
        endGame();
        return;
    }

    /* 🍎 FOOD */
    let ate = head.x === food.x && head.y === food.y;
    if (ate) {
        food = {
            x: Math.floor(Math.random() * rows),
            y: Math.floor(Math.random() * cols)
        };
        score += 10;
        scoreDisplay.innerText = score;

        if (score > highScore) {
            highScore = score;
            highScoreDisplay.innerText = highScore;
            localStorage.setItem('highScore', highScore);
        }
    }

    /* MOVE */
    snake.unshift(head);
    if (!ate) snake.pop();

    /* 🧹 CLEAR BOARD */
    clearBoard();

    /* 🎨 DRAW SNAKE */
    snake.forEach((seg, index) => {
        const block = blocks[`${seg.x}-${seg.y}`];
        block.classList.add(index === 0 ? 'head' : 'fill');
    });

    /* DRAW FOOD */
    blocks[`${food.x}-${food.y}`].classList.add('food');
}

/* ---------------- CONTROLS ---------------- */
addEventListener("keydown", (e) => {
    if (e.key === 'ArrowRight' && direction !== 'left') direction = 'right';
    else if (e.key === 'ArrowLeft' && direction !== 'right') direction = 'left';
    else if (e.key === 'ArrowUp' && direction !== 'down') direction = 'up';
    else if (e.key === 'ArrowDown' && direction !== 'up') direction = 'down';
});

/* ---------------- START ---------------- */
startbtn.addEventListener('click', () => {
    modal.style.display = 'none';
    clearInterval(intervalId);
    intervalId = setInterval(render, 300);
    startTimer();
});

/* ---------------- RESTART (FIXED) ---------------- */
restartbtn.addEventListener('click', () => {
    clearBoard(); // ✅ FIX: remove old snake & food

    snake.length = 0;
    snake.push({ x: 1, y: 3 });

    food = {
        x: Math.floor(Math.random() * rows),
        y: Math.floor(Math.random() * cols)
    };

    direction = 'down';
    score = 0;
    scoreDisplay.innerText = score;

    clearInterval(intervalId);
    intervalId = setInterval(render, 300);

    startTimer();
    modal.style.display = 'none';
});
