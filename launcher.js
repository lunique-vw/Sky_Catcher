const playerName = document.getElementById("playerName");
const difficulty = document.getElementById("difficulty");
const previewText = document.getElementById("previewText");

function getSelectedBatColour() {
    const selected = document.querySelector("input[name='batColour']:checked");
    return selected? selected.value : "blue";
}

// Change 1: Settings validation, settings sav, and live preview display
/* const settings = {
    name: name, difficulty: diff
    };

    localStorage.setItem("skySettings", JSON.stringify(settings));
*/
// Replaced with:

function collectSettings() {
    const name = playerName.value.trim();

    if (name === "") {
        alert("Enter your name before continuing");
        playerName.focus();
        return null;
    }

    return {
        name: name,
        difficulty: difficulty.value,
        batColour: getSelectedBatColour(),
        doubleScore: document.getElementById("doubleScore").checked,
        showShadow: document.getElementById("showShadow").checked,
        randomSizes: document.getElementById("randomSizes").checked
    };
}

function saveSettings(showAlert) {
    const settings = collectSettings();

    if (!settings) {
        return false;
    }

    localStorage.setItem("skySettings", JSON.stringify(settings));
    document.cookie = "playerName=" + settings.name;
    updatePreview(settings);

    if (showAlert) {
        alert("Settings saved: " + settings.name + " - " + settings.difficulty);
    }

    return true;
}

function updatePreview(settings) {
    if (!settings) {
        previewText.innerHTML = "No settings selected";
        return;
    }

    previewText.innerHTML =
        "Player: " + settings.name + "<br>" +
        "Difficulty: " + settings.difficulty + "<br>" +
        "Bat colour: " + settings.batColour + "<br>" +
        "Double score: " + (settings.doubleScore ? "Yes" : "No") + "<br>" +
        "Shadow: " + (settings.showShadow ? "Yes" : "No") + "<br>" +
        "Random sizes: " + (settings.randomSizes ? "Yes" : "No");
}
// End change 1

//Change 2: Load settings and preview
/* playerName.value = saved.name;
    difficulty.value = saved.difficulty;
*/
//Replaced with:

document.getElementById("loadSettingsBtn").addEventListener("click", function () {

    const saved = JSON.parse(localStorage.getItem("skySettings"));

    if (!saved) {
        alert("No saved settings");
        return;
    }

    playerName.value = saved.name || "";
    difficulty.value = saved.difficulty || "medium";

    const colour = saved.batColour || "blue";
    const colourOption = document.querySelector("input[name='batColour'][value='" + colour + "']");

    if (colourOption) {
        colourOption.checked = true;
    }

    document.getElementById("doubleScore").checked = saved.doubleScore === true;
    document.getElementById("showShadow").checked = saved.showShadow !== false;
    document.getElementById("randomSizes").checked = saved.randomSizes === true;

    updatePreview(saved);
    alert("Settings loaded");
});
//End change 2

//Change 3: open game only after settings are saved right
/* 
window.open("game.html", "_blank");
*/
//Replaced with:
document.getElementById("openGameBtn").addEventListener("click", function () {
    if (saveSettings(false)) {
        window.open("game.html", "_blank");
    }
});
//End change 3

document.getElementById("saveSettingsBtn").addEventListener("click", function () {
    saveSettings(true);
});

document.getElementById("resetSettingsBtn").addEventListener("click", function () {

    if (confirm("Are you sure you want to reset?")) {
        document.getElementById("setupForm").reset();
        localStorage.removeItem("skySettings");
        updatePreview(null);
    }
});

const savedSettings = JSON.parse(localStorage.getItem("skySettings"));
if (savedSettings) {
    updatePreview(savedSettings);
}



