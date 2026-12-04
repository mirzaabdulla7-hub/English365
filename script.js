
const STORAGE_KEY = "english365_progress";

const LEVELS = {
    A1: { start: 1, end: 60 },
    A2: { start: 61, end: 120 },
    B1: { start: 121, end: 180 },
    B2: { start: 181, end: 240 },
    C1: { start: 241, end: 365 }
};

function getToday() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function loadProgress() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};

        return {
            completedDays: Array.isArray(saved.completedDays)
                ? saved.completedDays : [],
            learnedWords: Number(saved.learnedWords) || 0,
            totalXP: Number(saved.totalXP) || 0,
            streak: Number(saved.streak) || 0,
            lastCompletedDate: saved.lastCompletedDate || ""
        };
    } catch {
        return {
            completedDays: [],
            learnedWords: 0,
            totalXP: 0,
            streak: 0,
            lastCompletedDate: ""
        };
    }
}

let progress = loadProgress();
let currentQuiz = [];
let currentDay = null;
let quizChecked = false;

function saveProgress() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function updateDashboard() {
    const completed = document.getElementById("completedDays");
    const words = document.getElementById("learnedWords");
    const xp = document.getElementById("totalXP");
    const streak = document.getElementById("streak");

    if (completed) {
        completed.textContent = `${progress.completedDays.length} / 365`;
    }

    if (words) words.textContent = progress.learnedWords;
    if (xp) xp.textContent = progress.totalXP;
    if (streak) streak.textContent = progress.streak;
}

function getLevel(day) {
    for (const [level, range] of Object.entries(LEVELS)) {
        if (day >= range.start && day <= range.end) {
            return level;
        }
    }

    return "A1";
}

async function startLesson(day = 1) {
    if (!Number.isInteger(day) || day < 1 || day > 365) {
        alert("Dars raqami 1 dan 365 gacha bo‘lishi kerak.");
        return;
    }

    const level = getLevel(day);
    const path = `Darslar/${level}/day${String(day).padStart(3, "0")}.json`;

    try {
        const response = await fetch(path);

        if (!response.ok) {
            throw new Error("Dars fayli topilmadi");
        }

        const lesson = await response.json();

        if (
            !Array.isArray(lesson.vocabulary) ||
            !Array.isArray(lesson.quiz) ||
            !lesson.reading ||
            !lesson.grammar
        ) {
            throw new Error("Dars faylining tuzilishi noto‘g‘ri");
        }

        lesson.day = lesson.day || day;
        showLesson(lesson);

    } catch (error) {
        console.error(error);

        alert(
            `${day}-kun darsi ochilmadi.\n\n` +
            `Kerakli fayl: ${path}\n\n` +
            `Fayl mavjudligini va JSON kodini tekshiring.`
        );
    }
}

function openLevel(level) {
    const range = LEVELS[level];

    if (!range) return;

    startLesson(range.start);
}

function showLesson(lesson) {
    const container = document.getElementById("lessonContainer");
    const homePage = document.getElementById("homePage");

    if (!container) {
        alert("lessonContainer elementi topilmadi.");
        return;
    }

    currentQuiz = lesson.quiz;
    currentDay = lesson.day;
    quizChecked = false;

    if (homePage) homePage.style.display = "none";

    container.style.display = "block";

    const vocabularyHTML = lesson.vocabulary.map((item, index) => `
        <div class="word-card">
            <h3>${index + 1}. ${item.word}</h3>
            <p>${item.translation}</p>
            <small>${item.example || ""}</small>
        </div>
    `).join("");

    const speakingHTML = (lesson.speaking || []).map(question => `
        <div class="speaking-item">${question}</div>
    `).join("");

    const quizHTML = currentQuiz.map((question, index) => `
        <div class="quiz-question">
            <h3>${index + 1}. ${question.q}</h3>

            ${(question.options || []).map((option, optionIndex) => `
                <label>
                    <input
                        type="radio"
                        name="question${index}"
                        value="${optionIndex}"
                    >
                    ${option}
                </label>
            `).join("")}
        </div>
    `).join("");

    container.innerHTML = `
        <div class="lesson-content">

            <button class="lesson-back" onclick="goHome()">
                ← Bosh sahifa
            </button>

            <div class="lesson-header">
                <span class="eyebrow">${getLevel(lesson.day)} LEVEL</span>
                <h1>${lesson.day}-kun: ${lesson.title}</h1>
                <p>${lesson.topic || ""}</p>
            </div>

            <section class="lesson-section">
                <h2>📚 Yangi so‘zlar (${lesson.vocabulary.length})</h2>
                <div class="vocabulary-list">
                    ${vocabularyHTML}
                </div>
            </section>

            <section class="lesson-section">
                <h2>📖 Reading</h2>
                <h3>${lesson.reading.title || "Reading practice"}</h3>
                <p class="reading-text">${lesson.reading.text || ""}</p>
            </section>

            <section class="lesson-section">
                <h2>📝 Grammar</h2>
                <h3>${lesson.grammar.title || ""}</h3>
                <p class="grammar-text">${lesson.grammar.explanation || ""}</p>
            </section>

            <section class="lesson-section">
                <h2>🎤 Speaking</h2>
                <div class="speaking-list">
                    ${speakingHTML}
                </div>
            </section>

            <section class="lesson-section">
                <h2>🎧 Listening</h2>
                <p class="listening-text">
                    ${lesson.listening?.instruction || "Listening mashqi"}
                </p>

                ${
                    lesson.listening?.audioUrl
                    ? `<audio controls src="${lesson.listening.audioUrl}"></audio>`
                    : ""
                }
            </section>

            <section class="lesson-section">
                <h2>🧠 Test</h2>

                <div id="quizArea">
                    ${quizHTML}
                </div>

                <div class="lesson-action">
                    <button onclick="checkQuiz()">
                        Testni tekshirish
                    </button>
                </div>

                <p id="quizResult"></p>
            </section>

            <section class="lesson-section lesson-complete">
                <h2>🏆 Darsni yakunlash</h2>
                <p>
                    Testni tekshirgandan keyin darsni yakunlashingiz mumkin.
                </p>

                <div class="lesson-action">
                    <button onclick="completeLesson()">
                        Darsni yakunlash
                    </button>
                </div>
            </section>

        </div>
    `;

    // Javob o‘zgarsa, test qayta tekshirilishi kerak
    container.querySelectorAll('input[type="radio"]').forEach(input => {
        input.addEventListener("change", () => {
            quizChecked = false;

            const result = document.getElementById("quizResult");

            if (result) {
                result.textContent = "Javob o‘zgardi. Testni qayta tekshiring.";
            }
        });
    });

    window.scrollTo(0, 0);
}

function checkQuiz() {
    if (!currentQuiz.length) {
        alert("Bu darsda test savollari mavjud emas.");
        return;
    }

    let score = 0;
    let answered = 0;

    currentQuiz.forEach((question, index) => {
        const selected = document.querySelector(
            `input[name="question${index}"]:checked`
        );

        if (selected) {
            answered++;

            if (Number(selected.value) === Number(question.answer)) {
                score++;
            }
        }
    });

    const result = document.getElementById("quizResult");

    if (answered !== currentQuiz.length) {
        quizChecked = false;

        result.textContent =
            `Hamma savolga javob bering: ${answered}/${currentQuiz.length}`;

        return;
    }

    quizChecked = true;

    result.textContent =
        `Natija: ${score}/${currentQuiz.length} — ${
            score === currentQuiz.length
                ? "Ajoyib!"
                : "Yaxshi harakat!"
        }`;
}

function updateStreak() {
    const today = getToday();

    if (progress.lastCompletedDate === today) {
        return;
    }

    if (progress.lastCompletedDate) {
        const previous = new Date(
            progress.lastCompletedDate + "T00:00:00"
        );

        const current = new Date(today + "T00:00:00");

        const difference = Math.round(
            (current - previous) / 86400000
        );

        if (difference === 1) {
            progress.streak++;
        } else {
            progress.streak = 1;
        }
    } else {
        progress.streak = 1;
    }

    progress.lastCompletedDate = today;
}

function completeLesson() {
    if (currentDay === null) return;

    if (!quizChecked) {
        alert("Avval testni ishlab, «Testni tekshirish» tugmasini bosing.");
        return;
    }

    if (progress.completedDays.includes(currentDay)) {
        alert("Bu dars avval yakunlangan!");
        return;
    }

    const lessonWords = document.querySelectorAll(".word-card").length;

    progress.completedDays.push(currentDay);
    progress.learnedWords += lessonWords;
    progress.totalXP += 50;

    updateStreak();
    saveProgress();
    updateDashboard();

    alert("Tabriklaymiz! Dars yakunlandi. +50 XP");

    goHome();
}

function goHome() {
    const container = document.getElementById("lessonContainer");
    const homePage = document.getElementById("homePage");

    if (container) {
        container.style.display = "none";
        container.innerHTML = "";
    }

    if (homePage) {
        homePage.style.display = "block";
    }

    currentDay = null;
    currentQuiz = [];
    quizChecked = false;

    updateDashboard();
    window.scrollTo(0, 0);
}

updateDashboard();
