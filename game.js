// game.js
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");

let score = 0;
let lives = 3;
let gameRunning = false;

// Entities
let player = { x: 400, y: 450, w: 40, h: 20, color: "#00FF00", speed: 7 };
let bullets = [];
let invaders = [];
let keys = {};

// Invader Config
const rows = 4;
const cols = 8;
const invaderW = 40;
const invaderH = 30;
const colors = ["#FF5555", "#55FF55", "#5555FF", "#FFFF55"];

function initGame() {
    if (gameRunning) return;
    gameRunning = true;
    score = 0;
    lives = 3;
    scoreEl.innerText = score;
    livesEl.innerText = lives;
    createInvaders();
    requestAnimationFrame(gameLoop);
}

function createInvaders() {
    invaders = [];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            invaders.push({
                x: c * 70 + 100,
                y: r * 50 + 50,
                w: invaderW,
                h: invaderH,
                color: colors[r],
                alive: true
            });
        }
    }
}

// Controls
window.addEventListener("keydown", (e) => { keys[e.key.toLowerCase()] = true; });
window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

function handleInput() {
    if (keys["arrowleft"] && player.x > 0) player.x -= player.speed;
    if (keys["arrowright"] && player.x < canvas.width - player.x) player.x += player.speed;
    if (keys["f"]) {
        if (bullets.length < 3) { // Limit fire rate
            bullets.push({ x: player.x + player.w / 2, y: player.y, speed: 8 });
            keys["f"] = false; // Prevent rapid auto-fire
        }
    }
}

function update() {
    handleInput();

    // Move Bullets
    bullets.forEach((b, i) => {
        b.y -= b.speed;
        if (b.y < 0) bullets.splice(i, 1);
    });

    // Collision Detection
    bullets.forEach((b, bi) => {
        invaders.forEach((inv) => {
            if (inv.alive && b.x > inv.x && b.x < inv.x + inv.w && b.y > inv.y && b.y < inv.y + inv.h) {
                inv.alive = false;
                bullets.splice(bi, 1);
                score += 10;
                scoreEl.innerText = score;
            }
        });
    });

    // Simple Invader Movement & Game Over Logic
    let moveDown = false;
    invaders.forEach(inv => {
        if (inv.alive && (inv.y + inv.h >= player.y)) {
            lives--;
            livesEl.innerText = lives;
            createInvaders(); // Reset invaders if they reach player
            if (lives <= 0) {
                alert("Game Over! Score: " + score);
                gameRunning = false;
                document.getElementById('game-container').style.display = 'none';
            }
        }
    });

    // Check if all dead
    if (invaders.every(inv => !inv.alive)) {
        createInvaders(); // Level up/Reset
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Player
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.w, player.h);

    // Draw Invaders
    invaders.forEach(inv => {
        if (inv.alive) {
            ctx.fillStyle = inv.color;
            ctx.fillRect(inv.x, inv.y, inv.w, inv.h);
        }
    });

    // Draw Bullets
    ctx.fillStyle = "white";
    bullets.forEach(b => {
        ctx.fillRect(b.x, b.y, 4, 10);
    });
}

function gameLoop() {
    if (!gameRunning) return;
    update();
    draw();
    requestAnimationFrame(gameLoop);
}