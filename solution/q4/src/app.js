// CYSE 411 Exam Application - SECURE VERSION
// All fixes include explanation of WHAT changed, WHY, and CONSEQUENCES

const loadBtn = document.getElementById("loadBtn");
const saveBtn = document.getElementById("saveSession");
const loadSessionBtn = document.getElementById("loadSession");

loadBtn.addEventListener("click", loadProfile);
saveBtn.addEventListener("click", saveSession);
loadSessionBtn.addEventListener("click", loadSession);

let currentProfile = null;


/* -------------------------
   Q4.A JSON Input Validation
-------------------------- */

function loadProfile() {

    const text = document.getElementById("profileInput").value;

    let profile;

    try {
        // FIX: Wrap JSON parsing in try/catch
        // WHY: Prevents application crash on malformed JSON
        // CONSEQUENCE: Without this, attacker can crash app (DoS)
        profile = JSON.parse(text);

    } catch (e) {
        alert("Invalid JSON input");
        return; // FAIL SAFE
    }

    // FIX: Validate structure and required fields
    // WHY: Do NOT trust external input (browser = attacker-controlled)
    // CONSEQUENCE: Attacker could inject unexpected structure or malicious data

    if (
        typeof profile !== "object" ||
        profile === null ||
        typeof profile.username !== "string" ||
        !Array.isArray(profile.notifications)
    ) {
        alert("Invalid profile structure");
        return; // FAIL SAFE
    }

    // FIX: Sanitize notifications array (ensure only strings)
    // WHY: Prevent type confusion or injection via unexpected types
    // CONSEQUENCE: Objects/functions could break logic or be exploited
    const safeNotifications = profile.notifications.filter(n => typeof n === "string");

    // FIX: Whitelist allowed fields only
    // WHY: Prevent unexpected/malicious fields from influencing logic
    // CONSEQUENCE: Hidden attacker-controlled fields could be used later
    const safeProfile = {
        username: profile.username,
        notifications: safeNotifications
    };

    currentProfile = safeProfile;

    renderProfile(safeProfile);
}


/* -------------------------
   Q4.B Secure DOM Manipulation
-------------------------- */

function renderProfile(profile) {

    // FIX: Replace innerHTML with textContent
    // WHY: Prevent XSS (script injection)
    // CONSEQUENCE: Attacker could inject <script> and execute JS in browser
    document.getElementById("username").textContent = profile.username;

    const list = document.getElementById("notifications");
   
    for (let n of profile.notifications) {

        const li = document.createElement("li");

        // FIX: Use textContent instead of innerHTML
        // WHY: Prevent HTML/script injection
        // CONSEQUENCE: <img onerror=alert(1)> would execute if innerHTML is used
        li.textContent = n;

        list.appendChild(li);
    }
}


/* -------------------------
   Q4.C Browser Storage Handling
-------------------------- */

function saveSession() {

    if (!currentProfile) {
        alert("No profile loaded");
        return;
    }

    // FIX: Store only necessary data (already sanitized)
    // WHY: Avoid storing sensitive or unsafe data
    // CONSEQUENCE: Sensitive data in localStorage can be stolen via XSS
    const safeData = {
        username: currentProfile.username,
        notifications: currentProfile.notifications
    };

    localStorage.setItem("profile", JSON.stringify(safeData));

    alert("Session saved");
}


function loadSession() {

    const stored = localStorage.getItem("profile");

    if (!stored) return;

    let profile;

    try {
        // FIX: Safe parsing with try/catch
        // WHY: Prevent crash if storage is tampered
        // CONSEQUENCE: Attacker could corrupt localStorage → crash app
        profile = JSON.parse(stored);

    } catch (e) {
        alert("Corrupted session data");
        return;
    }

    // FIX: Validate stored data before use
    // WHY: localStorage is attacker-controlled
    // CONSEQUENCE: Attacker can inject malicious structure manually
    if (
        typeof profile !== "object" ||
        profile === null ||
        typeof profile.username !== "string" ||
        !Array.isArray(profile.notifications)
    ) {
        alert("Invalid session data");
        return;
    }

    // FIX: Sanitize notifications again
    const safeNotifications = profile.notifications.filter(n => typeof n === "string");

    const safeProfile = {
        username: profile.username,
        notifications: safeNotifications
    };

    currentProfile = safeProfile;

    renderProfile(safeProfile);
}