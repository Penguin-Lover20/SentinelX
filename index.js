const threatFeed = document.getElementById("threatFeed");
const trafficTable = document.getElementById("trafficTable");
const totalThreatsEl = document.getElementById("totalThreats");
const highThreatsEl = document.getElementById("highThreats");
const suspiciousPacketsEl = document.getElementById("suspiciousPackets");
const severityFilter = document.getElementById("severityFilter");
const toggleMonitorBtn = document.getElementById("toggleMonitor");
const themeToggle = document.getElementById("themeToggle");
const exportBtn = document.getElementById("exportBtn");
const clockEl = document.getElementById("clock");
const clearLogsBtn = document.getElementById('clearStorageBtn');

let appState = {
    threats: JSON.parse(localStorage.getItem("threats")) || [],
    packets: [],
    monitoring: true
};

const attackTypes = ["DDoS", "SQL Injection", "Phishing", "Brute Force", "Malware"];
const protocols = ["TCP", "UDP", "HTTP"];

// Clock
setInterval(() => {
    clockEl.textContent = new Date().toLocaleTimeString();
}, 1000);

// Generate Random IP
function randomIP() {
    return `${rand(1,255)}.${rand(0,255)}.${rand(0,255)}.${rand(0,255)}`;
}

function rand(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }

// Threat Generator
function generateThreat() {
    const severityLevels = ["Low","Medium","High"];
    const severity = severityLevels[rand(0,2)];

    const threat = {
        id: Date.now(),
        ip: randomIP(),
        type: attackTypes[rand(0,4)],
        severity,
        time: new Date().toLocaleTimeString()
    };

    appState.threats.unshift(threat);
    localStorage.setItem("threats", JSON.stringify(appState.threats));
    renderThreats();
    updateStats();
}

setInterval(generateThreat, 4000);

// Packet Generator
function generatePacket() {
    if (!appState.monitoring) return;

    const packet = {
        ip: randomIP(),
        protocol: protocols[rand(0,2)],
        size: rand(40,1500),
        status: rand(0,10) > 7 ? "Suspicious" : "Normal"
    };

    appState.packets.unshift(packet);
    if(appState.packets.length > 20) appState.packets.pop();
    renderPackets();
    updateStats();
}

setInterval(generatePacket, 2000);

// Render Threats
function renderThreats() {
    threatFeed.innerHTML = "";
    const filter = severityFilter.value;

    appState.threats.forEach(threat => {
        if(filter !== "all" && threat.severity !== filter) return;

        const card = document.createElement("div");
        card.className = `card mb-2 threat-card ${
            threat.severity === "High" ? "bg-danger" :
            threat.severity === "Medium" ? "bg-warning" : "bg-success"
        } text-dark p-2`;

        card.innerHTML = `
            <strong>${threat.type}</strong><br>
            ${threat.ip} <br>
            ${threat.severity} - ${threat.time}
        `;

        threatFeed.appendChild(card);
    });
}

// Render Packets
function renderPackets() {
    trafficTable.innerHTML = "";

    appState.packets.forEach(packet => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${packet.ip}</td>
            <td>${packet.protocol}</td>
            <td>${packet.size}</td>
            <td class="${packet.status === "Suspicious" ? "text-danger" : "text-success"}">
                ${packet.status}
            </td>
        `;

        trafficTable.appendChild(row);
    });
}

// Stats
function updateStats() {
    totalThreatsEl.textContent = appState.threats.length;
    highThreatsEl.textContent = appState.threats.filter(t => t.severity === "High").length;
    suspiciousPacketsEl.textContent = appState.packets.filter(p => p.status === "Suspicious").length;
}

// Filter Listener
severityFilter.addEventListener("change", renderThreats);

// Pause/Resume
toggleMonitorBtn.addEventListener("click", () => {
    appState.monitoring = !appState.monitoring;

    if (!appState.monitoring) {
        clearInterval(packetInterval);
        clearInterval(threatInterval);
        toggleMonitorBtn.textContent = "Resume";
    } else {
        packetInterval = setInterval(generatePacket, 2000);
        threatInterval = setInterval(generateThreat, 4000);
        toggleMonitorBtn.textContent = "Pause";
    }
});


clearStorageBtn.addEventListener("click", () => {
    const confirmClear = confirm("Are you sure you want to clear all logs?");

    if (!confirmClear) return;

    // Clear only this app's data
    localStorage.removeItem("threats");

    // Reset state
    appState.threats = [];
    appState.packets = [];

    // Re-render UI
    renderThreats();
    renderPackets();
    updateStats();
});

// Theme Toggle
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("bg-light");
    document.body.classList.toggle("text-dark");
    document.body.classList.toggle("bg-dark");
    document.body.classList.toggle("text-light");
});

// Export Logs
exportBtn.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(appState.threats)], {type: "application/json"});
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "threat_logs.json";
    link.click();
});

// Initial Render
renderThreats();
renderPackets();
updateStats();
