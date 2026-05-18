const bat = document.getElementById("bat");
const scoreDisplay = document.getElementById("displayScore");
const gameArea = document.getElementById("gameArea");

let score = 0;
let batPosition = 380;
let objects = [];
let spawnLoop;
let moveLoop;

const settings = JSON.parse(localStorage.getItem("skySettings"));

let savedScore = sessionStorage.getItem("score");

if (savedScore) {
    score = parseInt(savedScore);
    scoreDisplay.innerText = score;
}
if (settings) {
    sessionStorage.setItem("difficulty", settings.difficulty);
}

const difficulty = sessionStorage.getItem("difficulty");

let speed = 5;

if (settings) {
    if (settings.difficulty === "easy") speed = 3;
    if (settings.difficulty === "medium") speed = 5;
    if (settings.difficulty === "hard") speed = 8;
}
 

document.addEventListener("keydown", function (e) {

    const maxRight = gameArea.clientWidth - bat.offsetWidth;

    if (e.key === "ArrowLeft" && batPosition >0) {
        batPosition -= 20;
    }

    if (e.key === "ArrowRight" && batPosition < maxRight) {
        batPosition += 20;
    }

    bat.style.left = batPosition + "px";
});

function createObject() {
    const x = Math.random() * gameArea.clientWidth;
    const obj = new FallingObject(x);

    objects.push(obj);
}

function FallingObject(x) {
    this.x = x;
    this.y = 0;
    this.speed = 2 + Math.random() * 3;

    this.element = document.createElement("div");
    this.element.classList.add("falling-object");

    this.element.style.left = this.x + "px";
    this.element.style.top = "0px";

    document.getElementById("gameArea").appendChild(this.element);

    this.move = function() {
        this.y += this.speed;
        this.element.style.top = this.y + "px";
    };
}

function checkCatch(obj, batPosition) {
    const batRight = batPosition + bat.offsetWidth;
    const objRight = obj.x + 30;

    const verticalHit = obj.y >= 400 && obj.y <=450;
    const horizontalHit = objRight >= batPosition && obj.x <= batRight;

    return verticalHit && horizontalHit;
}

function updateGame() {
    for (let i = objects.length - 1; i >= 0; i--) {
        let obj = objects[i];

        obj.move();

        if (checkCatch(obj, batPosition)) {
            score++;
            scoreDisplay.innerText = score;
            
            sessionStorage.setItem("score", score);

            obj.element.remove();
            objects.splice(i, 1);
            return;
        }

        if (obj.y > 480) {
            obj.element.remove();
            objects.splice(i, 1);

            alert("Game Over!");
            clearInterval(spawnLoop);
            clearInterval(moveLoop);
        }
    };
}

document.getElementById("startBtn").addEventListener("click", function () {
    
    score = 0;
    objects = [];

    scoreDisplay.innerHTML = score;

    clearInterval(spawnLoop);
    clearInterval(moveLoop);
    
    spawnLoop = setInterval(createObject, 1000);
    moveLoop = setInterval(updateGame, 30);
});

document.getElementById("resetBtn").addEventListener("click", function () {
    if (confirm("Reset game?")) {
        location.reload();
    }
});

document.getElementById("backBtn").addEventListener("click", function () {
    window.close();
});