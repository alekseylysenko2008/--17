const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let score = 0;
let lives = 3;
let level = 0;

const levels = [
    (c, r) => 1,
    (c, r) => ((c + r) % 2 === 0 ? 0 : 1),
    (c, r) => (r % 2 === 0 ? 0 : 1),
    (c, r) => (c % 2 === 0 ? 0 : 1),
    (c, r) => (c === 0 || r === 0 || c === 7 || r === 4 ? 1 : 0)
];

const ball = {
    x: 335,
    y: 400,
    r: 10,
    dx: 3,
    dy: -3
};

const paddle = {
    x: 270,
    y: 420,
    w: 120,
    h: 15,
    speed: 7,
    left: false,
    right: false
};

const ROWS = 5;
const COLS = 8;
let bricks = [];

function createLevel() {
    bricks = [];

    for (let c = 0; c < COLS; c++) {
        bricks[c] = [];
        for (let r = 0; r < ROWS; r++) {
            bricks[c][r] = {
                x: 0,
                y: 0,
                active: levels[level](c, r)
            };
        }
    }
}

createLevel();

document.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") paddle.right = true;
    if (e.key === "ArrowLeft") paddle.left = true;
});

document.addEventListener("keyup", e => {
    if (e.key === "ArrowRight") paddle.right = false;
    if (e.key === "ArrowLeft") paddle.left = false;
});

function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = "orange";
    ctx.fill();
}

function drawPaddle() {
    ctx.fillStyle = "blue";
    ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
}

function drawBricks() {
    for (let c = 0; c < COLS; c++) {
        for (let r = 0; r < ROWS; r++) {
            let b = bricks[c][r];
            if (!b.active) continue;

            let bx = c * 80 + 20;
            let by = r * 30 + 50;

            b.x = bx;
            b.y = by;

            ctx.fillStyle = ["green","purple","red","teal","black"][level];
            ctx.fillRect(bx, by, 70, 20);
        }
    }
}

function drawUI() {
    ctx.fillStyle = "black";
    ctx.fillText(`Score: ${score}`, 20, 20);
    ctx.fillText(`Lives: ${lives}`, 580, 20);
    ctx.fillText(`Level: ${level + 1}`, 300, 20);
}

function collision() {
    for (let c = 0; c < COLS; c++) {
        for (let r = 0; r < ROWS; r++) {
            let b = bricks[c][r];
            if (!b.active) continue;

            if (
                ball.x > b.x &&
                ball.x < b.x + 70 &&
                ball.y > b.y &&
                ball.y < b.y + 20
            ) {
                ball.dy *= -1;
                b.active = 0;
                score += 10;
            }
        }
    }
}

function nextLevel() {
    if (bricks.flat().every(b => !b.active)) {
        level++;

        if (level >= levels.length) {
            alert("You win!");
            location.reload();
            return;
        }

        alert("Next level!");
        reset();
        createLevel();
    }
}

function reset() {
    ball.x = 335;
    ball.y = 400;
    paddle.x = 270;
}

function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBricks();
    drawBall();
    drawPaddle();
    drawUI();

    collision();
    nextLevel();

    ball.x += ball.dx;
    ball.y += ball.dy;

    if (ball.x < 0 || ball.x > canvas.width) ball.dx *= -1;
    if (ball.y < 0) ball.dy *= -1;

    if (
        ball.y + ball.r > paddle.y &&
        ball.x > paddle.x &&
        ball.x < paddle.x + paddle.w
    ) {
        ball.dy *= -1;
    }

    if (ball.y > canvas.height) {
        lives--;
        if (lives === 0) {
            alert("Game over");
            location.reload();
        } else {
            reset();
        }
    }

    if (paddle.left) paddle.x -= paddle.speed;
    if (paddle.right) paddle.x += paddle.speed;

    requestAnimationFrame(update);
}

update();