
"use strict";

// ======================================
// STUDENT DETAILS
// ======================================

const STUDENT = {
    name: "SHIVANSHU CHOUDHARY",
    rollNo: "0187CI241064",
    email: "shivanshuchaudhary36@gmail.com"
};

const TG_NAME = "Shivani Saxena";
const HOD_NAME = "Garima Mathur";


// ======================================
// ELEMENTS
// ======================================

const passForm = document.getElementById("passForm");
const formMessage = document.getElementById("formMessage");

const recentActivity = document.getElementById("recentActivity");
const passList = document.getElementById("passList");

const qrModal = document.getElementById("qrModal");
const qrCodeBox = document.getElementById("qrCode");
const qrDetails = document.getElementById("qrDetails");


// ======================================
// LOCAL STORAGE
// ======================================

function getPasses() {

    try {

        const data = JSON.parse(
            localStorage.getItem("studentPasses") || "[]"
        );

        return data.map(pass => ({

            ...pass,

            tgStatus: pass.tgStatus || "Pending",

            hodStatus: pass.hodStatus ||
                (pass.tgStatus === "Approved"
                    ? "Pending"
                    : "Waiting")

        }));

    } catch (error) {

        console.error("Storage error:", error);

        return [];

    }

}


function savePasses(passes) {

    localStorage.setItem(
        "studentPasses",
        JSON.stringify(passes)
    );

}


// ======================================
// NAVIGATION
// ======================================

function showScreen(screenId) {

    document.querySelectorAll(".screen").forEach(screen => {

        screen.classList.toggle(
            "active",
            screen.id === screenId
        );

    });


    document.querySelectorAll(".nav-item").forEach(item => {

        item.classList.toggle(
            "active",
            item.dataset.screen === screenId
        );

    });


    if (
        screenId === "homeScreen" ||
        screenId === "trackScreen"
    ) {

        renderPasses();

    }


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// Bottom Navigation
document.querySelectorAll(".nav-item").forEach(item => {

    item.addEventListener("click", () => {

        showScreen(item.dataset.screen);

    });

});


// Create New Pass
document.getElementById("createHome")
    .addEventListener("click", () => {

        showScreen("createScreen");

    });


// Back Button
document.getElementById("backButton")
    .addEventListener("click", () => {

        showScreen("homeScreen");

    });


// ======================================
// DATE AND TIME
// ======================================

function setDateTime() {

    const now = new Date();

    const localDate = new Date(
        now.getTime() -
        now.getTimezoneOffset() * 60000
    );

    const formatted = localDate.toISOString();

    document.getElementById("passDate").value =
        formatted.slice(0, 10);

    document.getElementById("passTime").value =
        formatted.slice(11, 16);

}


// ======================================
// HELPER FUNCTIONS
// ======================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, char => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    })[char]);

}


function formatDate(value) {

    return new Date(
        value + "T00:00:00"
    ).toLocaleDateString("en-IN");

}


function formatTime(value) {

    const [hours, minutes] = value.split(":").map(Number);

    const suffix = hours >= 12 ? "pm" : "am";

    const hour = hours % 12 || 12;

    return `${hour}:${String(minutes).padStart(2, "0")} ${suffix}`;

}


function formatRequestedDate(value) {

    if (!value) return "Date unavailable";

    return new Date(value).toLocaleDateString("en-US");

}


// ======================================
// RANDOM QR TOKEN
// ======================================

function generateRandomToken() {

    const bytes = new Uint8Array(16);

    if (!window.crypto || !window.crypto.getRandomValues) {

        throw new Error("Secure random generator unavailable.");

    }

    window.crypto.getRandomValues(bytes);

    return Array.from(bytes)
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase();

}


// ======================================
// FINAL STATUS
// ======================================

function getFinalStatus(pass) {

    if (pass.hodStatus === "Approved") {

        return "HOD APPROVED";

    }

    if (pass.tgStatus === "Approved") {

        return "WAITING FOR HOD";

    }

    return "PENDING TG APPROVAL";

}


// ======================================
// APPROVAL STEP
// ======================================

function approvalStep(name, role, status) {

    let statusClass = "pending-status";

    if (status === "Approved") {

        statusClass = "approved-status";

    }

    if (status === "Waiting") {

        statusClass = "waiting-status";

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

            <span class="approval-status ${statusClass}">
                ${escapeHTML(status)}
            </span>

        </div>

    `;

}


// ======================================
// TRACK PASS CARD
// ======================================

function createPassCard(pass) {

    let actionButton = "";


    // TG APPROVAL
    if (pass.tgStatus === "Pending") {

        actionButton = `

            <button
                class="approval-button"
                data-action="tg"
                data-id="${escapeHTML(pass.id)}">

                Approve as TG - Shivani Saxena

            </button>

        `;

    }


    // HOD APPROVAL
    else if (
        pass.tgStatus === "Approved" &&
        pass.hodStatus !== "Approved"
    ) {

        actionButton = `

            <button
                class="approval-button hod-button"
                data-action="hod"
                data-id="${escapeHTML(pass.id)}">

                Approve as HOD - Garima Mathur

            </button>

        `;

    }


    // QR BUTTON
    else if (pass.hodStatus === "Approved") {

        actionButton = `

            <button
                class="approval-button hod-button"
                data-action="qr"
                data-id="${escapeHTML(pass.id)}">

                View Pass QR Code

            </button>

        `;

    }


    return `

        <div class="activity-card">

            <strong>
                ${escapeHTML(pass.destination)}
            </strong>

            <div class="pass-details">

                <b>Reason:</b>
                ${escapeHTML(pass.reason)}

                <br>

                <b>Date:</b>
                ${formatDate(pass.date)}

                <br>

                <b>Time:</b>
                ${formatTime(pass.time)}

                <br>

                <b>Pass ID:</b>
                ${escapeHTML(pass.id)}

                <br>

                <b>Final Status:</b>
                ${getFinalStatus(pass)}

            </div>


            <div class="approval-title">
                Approval Details
            </div>


            ${approvalStep(
                TG_NAME,
                "TG Approval",
                pass.tgStatus
            )}


            ${approvalStep(
                HOD_NAME,
                "HOD Approval",
                pass.hodStatus
            )}


            ${actionButton}

        </div>

    `;

}


// ======================================
// HOME APPROVED CARD
// ======================================

function createHomeApprovedCard(pass) {

    return `

        <div class="approved-home-card"
             data-action="qr"
             data-id="${escapeHTML(pass.id)}">

            <div class="approved-icon">
                ✓
            </div>

            <div class="approved-info">

                <h3>
                    ${escapeHTML(pass.destination)}
                </h3>

                <div class="approved-label">
                    HOD APPROVED
                </div>

                <div class="approved-date">
                    Requested on ${formatRequestedDate(pass.requestedAt)}
                </div>

            </div>

        </div>

    `;

}


// ======================================
// HOME PENDING CARD
// ======================================

function createPendingHomeCard(pass) {

    return `

        <div class="activity-card">

            <strong>
                ${escapeHTML(pass.destination)}
            </strong>

            <div class="pass-details">

                ${getFinalStatus(pass)}

                <br>

                Requested on:
                ${formatRequestedDate(pass.requestedAt)}

            </div>

        </div>

    `;

}


// ======================================
// RENDER PASSES
// HOME = ONLY LATEST ONE
// TRACK = ALL REQUESTS
// ======================================

function renderPasses() {

    const passes = getPasses();


    // HOME: ONLY ONE LATEST ACTIVITY

    if (passes.length === 0) {

        recentActivity.innerHTML = `

            <div class="empty-activity">
                No recent activity found
            </div>

        `;

    } else {

        const latestPass = passes[0];

        if (latestPass.hodStatus === "Approved") {

            recentActivity.innerHTML =
                createHomeApprovedCard(latestPass);

        } else {

            recentActivity.innerHTML =
                createPendingHomeCard(latestPass);

        }

    }


    // TRACK: SHOW ALL REQUESTS

    if (passes.length === 0) {

        passList.innerHTML = `

            <div class="empty-activity">
                No pass requests found
            </div>

        `;

    } else {

        passList.innerHTML = passes
            .map(pass => createPassCard(pass))
            .join("");

    }

}


// ======================================
// QR CODE DATA
// ======================================

function prepareQR(pass) {

    return {

        app: "Student Pass Management",

        passId: pass.id,

        verificationToken: pass.qrToken,

        student: STUDENT.name,

        rollNo: STUDENT.rollNo,

        email: STUDENT.email,

        destination: pass.destination,

        reason: pass.reason,

        passDate: pass.date,

        passTime: pass.time,

        tgApprovedBy: TG_NAME,

        hodApprovedBy: HOD_NAME,

        finalStatus: "APPROVED",

        approvedAt: pass.approvedAt

    };

}


// ======================================
// SHOW QR CODE
// ======================================

function showQR(pass) {

    if (pass.hodStatus !== "Approved") {

        return;

    }


    if (!pass.qrToken) {

        alert("QR token not found.");

        return;

    }


    if (typeof QRCode === "undefined") {

        alert("QR library load nahi hui. Internet check karo.");

        return;

    }


    const qrData = prepareQR(pass);


    qrCodeBox.innerHTML = "";


    qrDetails.innerHTML = `

        <div><strong>Student:</strong> ${escapeHTML(STUDENT.name)}</div>

        <div><strong>Roll No:</strong> ${escapeHTML(STUDENT.rollNo)}</div>

        <div><strong>Email:</strong> ${escapeHTML(STUDENT.email)}</div>

        <div><strong>Destination:</strong> ${escapeHTML(pass.destination)}</div>

        <div><strong>Reason:</strong> ${escapeHTML(pass.reason)}</div>

        <div><strong>Pass Date:</strong> ${formatDate(pass.date)}</div>

        <div><strong>Pass Time:</strong> ${formatTime(pass.time)}</div>

        <div><strong>TG:</strong> ${TG_NAME} ✓</div>

        <div><strong>HOD:</strong> ${HOD_NAME} ✓</div>

        <div><strong>Pass ID:</strong> ${escapeHTML(pass.id)}</div>

        <div><strong>Status:</strong> APPROVED ✓</div>

    `;


    new QRCode(qrCodeBox, {

        text: JSON.stringify(qrData),

        width: 190,

        height: 190,

        colorDark: "#111827",

        colorLight: "#ffffff",

        correctLevel: QRCode.CorrectLevel.H

    });


    qrModal.classList.add("show");

}


// ======================================
// CLOSE QR
// ======================================

document.getElementById("closeQR")
    .addEventListener("click", () => {

        qrModal.classList.remove("show");

    });


qrModal.addEventListener("click", event => {

    if (event.target === qrModal) {

        qrModal.classList.remove("show");

    }

});


document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        qrModal.classList.remove("show");

    }

});


// ======================================
// DOWNLOAD QR
// ======================================

document.getElementById("downloadQR")
    .addEventListener("click", () => {

        const canvas = qrCodeBox.querySelector("canvas");

        const img = qrCodeBox.querySelector("img");

        let imageURL;


        if (canvas) {

            imageURL = canvas.toDataURL("image/png");

        } else if (img) {

            imageURL = img.src;

        }


        if (!imageURL) {

            alert("QR code abhi generate nahi hua.");

            return;

        }


        const link = document.createElement("a");

        link.href = imageURL;

        link.download = "Student-Pass-QR.png";

        link.click();

    });


// ======================================
// TG AND HOD APPROVAL EVENTS
// ======================================

passList.addEventListener("click", event => {

    const button = event.target.closest(
        "button[data-action]"
    );

    if (!button) return;


    const passId = button.dataset.id;

    const action = button.dataset.action;

    const passes = getPasses();


    const pass = passes.find(item =>
        String(item.id) === String(passId)
    );


    if (!pass) return;


    // TG APPROVAL

    if (action === "tg") {

        if (pass.tgStatus !== "Pending") return;


        const confirmApproval = confirm(
            "TG Shivani Saxena: Approve this pass request?"
        );


        if (!confirmApproval) return;


        pass.tgStatus = "Approved";

        pass.hodStatus = "Pending";


        savePasses(passes);

        renderPasses();


        alert(
            "TG Approved Successfully! Now HOD approval is required."
        );

    }


    // HOD APPROVAL

    else if (action === "hod") {

        if (pass.tgStatus !== "Approved") {

            alert("First TG approval is required.");

            return;

        }


        if (pass.hodStatus !== "Pending") return;


        const confirmApproval = confirm(
            "HOD Garima Mathur: Approve this pass request?"
        );


        if (!confirmApproval) return;


        pass.hodStatus = "Approved";

        pass.approvedAt = new Date().toISOString();

        pass.qrToken = generateRandomToken();


        savePasses(passes);

        renderPasses();


        // AUTOMATIC QR OPEN

        showQR(pass);

    }


    // VIEW QR

    else if (action === "qr") {

        showQR(pass);

    }

});


// ======================================
// HOME GREEN CARD CLICK
// ======================================

recentActivity.addEventListener("click", event => {

    const card = event.target.closest(
        '[data-action="qr"]'
    );

    if (!card) return;


    const passes = getPasses();

    const pass = passes.find(item =>
        String(item.id) === String(card.dataset.id)
    );


    if (pass && pass.hodStatus === "Approved") {

        showQR(pass);

    }

});


// ======================================
// CREATE NEW PASS
// ======================================

passForm.addEventListener("submit", event => {

    event.preventDefault();


    const destination = document
        .getElementById("destination")
        .value.trim();

    const reason = document
        .getElementById("reason")
        .value.trim();

    const date = document
        .getElementById("passDate")
        .value;

    const time = document
        .getElementById("passTime")
        .value;


    if (!destination || !reason || !date || !time) {

        formMessage.style.color = "red";

        formMessage.textContent =
            "Please fill all details.";

        return;

    }


    const newPass = {

        id: Date.now().toString(),

        destination: destination,

        reason: reason,

        date: date,

        time: time,

        requestedAt: new Date().toISOString(),

        tgStatus: "Pending",

        hodStatus: "Waiting",

        qrToken: null,

        approvedAt: null

    };


    const passes = getPasses();

    passes.unshift(newPass);


    try {

        savePasses(passes);

    } catch (error) {

        formMessage.style.color = "red";

        formMessage.textContent =
            "Unable to save request.";

        return;

    }


    formMessage.style.color = "green";

    formMessage.textContent =
        "Request submitted successfully!";


    passForm.reset();

    setDateTime();

    renderPasses();


    setTimeout(() => {

        formMessage.textContent = "";

        showScreen("trackScreen");

    }, 1000);

});


// ======================================
// INITIALIZE APP
// ======================================

setDateTime();

renderPasses();

console.log("Student Pass Management App Started");
