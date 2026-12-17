
"use strict";

const PROFILE_KEY = "studentPassProfile";
const PASS_KEY = "studentPassRequests";

const TG_NAME = "POF. Shivani Saxena";
const HOD_NAME = "Garima Mathur";

const $ = id => document.getElementById(id);

/* STORAGE */

function getProfile() {
    try {
        return JSON.parse(localStorage.getItem(PROFILE_KEY));
    } catch {
        return null;
    }
}

function saveProfile(data) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(data));
}

function getPasses() {
    try {
        return JSON.parse(localStorage.getItem(PASS_KEY)) || [];
    } catch {
        return [];
    }
}

function savePasses(data) {
    localStorage.setItem(PASS_KEY, JSON.stringify(data));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]);
}

/* REGISTRATION */

$("registrationForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = $("studentName").value.trim();
    const roll = $("rollNumber").value.trim();
    const branch = $("academicBranch").value.trim();
    const email = $("gmail").value.trim();

    if (!name || !roll || !branch || !email) {
        $("registerMessage").textContent =
            "Please enter all details.";
        return;
    }

    if (!/^[^\s@]+@gmail\.com$/i.test(email)) {
        $("registerMessage").textContent =
            "Please enter a valid Gmail address.";
        return;
    }

    saveProfile({
        name: name.toUpperCase(),
        roll: roll,
        email: email,
        branch: branch.toUpperCase(),
        photo: ""
    });

    openApp();
});

/* PROFILE DETAILS */

function updateProfile() {
    const user = getProfile();

    if (!user) return;

    $("displayName").textContent = user.name;
    $("displayRoll").textContent = user.roll;
    $("displayEmail").textContent = user.email;

    $("profileName").textContent = user.name;
    $("profileRoll").textContent = user.roll;
    $("profileEmail").textContent = user.email;
    $("profileBranch").textContent = user.branch || "CYBER";

    const initial = user.name.charAt(0);

    if (user.photo) {
        $("avatarButton").innerHTML =
            `<img src="${user.photo}" alt="Profile">`;

        $("profileAvatar").innerHTML =
            `<img src="${user.photo}" alt="Profile">`;
    } else {
        $("avatarButton").innerHTML =
            `<span>${escapeHTML(initial)}</span>`;

        $("profileAvatar").textContent = initial;
    }
}

/* PROFILE PHOTO UPLOAD */

$("photoInput").addEventListener("change", function(e) {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Select a valid image.");
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("Image size must be below 2 MB.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function() {
        const user = getProfile();

        if (!user) return;

        user.photo = reader.result;

        try {
            saveProfile(user);
            updateProfile();
        } catch {
            alert("Image storage is full. Try a smaller image.");
        }
    };

    reader.readAsDataURL(file);
    e.target.value = "";
});

/* NAVIGATION */

function showPage(pageId) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.toggle("active", page.id === pageId);
    });

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.toggle(
            "active",
            item.dataset.page === pageId
        );
    });

    const titles = {
        homePage: "Home",
        profilePage: "My Profile",
        trackPage: "Track Pass",
        createPage: "CreatePass"
    };

    $("headerTitle").textContent = titles[pageId] || "Home";
    $("headerTitle").parentElement.classList.toggle(
        "home-header",
        pageId === "homePage"
    );

    $("backButton").classList.toggle(
        "hidden",
        pageId === "homePage"
    );

    if (pageId === "homePage" || pageId === "trackPage") {
        renderPasses();
    }

    window.scrollTo(0, 0);
}

document.querySelectorAll(".nav-item").forEach(item => {
    item.addEventListener("click", function() {
        showPage(this.dataset.page);
    });
});

/* PROFILE OPENS ONLY THROUGH CIRCLE */

$("avatarButton").addEventListener("click", function() {
    updateProfile();
    showPage("profilePage");
});

$("backButton").addEventListener("click", function() {
    showPage("homePage");
});

$("createButton").addEventListener("click", function() {
    showPage("createPage");
});

/* LOGOUT */

$("logoutButton").addEventListener("click", function() {

    if (!confirm("Are you sure you want to logout?")) {
        return;
    }

    localStorage.removeItem(PROFILE_KEY);

    $("app").classList.add("hidden");
    $("registration").classList.remove("hidden");

    $("registrationForm").reset();

    window.scrollTo(0, 0);
});

/* DATE AND TIME */

function setDateTime() {
    const now = new Date();

    const local = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    );

    const value = local.toISOString();

    $("passDate").value = value.slice(0, 10);
    $("passTime").value = value.slice(11, 16);
}

function formatDate(value) {
    if (!value) return "—";

    const [y, m, d] = value.split("-").map(Number);

    return new Date(y, m - 1, d).toLocaleDateString("en-IN");
}

function formatTime(value) {
    if (!value) return "—";

    const [h, m] = value.split(":").map(Number);

    return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

/* PASS STATUS */

function getFinalStatus(pass) {

    if (pass.hod === "Approved") {
        return "HOD APPROVED";
    }

    if (pass.tg === "Approved") {
        return "WAITING FOR HOD";
    }

    return "PENDING TG APPROVAL";
}

/* APPROVAL STEP DESIGN */

function approvalStep(name, role, status) {

    let color = "pending-status";

    if (status === "Approved") {
        color = "approved-status";
    }

    if (status === "Waiting") {
        color = "waiting-status";
    }

    return `
        <div class="approval-step">

            <div>
                <div class="approval-person">
                    ${escapeHTML(name)}
                </div>

                <div class="approval-role">
                    ${escapeHTML(role)}
                </div>
            </div>

            <span class="approval-status ${color}">
                ${escapeHTML(status)}
            </span>

        </div>
    `;
}

/* PASS CARD */

function createPassCard(pass) {

    let button = "";

    if (pass.tg === "Pending") {

        button = `
            <button class="approval-button"
                data-action="tg"
                data-id="${escapeHTML(pass.id)}">

                TG Approve — Shivani Saxena

            </button>
        `;

    } else if (pass.hod !== "Approved") {

        button = `
            <button class="approval-button hod-button"
                data-action="hod"
                data-id="${escapeHTML(pass.id)}">

                HOD Approve — Garima Mathur

            </button>
        `;

    } else {

        button = `
            <button class="approval-button hod-button"
                data-action="qr"
                data-id="${escapeHTML(pass.id)}">

                View Approved Pass / QR

            </button>
        `;
    }

    return `
        <div class="activity-card">

            <h2>${escapeHTML(pass.destination)}</h2>

            <div class="pass-details">

                <b>Student:</b>
                ${escapeHTML(pass.student)}<br>

                <b>Roll No:</b>
                ${escapeHTML(pass.roll)}<br>

                <b>Reason:</b>
                ${escapeHTML(pass.reason)}<br>

                <b>Date:</b>
                ${formatDate(pass.date)}<br>

                <b>Time:</b>
                ${formatTime(pass.time)}<br>

                <b>Pass ID:</b>
                ${escapeHTML(pass.id)}<br>

                <b>Final Status:</b>
                ${getFinalStatus(pass)}

            </div>

            <div class="approval-title">
                Approval Details
            </div>

            ${approvalStep(
                TG_NAME,
                "Teacher Guardian (TG)",
                pass.tg
            )}

            ${approvalStep(
                HOD_NAME,
                "Head of Department (HOD)",
                pass.hod
            )}

            ${button}

        </div>
    `;
}

/* HOME RECENT ACTIVITY: ONLY ONE LATEST REQUEST */

function createRecentCard(pass) {

    if (pass.hod === "Approved") {

        return `
            <div class="approved-home-card"
                data-action="homeQR"
                data-id="${escapeHTML(pass.id)}"
                role="button"
                tabindex="0">

                <div class="approved-icon">✓</div>

                <div class="approved-info">

                    <h3>${escapeHTML(pass.destination)}</h3>

                    <div class="approved-label">
                        HOD APPROVED
                    </div>

                    <div class="approved-date">
                        Requested on
                        ${new Date(pass.created).toLocaleDateString("en-US")}
                    </div>

                </div>

            </div>
        `;
    }

    return `
        <div class="activity-card">

            <h2>${escapeHTML(pass.destination)}</h2>

            <div class="pass-details">

                <b>${getFinalStatus(pass)}</b><br>

                Requested on:
                ${new Date(pass.created).toLocaleDateString("en-US")}

            </div>

        </div>
    `;
}

/* RENDER REQUESTS */

function renderPasses() {

    const passes = getPasses();

    if (passes.length === 0) {

        $("recentActivity").innerHTML = `
            <div class="empty-state">
                No recent activity found
            </div>
        `;

        $("passList").innerHTML = `
            <div class="empty-state">
                No pass requests found
            </div>
        `;

        return;
    }

    // Only latest activity on Home
    $("recentActivity").innerHTML =
        createRecentCard(passes[0]);

    // All requests on Track Pass
    $("passList").innerHTML =
        passes.map(createPassCard).join("");
}

/* CREATE NEW PASS */

$("passForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const user = getProfile();

    if (!user) return;

    const destination = $("destination").value.trim();
    const reason = $("reason").value.trim();
    const date = $("passDate").value;
    const time = $("passTime").value;

    if (!destination || !reason || !date || !time) {
        $("formMessage").textContent =
            "Please complete all fields.";
        return;
    }

    const pass = {

        id: "PASS-" +
            Date.now().toString(36).toUpperCase() +
            "-" +
            Math.random().toString(36).slice(2, 6).toUpperCase(),

        student: user.name,
        roll: user.roll,
        email: user.email,

        destination,
        reason,
        date,
        time,

        created: new Date().toISOString(),

        tg: "Pending",
        hod: "Waiting",

        qrToken: null,
        hodApprovedAt: null
    };

    const passes = getPasses();

    passes.unshift(pass);

    savePasses(passes);

    $("passForm").reset();

    setDateTime();

    $("formMessage").textContent =
        "Request submitted successfully.";

    renderPasses();

    showPage("trackPage");
});

/* RANDOM SECURE TOKEN */

function generateToken() {

    const bytes = new Uint8Array(16);

    if (window.crypto && window.crypto.getRandomValues) {

        window.crypto.getRandomValues(bytes);

    } else {

        for (let i = 0; i < bytes.length; i++) {
            bytes[i] = Math.floor(Math.random() * 256);
        }
    }

    return Array.from(bytes, b =>
        b.toString(16).padStart(2, "0")
    ).join("").toUpperCase();
}

/* APPROVAL BUTTON ACTIONS */

document.addEventListener("click", function(e) {

    const button = e.target.closest("[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    const passes = getPasses();

    const index = passes.findIndex(p => p.id === id);

    if (index === -1) return;

    const pass = passes[index];

    /* TG FIRST */

    if (action === "tg") {

        if (pass.tg !== "Pending") return;

        if (!confirm(
            "Approve this request as TG — Shivani Saxena?"
        )) return;

        pass.tg = "Approved";
        pass.hod = "Pending";
        pass.tgApprovedAt = new Date().toISOString();

    }

    /* HOD AFTER TG */

    else if (action === "hod") {

        if (pass.tg !== "Approved" ||
            pass.hod === "Approved") return;

        if (!confirm(
            "Approve this request as HOD — Garima Mathur?"
        )) return;

        pass.hod = "Approved";
        pass.hodApprovedAt = new Date().toISOString();
        pass.qrToken = generateToken();

    }

    /* OPEN QR */

    else if (action === "qr" || action === "homeQR") {

        if (pass.hod !== "Approved") return;

        openQR(id);
        return;

    } else {
        return;
    }

    passes[index] = pass;

    savePasses(passes);

    renderPasses();
});

/* OPEN APPROVED QR */

let currentPassId = null;

function openQR(id) {

    const pass = getPasses().find(p => p.id === id);

    if (!pass || pass.hod !== "Approved") return;

    currentPassId = id;

    const qrData = {

        passId: pass.id,
        student: pass.student,
        roll: pass.roll,
        email: pass.email,
        destination: pass.destination,
        reason: pass.reason,
        date: pass.date,
        time: pass.time,

        tgApproval: pass.tg,
        hodApproval: pass.hod,

        token: pass.qrToken
    };

    $("qrCode").innerHTML = "";

    if (typeof QRCode !== "undefined") {

        new QRCode($("qrCode"), {

            text: JSON.stringify(qrData),

            width: 190,
            height: 190,

            colorDark: "#111827",
            colorLight: "#ffffff",

            correctLevel: QRCode.CorrectLevel.H

        });

    } else {

        $("qrCode").textContent =
            "QR library unavailable. Check internet connection.";
    }

    $("qrDetails").innerHTML = `

        <b>Student:</b> ${escapeHTML(pass.student)}<br>

        <b>Roll Number:</b> ${escapeHTML(pass.roll)}<br>

        <b>Destination:</b> ${escapeHTML(pass.destination)}<br>

        <b>Reason:</b> ${escapeHTML(pass.reason)}<br>

        <b>Date:</b> ${formatDate(pass.date)}<br>

        <b>Time:</b> ${formatTime(pass.time)}<br>

        <b>Pass ID:</b> ${escapeHTML(pass.id)}<br>

        <b>TG Approved:</b> ${TG_NAME}<br>

        <b>HOD Approved:</b> ${HOD_NAME}<br>

        <b>QR Token:</b> ${escapeHTML(pass.qrToken)}

    `;

    $("qrModal").classList.remove("hidden");
}

/* CLOSE QR */

$("closeQR").addEventListener("click", function() {
    $("qrModal").classList.add("hidden");
});

$("qrModal").addEventListener("click", function(e) {
    if (e.target === $("qrModal")) {
        $("qrModal").classList.add("hidden");
    }
});

/* DOWNLOAD QR */

$("downloadQR").addEventListener("click", function() {

    const img = $("qrCode").querySelector("img");
    const canvas = $("qrCode").querySelector("canvas");

    const imageURL = img?.src || canvas?.toDataURL("image/png");

    if (!imageURL) {
        alert("QR Code is not ready.");
        return;
    }

    const link = document.createElement("a");

    link.href = imageURL;
    link.download = `Student-Pass-${currentPassId}.png`;

    document.body.appendChild(link);
    link.click();
    link.remove();
});

/* KEYBOARD SUPPORT FOR HOME APPROVED CARD */

$("recentActivity").addEventListener("keydown", function(e) {

    if (
        (e.key === "Enter" || e.key === " ") &&
        e.target.closest("[data-action='homeQR']")
    ) {
        e.preventDefault();
        e.target.closest("[data-action='homeQR']").click();
    }
});

/* START APPLICATION */

function openApp() {

    $("registration").classList.add("hidden");
    $("app").classList.remove("hidden");

    updateProfile();
    setDateTime();
    renderPasses();

    showPage("homePage");
}

function startApp() {

    const user = getProfile();

    if (user && user.name && user.roll && user.email) {

        openApp();

    } else {

        $("registration").classList.remove("hidden");
        $("app").classList.add("hidden");
    }
}

startApp();
