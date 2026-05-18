const bat = document.getElementById("bat");
const scoreDisplay = document.getElementById("displayScore");
const caughtDisplay = document.getElementById("displayCaught");
const missedDisplay = document.getElementById("displayMissed");
const livesDisplay = document.getElementById("displayLives");
const playerDisplay = document.getElementById("displayPlayer");
const difficultyDisplay = document.getElementById("displayDifficulty");
const messageArea = document.getElementById("messageArea");
const logArea = document.getElementById("logArea");
const gameArea = document.getElementById("gameArea");

let score = 0;
let caught = 0;
let missed = 0;
let lives = 3;
let batPosition = 380;
let objects = [];
let spawnLoop;
let moveLoop;
let isPaused = false;
let isGameRunning = false;

const settings = JSON.parse(localStorage.getItem("skySettings")) || {
    name: "Player",
    difficulty: "medium",
    batColour: "blue",
    doubleScore: false,
    showShadow: true,
    randomSizes: false
};

let speed = 5;
let spawnRate = 1000;

//Change 4: display settings on game page
/* if (settings) {
    sessionStorage.setItem("difficulty", settings.difficulty);
}
*/
//Replace with:
function applySettings() {
    playerDisplay.innerText = settings.name || "Player";
    difficultyDisplay.innerText = settings.difficulty || "medium";

    if (settings.difficulty === "easy") {
        speed = 2;
        spawnRate = 1400;
        bat.style.width = "160px";
    } 
    else if (settings.difficulty === "hard") {
        speed = 7;
        spawnRate = 1000;
        bat.style.width = "110px";
    }
    else {
        speed = 4;
        spawnRate = 1200;
        bat.style.width = "140px";
    }

    if (settings.batColour === "green") {
        bat.style.backgroundColor = "#048031";
    }
    else if (settings.batColour === "red") {
        bat.style.backgroundColor = "#c40909";
    }
    else {
        bat.style.backgroundColor = "#1448b8"
    }

    if (settings.showShadow) {
        bat.classList.add("shadow");
    }
    else {
        bat.classList.remove("shadow");
    }
}
//End change 4

function updateDisplays() {
    scoreDisplay.innerText = score;
    caughtDisplay.innerText = caught;
    missedDisplay.innerText = missed;
    livesDisplay.innerText = lives;
}

function showMessage(message) {
    messageArea.innerText = message;
}

function addLog (message) {
    const entry = document.createElement("div");
    entry.className = "log-entry";
    entry.innerText = new Date().toLocaleDateString() + " - " + message;
    logArea.prepend(entry);
}

function clearObjects() {
    objects.forEach(function (obj) {
        obj.element.remove();
    });
    objects = [];
}

//change 5: game starts and resets correctly
/* document.getElementById("startBtn").addEventListener("click", function () {
    score = 0;
    objects = [];
    scoreDisplay.innerHTML = score;
*/
//Replace with:
function startGame() {
    clearInterval(spawnLoop);
    clearInterval(moveLoop);
    clearObjects();

    score = 0;
    caught = 0;
    missed = 0;
    lives = 3;
    isPaused = false;
    isGameRunning =true;

    batPosition = Math.max(0, (gameArea.clientWidth - bat.offsetWidth) / 2);
    bat.style.left = batPosition + "px";

    updateDisplays();
    showMessage("game started, use arrows");
    addLog("game started");

    spawnLoop = setInterval(createObject, spawnRate);
    moveLoop = setInterval(updateGame, 30);
}
//end change 5

//change 6: keyboard movements
/*  if (e.key === "ArrowLeft" && batPosition >0) {
        batPosition -= 20;
    }
    if (e.key === "ArrowRight" && batPosition < maxRight) {
        batPosition += 20;
    }
*/
//replace with:
document.addEventListener("keydown", function (e) {
    if (!isGameRunning || isPaused) {
        return;
    }

    const maxRight = gameArea.clientWidth - bat.offsetWidth;

    if (e.key === "ArrowLeft") {
        batPosition = Math.max(0, batPosition - 25);
    }
    if (e.key === "ArrowRight") {
        batPosition = Math.min(maxRight, batPosition + 25);
    }

    bat.style.left = batPosition + "px";
});
//end change 6;

function createObject() {
    if (!isGameRunning || isPaused) {
        return;
    }

    const objectSize = settings.randomSizes ? 25 + Math.random() * 25 : 40;
    const x = Math.random() * (gameArea.clientWidth - objectSize);
    const obj = new FallingObject(x, objectSize);

    objects.push(obj);
}

function FallingObject(x, size) {
    this.x = x;
    this.y = 0;
    this.size = size;
    this.speed = speed + Math.random() * 2;

    this.element = document.createElement("div");
    this.element.classList.add("falling-object");

    this.element.style.left = this.x + "px";
    this.element.style.top = "0px";
    this.element.style.width = this.size + "px";
    this.element.style.height = this.size + "px";

    gameArea.appendChild(this.element);

    this.move = function () {
        this.y += this.speed;
        this.element.style.top = this.y + "px";
    };
}

function checkCatch(obj) {
    const batLeft = batPosition;
    const batRight = batPosition + bat.offsetWidth;
    const batTop = gameArea.clientHeight - 32;

    const objLeft = obj.x;
    const objRight = obj.x + obj.size;
    const objBottom = obj.y + obj.size;

    const verticalHit = objBottom >= batTop && obj.y <= batTop + bat.offsetHeight;
    const horizontalHit = objRight >= batLeft && objLeft <= batRight;

    return verticalHit && horizontalHit;
}

//change 7: fields at the top of game page
/* alert("Game Over!");
    clearInterval(spawnLoop);
    clearInterval(moveLoop);
*/
//replace with:
function updateGame() {
    if (!isGameRunning || isPaused) {
        return;
    }

    for (let i = objects.length - 1; i >= 0; i--) {
        let obj = objects[i];
        obj.move();

        if (checkCatch(obj)) {
            const points = settings.doubleScore ? 2 : 1;
            score += points;
            caught++;
            updateDisplays();
            addLog("Object caught. +" + points + " point(s).");

            obj.element.remove();
            objects.splice(i, 1);
            continue;
        }

        if (obj.y > gameArea.clientHeight) {
            missed++;
            lives--;
            updateDisplays();
            addLog("Object missed. Lives left: " + lives);

            obj.element.remove();
            objects.splice(i, 1);

            if (lives <= 0) {
                endGame();
                return;
            }
        }
    }
}

function endGame() {
    isGameRunning = false;
    clearInterval(spawnLoop);
    clearInterval(moveLoop);
    clearObjects();
    showMessage("Game over! Final score: " + score + ". Click Start Game to play again.");
    addLog("Game ended. Final score: " + score + ".");
}
//end change 7

//change 8: buttons on game page
/*if (confirm("Reset game?")) {
        location.reload();
    }
*/
//replace with:
document.getElementById("startBtn").addEventListener("click", startGame);

document.getElementById("pauseBtn").addEventListener("click", function () {
    if (!isGameRunning) {
        showMessage("Start the game before using pause.");
        return;
    }

    isPaused = !isPaused;
    showMessage(isPaused ? "Game paused." : "Game resumed.");
    addLog(isPaused ? "Game paused." : "Game resumed.");
});

document.getElementById("saveBtn").addEventListener("click", function () {
    const session = {
        score: score,
        caught: caught,
        missed: missed,
        lives: lives
    };

    sessionStorage.setItem("skyGameSession", JSON.stringify(session));
    showMessage("Session saved.");
    addLog("Session saved.");
});

document.getElementById("loadBtn").addEventListener("click", function () {
    const session = JSON.parse(sessionStorage.getItem("skyGameSession"));

    if (!session) {
        showMessage("No saved session found.");
        return;
    }

    score = session.score;
    caught = session.caught;
    missed = session.missed;
    lives = session.lives;
    updateDisplays();
    showMessage("Session loaded. Click Start Game to begin a new active round.");
    addLog("Session loaded.");
});

document.getElementById("resetBtn").addEventListener("click", function () {
    if (confirm("Reset game?")) {
        clearInterval(spawnLoop);
        clearInterval(moveLoop);
        clearObjects();
        score = 0;
        caught = 0;
        missed = 0;
        lives = 3;
        isPaused = false;
        isGameRunning = false;
        updateDisplays();
        showMessage("Game reset. Click Start Game when ready.");
        addLog("Game reset.");
    }
});

document.getElementById("backBtn").addEventListener("click", function () {
    window.location.href = "index.html";
});
//end change 8

applySettings();
updateDisplays();
showMessage("Click Start Game when ready");
addLog("Game page loaded");