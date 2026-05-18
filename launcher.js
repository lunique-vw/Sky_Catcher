const playerName = document.getElementById("playerName");
const difficulty = document.getElementById("difficulty");

document.getElementById("saveSettingsBtn").addEventListener("click", function () {
    
    const name = playerName.value;
    const diff = difficulty.value;

    if (name.trim() === "") {
        alert("Enter your name");
        return;
    }

    const settings = {
    name: name, difficulty: diff
    };

    localStorage.setItem("skySettings", JSON.stringify(settings));

    document.cookie = "playerName=" + name;

    alert("Settings saved: " + name + " - " + diff);
});

document.getElementById("loadSettingsBtn").addEventListener("click", function () {

    const saved = JSON.parse(localStorage.getItem("skySettings"));

    if (!saved) {
        alert("No saved data");
        return;
    }

    playerName.value = saved.name;
    difficulty.value = saved.difficulty;

    alert("Settings loaded");
});

document.getElementById("resetSettingsBtn").addEventListener("click", function () {

    if (confirm("Are you sure you want to reset?")) {
        document.getElementById("setupForm").reset();
    }
});

document.getElementById("openGameBtn").addEventListener("click", function () {
    window.open("game.html", "_blank");
});

