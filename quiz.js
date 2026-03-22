
function saveQuiz(quiz) {
    let quizzes = JSON.parse(localStorage.getItem('quizzes') || '[]');
    quizzes.push(quiz);
    localStorage.setItem('quizzes', JSON.stringify(quizzes));
}

function getQuizzes() {
    return JSON.parse(localStorage.getItem('quizzes') || '[]');
}

function saveUser(user) {
    let users = JSON.parse(localStorage.getItem('users') || '[]');
    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));
}

function getUsers() {
    return JSON.parse(localStorage.getItem('users') || '[]');
}

function setCurrentUser(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser') || 'null');
}

function logoutUser() {
    localStorage.removeItem('currentUser');
}

// --- UI Rendering ---
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
    document.getElementById(pageId).style.display = 'block';
}

// --- Authentication ---
document.addEventListener('DOMContentLoaded', function() {
    // --- Add CodSoft Quiz if not present ---
    (function addCodSoftQuiz() {
        const codsoftQuizTitle = "CodSoft Internship Quiz";
        const codsoftQuestions = [
            {
                q: "What type of company is CodSoft?",
                opts: ["Manufacturing", "Software & IT Services", "Banking", "Agriculture"],
                correct: 1
            },
            {
                q: "What is CodSoft mainly known for?",
                opts: ["Food delivery", "Internship programs and software development", "Car manufacturing", "Movie production"],
                correct: 1
            },
            {
                q: "Which skill is commonly developed through CodSoft internships?",
                opts: ["Cooking", "Coding & Programming", "Dancing", "Driving"],
                correct: 1
            },
            {
                q: "CodSoft internships are mostly related to:",
                opts: ["Medical science", "Civil engineering only", "IT and software fields", "Sports training"],
                correct: 2
            },
            {
                q: "Which of the following is a popular domain in CodSoft internships?",
                opts: ["Web Development", "Farming", "Painting", "Singing"],
                correct: 0
            },
            {
                q: "CodSoft helps students to:",
                opts: ["Build practical projects", "Only read theory", "Play games", "Travel abroad"],
                correct: 0
            },
            {
                q: "What do students usually receive after completing CodSoft internship?",
                opts: ["Car", "Certificate", "House", "Phone"],
                correct: 1
            },
            {
                q: "Which programming language is commonly used in CodSoft tasks?",
                opts: ["HTML/CSS", "Python", "Java", "All of the above"],
                correct: 3
            },
            {
                q: "CodSoft internships are helpful for:",
                opts: ["Career growth", "Skill development", "Resume building", "All of the above"],
                correct: 3
            },
            {
                q: "CodSoft is most beneficial for:",
                opts: ["Students and beginners in tech", "Only doctors", "Only farmers", "Only athletes"],
                correct: 0
            }
        ];
        let quizzes = getQuizzes();
        if (!quizzes.some(q => q.title === codsoftQuizTitle)) {
            quizzes.push({
                title: codsoftQuizTitle,
                questions: codsoftQuestions,
                creator: "System"
            });
            localStorage.setItem('quizzes', JSON.stringify(quizzes));
        }
    })();

    // Navigation
    document.getElementById('nav-home').onclick = () => showPage('home-page');
    document.getElementById('nav-create').onclick = () => {
        if (!getCurrentUser()) {
            showPage('login-page');
        } else {
            showPage('create-page');
        }
    };
    document.getElementById('nav-list').onclick = () => showQuizList();
    document.getElementById('nav-login').onclick = () => showPage('login-page');
    document.getElementById('nav-logout').onclick = () => { logoutUser(); updateNav(); showPage('home-page'); };
    document.getElementById('nav-register').onclick = () => showPage('register-page');

    // Auth forms
    document.getElementById('register-form').onsubmit = function(e) {
        e.preventDefault();
        const username = this.username.value.trim();
        const password = this.password.value;
        if (!username || !password) return alert('Fill all fields');
        let users = getUsers();
        if (users.find(u => u.username === username)) return alert('User exists');
        saveUser({ username, password });
        alert('Registered! Please login.');
        showPage('login-page');
    };
    document.getElementById('login-form').onsubmit = function(e) {
        e.preventDefault();
        const username = this.username.value.trim();
        const password = this.password.value;
        let users = getUsers();
        let user = users.find(u => u.username === username && u.password === password);
        if (!user) return alert('Invalid credentials');
        setCurrentUser(user);
        updateNav();
        showPage('home-page');
    };

    // Quiz creation
    document.getElementById('quiz-form').onsubmit = function(e) {
        e.preventDefault();
        const title = this.title.value.trim();
        const questions = quizQuestions;
        if (!title || questions.length === 0) return alert('Add title and at least one question');
        saveQuiz({ title, questions, creator: getCurrentUser().username });
        alert('Quiz saved!');
        this.reset();
        quizQuestions = [];
        renderQuestionList();
        showPage('home-page');
    };

    // Add question
    document.getElementById('add-question-btn').onclick = function() {
        const q = document.getElementById('question-text').value.trim();
        const opts = [1,2,3,4].map(i => document.getElementById('option'+i).value.trim());
        const correct = document.querySelector('input[name="correct-option"]:checked');
        if (!q || opts.some(o => !o) || !correct) return alert('Fill all fields');
        quizQuestions.push({ q, opts, correct: parseInt(correct.value) });
        renderQuestionList();
        document.getElementById('question-form').reset();
    };

    updateNav();
    showPage('home-page');
});

function updateNav() {
    const user = getCurrentUser();
    document.getElementById('nav-login').style.display = user ? 'none' : 'inline';
    document.getElementById('nav-logout').style.display = user ? 'inline' : 'none';
    document.getElementById('nav-register').style.display = user ? 'none' : 'inline';
    document.getElementById('nav-create').style.display = user ? 'inline' : 'none';
    document.getElementById('welcome-user').textContent = user ? `Welcome, ${user.username}!` : '';
}

// --- Quiz Creation State ---
let quizQuestions = [];
function renderQuestionList() {
    const list = document.getElementById('question-list');
    list.innerHTML = quizQuestions.map((q, i) => `<li>Q${i+1}: ${q.q} [${q.opts.map((o,j) => j===q.correct?'*'+o+'*':o).join(', ')}]</li>`).join('');
}

// --- Quiz Listing ---
function showQuizList() {
    const quizzes = getQuizzes();
    const list = document.getElementById('quiz-list');
    list.innerHTML = quizzes.map((quiz, i) => `<li><b>${quiz.title}</b> by ${quiz.creator} <button onclick="startQuiz(${i})">Take Quiz</button></li>`).join('');
    showPage('list-page');
}

// --- Quiz Taking ---
let currentQuiz = null, currentQ = 0, userAnswers = [];
function startQuiz(idx) {
    currentQuiz = getQuizzes()[idx];
    currentQ = 0;
    userAnswers = [];
    showNextQuestion();
}
function showNextQuestion() {
    if (currentQ >= currentQuiz.questions.length) {
        showQuizResults();
        return;
    }
    const q = currentQuiz.questions[currentQ];
    document.getElementById('quiz-question').innerHTML = `<b>Q${currentQ+1}:</b> ${q.q}`;
    document.getElementById('quiz-options').innerHTML = q.opts.map((o,i) => `<label><input type='radio' name='quiz-opt' value='${i}'> ${o}</label><br>`).join('');
    document.getElementById('quiz-next-btn').onclick = function() {
        const sel = document.querySelector('input[name="quiz-opt"]:checked');
        if (!sel) return alert('Select an answer');
        userAnswers.push(parseInt(sel.value));
        currentQ++;
        showNextQuestion();
    };
    showPage('take-page');
}

// --- Quiz Results ---
function showQuizResults() {
    let correct = 0;
    let html = '';
    currentQuiz.questions.forEach((q, i) => {
        const userA = userAnswers[i];
        const isCorrect = userA === q.correct;
        if (isCorrect) correct++;
        html += `<div><b>Q${i+1}:</b> ${q.q}<br>Your answer: ${q.opts[userA] || 'No answer'}<br>Correct answer: ${q.opts[q.correct]}<br>${isCorrect ? '<span style=\'color:green\'>Correct</span>' : '<span style=\'color:red\'>Incorrect</span>'}</div><hr>`;
    });
    html = `<h3>Your Score: ${correct} / ${currentQuiz.questions.length}</h3>` + html;
    document.getElementById('quiz-results').innerHTML = html;
    showPage('results-page');
}
