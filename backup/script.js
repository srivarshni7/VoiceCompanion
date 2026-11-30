const questions = [
    { key: "full_name", en: "What is your full name?", ta: "?????? ???? ????? ?????" },
    { key: "email", en: "What is your email address?", ta: "?????? ?????????? ?????? ?????" },
    { key: "phone", en: "What is your phone number?", ta: "?????? ???????? ??? ?????" },
    { key: "college", en: "Which college are you studying at?", ta: "??????? ???? ??????????? ???????????????" },
    { key: "course", en: "What course and year are you studying?", ta: "??????? ???? ??????? ??????? ??????? ???????????????" },
    { key: "income", en: "What is your family's annual income?", ta: "?????? ????????????? ????? ???????? ?????" },
    { key: "reason", en: "Why are you applying for this scholarship?", ta: "???? ?????????????? ??? ?????????????????????" }
];

const translations = {
    en: {
        welcome: "Welcome! I will help you complete your scholarship form step by step. You can type or speak your answers.",
        placeholder: "Type your answer here...",
        speak: "Speak",
        next: "Next",
        finish: "Review Form",
        back: "Back",
        download: "Download PDF",
        listening: "Listening... Speak now.",
        micError: "Microphone unavailable. Please type your answer.",
        empty: "Please enter your answer before continuing.",
        review: "Review Your Form",
        edit: "Edit",
        complete: "Your form is ready! You can download it as a PDF.",
        labels: ["Full Name", "Email", "Phone", "College", "Course and Year", "Annual Family Income", "Scholarship Reason"]
    },
    ta: {
        welcome: "???????! ?????? ?????????? ???????????? ??????????? ?????? ??????????. ??????? ??????? ?????? ???????? ?????????.",
        placeholder: "?????? ????? ????? ??????????...",
        speak: "???????",
        next: "???????",
        finish: "???????? ??????????????",
        back: "????????",
        download: "PDF ???????????",
        listening: "?????????... ???????.",
        micError: "??????????? ?????????????. ?????????? ???????? ?????????.",
        empty: "??????????? ?????? ????? ??????????.",
        review: "?????? ???????? ??????????????",
        edit: "????????",
        complete: "?????? ?????? ?????! PDF ?? ??????????? ?????????.",
        labels: ["???? ?????", "??????????", "????????", "???????", "??????? ??????? ?????", "??????? ????? ????????", "??????????????? ??????"]
    }
};

let current = 0;
let answers = {};
let lang = "en";

const languageSelect = document.getElementById("language");
const answerInput = document.getElementById("answer");
const questionLabel = document.getElementById("question");
const messageBox = document.getElementById("message");
const statusBox = document.getElementById("status");
const progressBar = document.getElementById("progress");
const progressText = document.getElementById("progressText");
const speakBtn = document.getElementById("speakBtn");
const nextBtn = document.getElementById("nextBtn");
const formSection = document.getElementById("formSection");
const reviewSection = document.getElementById("reviewSection");
const reviewContent = document.getElementById("reviewContent");
const backBtn = document.getElementById("backBtn");
const downloadBtn = document.getElementById("downloadBtn");

function getSpeechLanguage() {
    return lang === "ta" ? "ta-IN" : "en-IN";
}

function speakText(text) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getSpeechLanguage();

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.lang.toLowerCase() === getSpeechLanguage().toLowerCase());

    if (preferredVoice) utterance.voice = preferredVoice;

    window.speechSynthesis.speak(utterance);
}

function renderQuestion() {
    const q = questions[current];
    const t = translations[lang];

    questionLabel.textContent = t.labels[current];
    answerInput.value = answers[q.key] || "";
    answerInput.placeholder = t.placeholder;
    messageBox.textContent = current === 0 ? t.welcome : "";
    statusBox.textContent = "";

    progressBar.style.width = ((current + 1) / questions.length * 100) + "%";
    progressText.textContent = `${current + 1} / ${questions.length}`;

    nextBtn.textContent = current === questions.length - 1 ? t.finish : t.next;
}

languageSelect.addEventListener("change", () => {
    lang = languageSelect.value === "ta-IN" ? "ta" : "en";
    renderQuestion();
});

speakBtn.addEventListener("click", () => {
    const recognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!recognitionClass) {
        statusBox.textContent = translations[lang].micError;
        return;
    }

    const recognition = new recognitionClass();
    recognition.lang = getSpeechLanguage();
    recognition.interimResults = false;
    recognition.continuous = false;

    statusBox.textContent = translations[lang].listening;

    recognition.onresult = event => {
        answerInput.value = event.results[0][0].transcript;
        statusBox.textContent = "";
    };

    recognition.onerror = () => {
        statusBox.textContent = translations[lang].micError;
    };

    recognition.onend = () => {
        if (statusBox.textContent === translations[lang].listening) {
            statusBox.textContent = "";
        }
    };

    try {
        recognition.start();
    } catch (error) {
        statusBox.textContent = translations[lang].micError;
    }
});

nextBtn.addEventListener("click", () => {
    const value = answerInput.value.trim();

    if (!value) {
        statusBox.textContent = translations[lang].empty;
        return;
    }

    answers[questions[current].key] = value;

    if (current < questions.length - 1) {
        current++;
        renderQuestion();
    } else {
        showReview();
    }
});

function showReview() {
    formSection.classList.add("hidden");
    reviewSection.classList.remove("hidden");

    reviewContent.innerHTML = "";

    questions.forEach((q, index) => {
        const row = document.createElement("div");
        row.className = "summary-row";

        const details = document.createElement("div");
        const heading = document.createElement("strong");
        const value = document.createElement("span");

        heading.textContent = translations[lang].labels[index];
        value.textContent = answers[q.key] || "";

        details.appendChild(heading);
        details.appendChild(value);

        const editButton = document.createElement("button");
        editButton.className = "edit";
        editButton.textContent = translations[lang].edit;

        editButton.addEventListener("click", () => {
            current = index;
            reviewSection.classList.add("hidden");
            formSection.classList.remove("hidden");
            renderQuestion();
        });

        row.appendChild(details);
        row.appendChild(editButton);
        reviewContent.appendChild(row);
    });

    messageBox.textContent = translations[lang].complete;
}

backBtn.addEventListener("click", () => {
    reviewSection.classList.add("hidden");
    formSection.classList.remove("hidden");
    current = questions.length - 1;
    renderQuestion();
});

downloadBtn.addEventListener("click", async () => {
    downloadBtn.disabled = true;
    statusBox.textContent = "Preparing PDF...";

    try {
        const response = await fetch("/download", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(answers)
        });

        if (!response.ok) throw new Error("PDF generation failed");

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "VoiceCompanion_Form.pdf";
        link.click();

        URL.revokeObjectURL(url);
        statusBox.textContent = "PDF downloaded successfully!";
    } catch (error) {
        statusBox.textContent = "Could not download PDF. Please try again.";
    } finally {
        downloadBtn.disabled = false;
    }
});

renderQuestion();
