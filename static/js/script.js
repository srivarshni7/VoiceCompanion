
const languageSelect = document.getElementById("language");
const questionEl = document.getElementById("question");
const answerInput = document.getElementById("answer");
const nextBtn = document.getElementById("nextBtn");
const speakBtn = document.getElementById("speakBtn");
const progressText = document.getElementById("progressText");
const progressPercent = document.getElementById("progressPercent");
const progressBar = document.getElementById("progress");
const messageEl = document.getElementById("message");
const statusEl = document.getElementById("status");
const formSection = document.getElementById("formSection");
const reviewSection = document.getElementById("reviewSection");
const reviewContent = document.getElementById("reviewContent");
const backBtn = document.getElementById("backBtn");
const downloadBtn = document.getElementById("downloadBtn");

let lang = languageSelect.value || "en";
let current = 0;
let answers = {};

const questions = [
    { key: "full_name", en: "What is your full name?", ta: "உங்கள் முழுப் பெயர் என்ன?" },
    { key: "email", en: "What is your email address?", ta: "உங்கள் மின்னஞ்சல் முகவரி என்ன?" },
    { key: "phone", en: "What is your phone number?", ta: "உங்கள் தொலைபேசி எண் என்ன?" },
    { key: "college", en: "What is your college name?", ta: "உங்கள் கல்லூரியின் பெயர் என்ன?" },
    { key: "course", en: "What course are you studying?", ta: "நீங்கள் எந்தப் படிப்பைப் படிக்கிறீர்கள்?" },
    { key: "income", en: "What is your family annual income?", ta: "உங்கள் குடும்பத்தின் ஆண்டு வருமானம் என்ன?" },
    { key: "reason", en: "Why are you applying for this scholarship?", ta: "இந்த உதவித்தொகைக்கு ஏன் விண்ணப்பிக்கிறீர்கள்?" }
];

const translations = {
    en: {
        next: "Next",
        back: "Back",
        finish: "Review Application",
        repeat: "Repeat Question",
        clear: "Clear Answer",
        speak: "Speak",
        listening: "Listening...",
        captured: "Answer captured. You can edit it before continuing.",
        empty: "Please provide an answer.",
        email: "Please enter a valid email address.",
        phone: "Please enter a valid 10-digit phone number.",
        review: "Review your application",
        edit: "Edit",
        download: "Download PDF",
        microphone: "Microphone is unavailable. Please type your answer.",
        backReview: "Back to Form"
    },
    ta: {
        next: "அடுத்து",
        back: "பின்னால்",
        finish: "விண்ணப்பத்தைப் பார்க்க",
        repeat: "கேள்வியை மீண்டும் கேட்க",
        clear: "பதிலை அழிக்க",
        speak: "பேசவும்",
        listening: "கேட்கிறது...",
        captured: "பதில் பதிவு செய்யப்பட்டது. தொடர்வதற்கு முன் திருத்தலாம்.",
        empty: "தயவுசெய்து பதிலை உள்ளிடவும்.",
        email: "சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.",
        phone: "சரியான 10 இலக்க தொலைபேசி எண்ணை உள்ளிடவும்.",
        review: "உங்கள் விண்ணப்பத்தைப் பார்க்கவும்",
        edit: "திருத்தவும்",
        download: "PDF பதிவிறக்கம்",
        microphone: "ஒலிவாங்கி கிடைக்கவில்லை. பதிலை தட்டச்சு செய்யவும்.",
        backReview: "படிவத்திற்குத் திரும்ப"
    }
};

function speakText(text) {
    if (!("speechSynthesis" in window)) return;

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "ta" ? "ta-IN" : "en-IN";
    utterance.rate = 0.9;

    speechSynthesis.speak(utterance);
}

function renderQuestion() {
    const q = questions[current];

    questionEl.textContent = q[lang];
    speakText(q[lang]);

    answerInput.value = answers[q.key] || "";
    answerInput.placeholder = lang === "en"
        ? "Type or speak your answer..."
        : "பதிலை தட்டச்சு செய்யவும் அல்லது பேசவும்...";

    progressText.textContent = `${current + 1} / ${questions.length}`;

    const percent = Math.round(((current + 1) / questions.length) * 100);

    progressPercent.textContent = `${percent}%`;
    progressBar.style.width = `${percent}%`;

    nextBtn.textContent = current === questions.length - 1
        ? translations[lang].finish
        : translations[lang].next;

    messageEl.textContent = "";
    statusEl.textContent = "";

    visibleBackBtn.disabled = current === 0;
    visibleBackBtn.textContent = translations[lang].back;

    speakBtn.textContent = translations[lang].repeat;

    answerInput.focus();
}

function validateAnswer(value) {
    if (!value.trim()) {
        messageEl.textContent = translations[lang].empty;
        return false;
    }

    if (questions[current].key === "email") {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(value.trim())) {
            messageEl.textContent = translations[lang].email;
            return false;
        }
    }

    if (questions[current].key === "phone") {
        const digits = value.replace(/\D/g, "");

        if (digits.length !== 10) {
            messageEl.textContent = translations[lang].phone;
            return false;
        }
    }

    return true;
}

function saveCurrentAnswer() {
    answers[questions[current].key] = answerInput.value.trim();
}

function goBackQuestion() {
    if (current > 0) {
        saveCurrentAnswer();
        current--;
        renderQuestion();
    }
}

function repeatQuestion() {
    speakText(questions[current][lang]);
}

function clearAnswer() {
    answerInput.value = "";
    answers[questions[current].key] = "";
    messageEl.textContent = "";
    answerInput.focus();
}

// Back button

const visibleBackBtn = document.createElement("button");

visibleBackBtn.type = "button";
visibleBackBtn.id = "visibleBackBtn";
visibleBackBtn.textContent = translations[lang].back;
visibleBackBtn.style.marginRight = "10px";

nextBtn.parentNode.insertBefore(visibleBackBtn, nextBtn);

visibleBackBtn.onclick = () => { if (current > 0) { saveCurrentAnswer(); current--; renderQuestion(); } };

// Next button

nextBtn.addEventListener("click", () => {
    const value = answerInput.value.trim();

    if (!validateAnswer(value)) return;

    saveCurrentAnswer();

    if (current < questions.length - 1) {
        current++;
        renderQuestion();
    } else {
        showReview();
    }
});

// Language selection

languageSelect.addEventListener("change", () => {
    lang = languageSelect.value;
    renderQuestion();
});

// Repeat question button

speakBtn.addEventListener("click", repeatQuestion);

// Clear answer button

const clearBtn = document.createElement("button");

clearBtn.type = "button";
clearBtn.id = "clearBtn";
clearBtn.textContent = translations[lang].clear;
clearBtn.style.marginLeft = "10px";

nextBtn.parentNode.insertBefore(clearBtn, nextBtn);

clearBtn.addEventListener("click", clearAnswer);

// Review application

function showReview() {
    formSection.style.display = "none";
    reviewSection.style.display = "block";

    reviewContent.innerHTML = "";

    questions.forEach((q) => {
        const row = document.createElement("div");

        row.style.padding = "12px";
        row.style.marginBottom = "10px";
        row.style.borderBottom = "1px solid #ddd";

        const label = document.createElement("strong");
        label.textContent = q[lang];

        const value = document.createElement("p");
        value.textContent = answers[q.key] || "-";

        const editButton = document.createElement("button");

        editButton.textContent = translations[lang].edit;
        editButton.type = "button";

        editButton.addEventListener("click", () => {
            current = questions.findIndex(item => item.key === q.key);

            reviewSection.style.display = "none";
            formSection.style.display = "block";

            renderQuestion();
        });

        row.appendChild(label);
        row.appendChild(value);
        row.appendChild(editButton);

        reviewContent.appendChild(row);
    });

    downloadBtn.textContent = translations[lang].download;
    backBtn.textContent = translations[lang].backReview;
}

// Back to form from review

backBtn.addEventListener("click", () => {
    reviewSection.style.display = "none";
    formSection.style.display = "block";
    renderQuestion();
});

// PDF download

downloadBtn.addEventListener("click", async () => {
    try {
        const response = await fetch("/download", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(answers)
        });

        if (!response.ok) throw new Error("Download failed");

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = "VoiceCompanion_Form.pdf";
        a.click();

        URL.revokeObjectURL(url);
    } catch (error) {
        alert("PDF download failed. Please try again.");
    }
});

// Voice recognition

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    const recognition = new SpeechRecognition();

    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onstart = () => {
        statusEl.textContent = translations[lang].listening;
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.trim();
        const command = transcript.toLowerCase();

        // Next voice command
        if (
            command === "next" ||
            command === "continue" ||
            command.includes("அடுத்து")
        ) {
            nextBtn.click();
            return;
        }

        // Back voice command
        if (
            command.includes("go back") ||
            command.includes("previous question") ||
            command === "back" ||
            command === "previous" ||
            command.includes("பின்னால்")
        ) {
            goBackQuestion();
            return;
        }

        // Repeat voice command
        if (
            command.includes("repeat question") ||
            command === "repeat"
        ) {
            repeatQuestion();
            return;
        }

        // Clear voice command
        if (
            command.includes("clear answer") ||
            command.includes("erase answer")
        ) {
            clearAnswer();
            return;
        }

        // Capture answer
        answerInput.value = transcript;

        statusEl.textContent = translations[lang].captured;
    };

    recognition.onerror = () => {
        statusEl.textContent = translations[lang].microphone;
    };

    recognition.onend = () => {
        if (statusEl.textContent === translations[lang].listening) {
            statusEl.textContent = "";
        }
    };

    // Double-click repeat button to start voice recognition

    speakBtn.addEventListener("dblclick", () => {
        recognition.lang = lang === "ta" ? "ta-IN" : "en-IN";

        try {
            recognition.start();
        } catch (error) {
            statusEl.textContent = translations[lang].microphone;
        }
    });

    // Speak Answer button

    const voiceInputBtn = document.createElement("button");

    voiceInputBtn.type = "button";
    voiceInputBtn.textContent = lang === "en"
        ? "🎤 Speak Answer"
        : "🎤 பதிலைப் பேசவும்";

    voiceInputBtn.id = "voiceInputBtn";
    voiceInputBtn.style.marginLeft = "10px";

    speakBtn.parentNode.insertBefore(voiceInputBtn, speakBtn.nextSibling);

    voiceInputBtn.addEventListener("click", () => {
        recognition.lang = lang === "ta" ? "ta-IN" : "en-IN";

        try {
            recognition.start();
        } catch (error) {
            statusEl.textContent = translations[lang].microphone;
        }
    });

    languageSelect.addEventListener("change", () => {
        voiceInputBtn.textContent = lang === "en"
            ? "🎤 Speak Answer"
            : "🎤 பதிலைப் பேசவும்";
    });

} else {
    statusEl.textContent = "Speech recognition is not supported in this browser.";
}

// Start application

renderQuestion();

