// ==================== STATE ====================
let state = {
    token: null,
    user: null,
    courses: [],
    enrolledCourses: [],
    currentQuiz: null,
    quizIndex: 0,
    quizAnswers: [],
    currentTab: 'dashboard',
    themes: {},
    selectedAvatar: 0
};

// ==================== AVATARS ====================
const AVATARS = [
    'https://api.dicebear.com/7.x/avataaars/svg?seed=1',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=2',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=3',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=4',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=5',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=6',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=7',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=8',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=9',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=10'
];

// ==================== API ====================
const API = {
    base: window.location.origin,

    async request(endpoint, options = {}) {
        const headers = { 'Content-Type': 'application/json', ...options.headers };
        if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
        const response = await fetch(`${this.base}${endpoint}`, { ...options, headers });
        return response.json();
    },

    login(email, password) {
        return this.request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    },
    register(name, email, password, theme = 'default', avatar = 0) {
        return this.request('/api/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password, theme, avatar }) });
    },
    getCourses() { return this.request('/api/courses'); },
    getEnrolledCourses() { return this.request('/api/courses/enrolled'); },
    enroll(courseId) { return this.request('/api/courses/enroll', { method: 'POST', body: JSON.stringify({ courseId }) }); },
    getQuiz(courseId) { return this.request(`/api/quiz/${courseId}`); },
    submitQuiz(courseId, answers) { return this.request('/api/quiz/submit', { method: 'POST', body: JSON.stringify({ courseId, answers }) }); },
    getProgress() { return this.request('/api/progress'); },
    getLeagueProgress() { return this.request('/api/league/progress'); },
    askAI(question, history = []) {
        return this.request('/api/ai-tutor', {
            method: 'POST',
            body: JSON.stringify({ question, history })
        });
    }, getProfile() { return this.request('/api/user/profile'); },
    updateProfile(data) { return this.request('/api/user/profile', { method: 'PUT', body: JSON.stringify(data) }); },
    getThemes() { return this.request('/api/themes'); },
    getCommunityPosts() { return this.request('/api/community/posts'); },
    createPost(content) { return this.request('/api/community/posts', { method: 'POST', body: JSON.stringify({ content }) }); },
    likePost(postId) { return this.request(`/api/community/posts/${postId}/like`, { method: 'POST' }); }
};

// ==================== UI HELPERS ====================
function showToast(msg, type = 'success') {
    const colors = { success: '#22c55e', error: '#ef4444', warning: '#f59e0b', info: '#6366f1' };
    const toast = document.createElement('div');
    toast.style.cssText = `position:fixed;bottom:24px;right:24px;background:${colors[type]};color:white;padding:16px 24px;border-radius:12px;font-weight:500;box-shadow:0 10px 40px rgba(0,0,0,0.2);z-index:9999;max-width:400px;animation:slideUp 0.3s ease;`;
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateY(20px)'; setTimeout(() => toast.remove(), 300); }, 3000);
}

function showLoading() { document.getElementById('loadingScreen').classList.remove('hidden'); }
function hideLoading() { document.getElementById('loadingScreen').classList.add('hidden'); }

// ==================== AUTH ====================
function showLogin() {
    document.getElementById('loginForm').classList.add('active');
    document.getElementById('registerForm').classList.remove('active');
}

function showRegister() {
    document.getElementById('registerForm').classList.add('active');
    document.getElementById('loginForm').classList.remove('active');
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    showLoading();
    try {
        const data = await API.login(email, password);
        if (data.error) { showToast(data.error, 'error'); hideLoading(); return; }
        state.token = data.token;
        state.user = data.user;
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        hideLoading();
        document.getElementById('authModal').classList.add('hidden');
        document.getElementById('app').style.display = 'block';
        await initializeApp();
        showToast('Welcome back, ' + data.user.name + '! 🎉');
    } catch (error) { hideLoading(); showToast('Login failed', 'error'); }
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    if (password.length < 6) { showToast('Password must be at least 6 characters', 'warning'); return; }
    showLoading();
    try {
        const data = await API.register(name, email, password, 'default', 0);
        if (data.error) { showToast(data.error, 'error'); hideLoading(); return; }
        state.token = data.token;
        state.user = data.user;
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        hideLoading();
        document.getElementById('authModal').classList.add('hidden');
        document.getElementById('app').style.display = 'block';
        await initializeApp();
        showToast('Account created successfully! 🎉');
    } catch (error) { hideLoading(); showToast('Registration failed', 'error'); }
});

function checkSession() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
        state.token = token;
        state.user = JSON.parse(user);
        document.getElementById('authModal').classList.add('hidden');
        document.getElementById('app').style.display = 'block';
        initializeApp();
        return true;
    }
    return false;
}

function logout() {
    state.token = null; state.user = null;
    localStorage.removeItem('token'); localStorage.removeItem('user');
    document.getElementById('app').style.display = 'none';
    document.getElementById('authModal').classList.remove('hidden');
    showLogin();
    showToast('Logged out');
}

// ==================== THEME ====================
function applyTheme(themeName) {
    const theme = state.themes[themeName] || state.themes.default;
    document.documentElement.style.setProperty('--primary', theme.primary);
    document.documentElement.style.setProperty('--secondary', theme.secondary);
    document.documentElement.style.setProperty('--bg', theme.bg);
    document.documentElement.style.setProperty('--card-bg', theme.card);
    document.documentElement.style.setProperty('--text', theme.text);
}

// ==================== MAIN APP ====================
async function initializeApp() {
    if (!state.user) return;

    state.themes = await API.getThemes();

    if (state.user.theme && state.themes[state.user.theme]) {
        applyTheme(state.user.theme);
    }

    document.getElementById('welcomeName').textContent = state.user.name;
    document.getElementById('userNameDisplay').textContent = state.user.name;

    const avatarIndex = state.user.avatar || 0;
    const avatarUrl = AVATARS[avatarIndex] || AVATARS[0];
    document.getElementById('userAvatar').src = avatarUrl;
    document.getElementById('profileAvatar').src = avatarUrl;

    await Promise.all([
        loadCourses(),
        loadEnrolledCourses(),
        loadProgress(),
        loadCommunityPosts()
    ]);

    setupEventListeners();
    setupChat();
    setupQuiz();
    setupProfile();
}

// ==================== TAB NAVIGATION ====================
function switchTab(tabId) {
    document.querySelectorAll('.menu-item').forEach(el => el.classList.remove('active'));
    document.querySelector(`.menu-item[data-tab="${tabId}"]`)?.classList.add('active');
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.getElementById(tabId)?.classList.add('active');
    if (tabId === 'quiz') loadQuizSelection();
    if (tabId === 'profile') loadProfile();
    if (tabId === 'progress') initProgressChart();
    if (tabId === 'dashboard') {
        initActivityChart();
        loadProgress();
        loadLeagueProgress();
    }
}

function setupEventListeners() {
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', function () { switchTab(this.dataset.tab); });
    });
    document.getElementById('courseSearch')?.addEventListener('input', loadCourses);
    document.getElementById('courseFilter')?.addEventListener('change', loadCourses);
}

// ==================== LEAGUE PROGRESS ====================
async function loadLeagueProgress() {
    try {
        const data = await API.getLeagueProgress();
        if (data.nextLeague) {
            document.getElementById('leagueDesc').textContent =
                `${data.pointsToNext} more points to ${data.nextLeague.icon} ${data.nextLeague.name}`;
        } else {
            document.getElementById('leagueDesc').textContent = '🏆 Max Level Achieved! You are a Legend!';
        }
    } catch (error) { }
}

// ==================== COURSES ====================
async function loadCourses() {
    try {
        const data = await API.getCourses();
        state.courses = data;
        renderCourses(data);
    } catch (error) { showToast('Failed to load courses', 'error'); }
}

function renderCourses(courses) {
    const grid = document.getElementById('coursesGrid');
    if (!grid) return;
    if (!courses || courses.length === 0) {
        grid.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;padding:40px;"><h3>No courses found</h3></div>`;
        return;
    }
    grid.innerHTML = courses.map(course => `
        <div class="course-card slide-up">
            <div class="course-image" style="background:linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                <span style="font-size:48px;">${course.image || '📚'}</span>
                <span class="course-badge">${course.level}</span>
            </div>
            <div class="course-content">
                <h3>${course.title}</h3>
                <p>${course.description}</p>
                <div class="course-meta">
                    <span><i class="fas fa-clock"></i> ${course.duration}</span>
                    <span><i class="fas fa-users"></i> ${course.students}+</span>
                    <span><i class="fas fa-star star"></i> ${course.rating}</span>
                </div>
                <button class="btn-enroll ${isEnrolled(course.id) ? 'enrolled' : ''}" onclick="openCourse('${course.id}')">
                    ${isEnrolled(course.id) ? '✅ Enrolled' : '<i class="fas fa-external-link-alt"></i> Open Course'}
                </button>
            </div>
        </div>
    `).join('');
}

function isEnrolled(courseId) {
    return state.enrolledCourses.some(e => e.id === courseId);
}

async function enrollCourse(courseId) {
    if (isEnrolled(courseId)) { showToast('Already enrolled!', 'info'); return; }
    showLoading();
    try {
        const data = await API.enroll(courseId);
        if (data.error) { showToast(data.error, 'error'); hideLoading(); return; }
        await loadEnrolledCourses();
        await loadCourses();
        await loadProgress();
        hideLoading();
        document.querySelector('.course-modal')?.remove();
        showToast('🎉 Successfully enrolled!');
    } catch (error) { hideLoading(); showToast('Failed to enroll', 'error'); }
}

function openCourse(courseId) {
    const course = state.courses.find(c => c.id === courseId);
    if (!course) { showToast('Course not found', 'error'); return; }
    document.querySelector('.course-modal')?.remove();

    const modal = document.createElement('div');
    modal.className = 'modal course-modal';
    modal.style.cssText = `position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;z-index:1000;`;

    const resources = course.resources?.slice(0, 10).map(r =>
        `<a href="${r.url}" target="_blank" style="display:flex;align-items:center;gap:10px;padding:10px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;text-decoration:none;color:#0f172a;margin-bottom:6px;"><i class="fas fa-file-pdf" style="color:#ef4444;"></i>${r.name}</a>`
    ).join('') || '<p>No resources available</p>';

    modal.innerHTML = `
        <div style="background:white;border-radius:20px;max-width:700px;width:90%;padding:30px;max-height:80vh;overflow-y:auto;position:relative;">
            <button onclick="this.closest('.modal').remove()" style="position:absolute;top:15px;right:20px;background:none;border:none;font-size:24px;cursor:pointer;">✕</button>
            <div style="font-size:48px;">${course.image || '📚'}</div>
            <h2 style="margin:10px 0 5px;">${course.title}</h2>
            <p style="color:#64748b;">${course.description}</p>
            <div style="display:flex;gap:15px;margin:10px 0;font-size:14px;color:#64748b;flex-wrap:wrap;">
                <span>⏱ ${course.duration}</span>
                <span>📊 ${course.level}</span>
                <span>⭐ ${course.rating}</span>
                <span>👥 ${course.students}+ students</span>
            </div>
            <div style="margin:15px 0;"><h3>📚 Lessons</h3><ul style="list-style:none;padding:0;">${course.lessons?.map(l => `<li style="padding:8px 0;border-bottom:1px solid #f1f5f9;">✅ ${l}</li>`).join('') || '<li>No lessons listed</li>'}</ul></div>
            <div style="margin:15px 0;"><h3>📄 Resources</h3>${resources}</div>
            <button onclick="enrollCourse('${course.id}')" style="width:100%;padding:12px;background:${isEnrolled(course.id) ? '#22c55e' : '#6366f1'};color:white;border:none;border-radius:8px;font-weight:600;cursor:pointer;margin-top:10px;">
                ${isEnrolled(course.id) ? '✅ Enrolled' : '📖 Enroll Now'}
            </button>
            <button onclick="this.closest('.modal').remove()" style="width:100%;padding:10px;background:#f1f5f9;color:#0f172a;border:none;border-radius:8px;cursor:pointer;margin-top:8px;">Close</button>
        </div>
    `;
    document.body.appendChild(modal);
}

// ==================== ENROLLED COURSES ====================
async function loadEnrolledCourses() {
    try {
        const data = await API.getEnrolledCourses();
        state.enrolledCourses = Array.isArray(data) ? data : [];
        document.getElementById('courseBadge').textContent = state.enrolledCourses.length;
        renderContinueLearning(state.enrolledCourses);
        renderCourses(state.courses);
    } catch (error) { state.enrolledCourses = []; }
}

function renderContinueLearning(courses) {
    const container = document.getElementById('continueLearning');
    if (!container) return;
    if (!courses || courses.length === 0) {
        container.innerHTML = `<p style="color:#64748b;text-align:center;padding:20px;">No courses in progress. Enroll to start learning!</p>`;
        return;
    }
    container.innerHTML = courses.slice(0, 3).map(c => `
        <div class="course-progress-item">
            <div class="course-progress-info"><h4>${c.title}</h4><p>${c.progress || 0}% complete</p></div>
            <div class="progress-bar"><div class="progress-fill" style="width:${c.progress || 0}%;"></div></div>
            <button class="btn-resume" onclick="switchTab('courses')">Resume</button>
        </div>
    `).join('');
}

// ==================== PROGRESS ====================
async function loadProgress() {
    try {
        const data = await API.getProgress();
        document.getElementById('hoursLearned').textContent = data.hoursLearned || 0;
        document.getElementById('coursesCompleted').textContent = data.completedCourses || 0;
        document.getElementById('totalPoints').textContent = data.points || 0;
        document.getElementById('streakDays').textContent = data.streak || 0;
        document.getElementById('streakDisplay').innerHTML = `<i class="fas fa-fire"></i><span>${data.streak || 0} Day Streak</span>`;
        document.getElementById('pointsDisplay').innerHTML = `<i class="fas fa-trophy"></i><span>${data.points || 0} Points</span>`;

        if (data.league) {
            document.getElementById('leagueDisplay').innerHTML =
                `<span style="font-size:20px;">${data.league.icon}</span><span style="font-weight:600;color:${data.league.color};">${data.league.name}</span>`;
            document.getElementById('leagueBadge').textContent = `${data.league.icon} ${data.league.name}`;
            document.getElementById('leagueIcon').textContent = data.league.icon;
            document.getElementById('leagueName').textContent = data.league.name;
        }

        const circle = document.getElementById('progressCircle');
        if (circle) {
            circle.style.strokeDasharray = `${data.totalProgress || 0}, ${100 - (data.totalProgress || 0)}`;
        }

        renderSkillBars(data.courses || []);
    } catch (error) { console.error('Progress error:', error); }
}

function renderSkillBars(courses) {
    const container = document.getElementById('skillBars');
    if (!container) return;
    if (!courses || courses.length === 0) {
        container.innerHTML = '<p style="color:#64748b;">Start learning to see your skills grow!</p>';
        return;
    }
    container.innerHTML = courses.slice(0, 5).map(c => `
        <div class="skill-item">
            <span>${c.courseTitle}</span>
            <div class="skill-bar"><div class="skill-fill" style="width:${c.progress || 0}%;"></div></div>
            <span style="font-size:12px;color:#64748b;float:right;margin-top:-18px;">${c.progress || 0}%</span>
        </div>
    `).join('');
}

// ==================== CHARTS ====================
let activityChartInstance = null;
let progressChartInstance = null;

function initActivityChart() {
    const ctx = document.getElementById('activityChart');
    if (!ctx) return;
    if (activityChartInstance) activityChartInstance.destroy();

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const data = days.map(() => Math.floor(Math.random() * 60) + 20);

    activityChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: days,
            datasets: [{
                label: 'Learning Time (minutes)',
                data: data,
                backgroundColor: 'rgba(99,102,241,0.6)',
                borderColor: '#6366f1',
                borderWidth: 2,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
                x: { grid: { display: false } }
            }
        }
    });
}

function initProgressChart() {
    const ctx = document.getElementById('progressChart');
    if (!ctx) return;
    if (progressChartInstance) progressChartInstance.destroy();

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const data = months.map(() => Math.floor(Math.random() * 40) + 30);

    progressChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Overall Progress',
                data: data,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99,102,241,0.1)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#6366f1',
                pointRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, max: 100, grid: { color: 'rgba(0,0,0,0.05)' } },
                x: { grid: { display: false } }
            }
        }
    });
}

// ==================== QUIZ ====================
function setupQuiz() {
    document.getElementById('quizNextBtn')?.addEventListener('click', nextQuizQuestion);
}

async function loadQuizSelection() {
    const container = document.getElementById('quizCourseList');
    if (!container) return;
    if (!state.enrolledCourses || state.enrolledCourses.length === 0) {
        container.innerHTML = `<p style="color:#64748b;text-align:center;padding:20px;">📚 Enroll in a course to access quizzes!</p>`;
        return;
    }
    container.innerHTML = state.enrolledCourses.map(c => `
        <button class="quiz-course-btn" onclick="startQuiz('${c.id}')">
            <div style="font-size:32px;">${c.image || '📚'}</div>
            <div style="font-weight:600;">${c.title}</div>
            <div style="font-size:13px;color:#64748b;">${c.progress || 0}% complete</div>
            <div style="font-size:12px;color:#6366f1;">${c.quizScore || 0}% best score</div>
        </button>
    `).join('');
}

async function startQuiz(courseId) {
    showLoading();
    try {
        const data = await API.getQuiz(courseId);
        if (data.error) { showToast(data.error, 'error'); hideLoading(); return; }
        state.currentQuiz = data;
        state.quizIndex = 0;
        state.quizAnswers = [];
        state.currentQuizCourseId = courseId;
        document.getElementById('quizSelection').style.display = 'none';
        document.getElementById('quizContent').style.display = 'block';
        document.getElementById('quizResults').style.display = 'none';
        renderQuizQuestion();
        hideLoading();
    } catch (error) { hideLoading(); showToast('Failed to load quiz', 'error'); }
}

function renderQuizQuestion() {
    const questions = state.currentQuiz;
    const index = state.quizIndex;
    if (!questions || index >= questions.length) { submitQuiz(); return; }
    const q = questions[index];
    document.getElementById('quizQuestionNumber').textContent = `Question ${index + 1} of ${questions.length}`;
    document.getElementById('quizQuestionText').textContent = q.question;
    document.getElementById('quizProgressFill').style.width = `${(index / questions.length) * 100}%`;
    document.getElementById('quizOptions').innerHTML = q.options.map((opt, i) =>
        `<button class="quiz-option" onclick="selectQuizOption(this, ${i})">${opt}</button>`
    ).join('');
}

function selectQuizOption(element, index) {
    document.querySelectorAll('.quiz-option').forEach(el => el.classList.remove('selected'));
    element.classList.add('selected');
    state.quizAnswers[state.quizIndex] = index;
}

function nextQuizQuestion() {
    if (state.quizAnswers[state.quizIndex] === undefined) { showToast('Please select an answer!', 'warning'); return; }
    state.quizIndex++;
    renderQuizQuestion();
}

async function submitQuiz() {
    showLoading();
    try {
        const data = await API.submitQuiz(state.currentQuizCourseId, state.quizAnswers);
        if (data.error) { showToast(data.error, 'error'); hideLoading(); return; }
        document.getElementById('quizContent').style.display = 'none';
        document.getElementById('quizResults').style.display = 'block';
        document.getElementById('quizScoreDisplay').textContent = Math.round(data.percentage);

        let message = '';
        let emoji = '';
        if (data.percentage >= 80) { message = 'Excellent work! You\'re a star!'; emoji = '🌟'; }
        else if (data.percentage >= 60) { message = 'Good job! Keep learning!'; emoji = '👏'; }
        else { message = 'Keep practicing, you\'ll get there!'; emoji = '📚'; }
        document.getElementById('quizResultMessage').textContent = `${emoji} ${message}`;

        document.getElementById('quizPointsEarned').textContent = data.pointsEarned ? `+${data.pointsEarned} points earned!` : '';
        if (data.league) {
            document.getElementById('quizLeagueUpdate').textContent = `🏆 League: ${data.league.icon} ${data.league.name}`;
        }

        // Show wrong answers
        if (data.results) {
            let wrongAnswers = data.results.filter(r => !r.isCorrect);
            if (wrongAnswers.length > 0) {
                let wrongHtml = '<div style="margin-top:15px;text-align:left;background:#fef2f2;padding:15px;border-radius:8px;"><h4>❌ Wrong Answers:</h4>';
                wrongAnswers.forEach(r => {
                    wrongHtml += `<p style="margin:5px 0;font-size:14px;"><strong>Q:</strong> ${r.question}<br><span style="color:#dc2626;">Your answer: ${r.userAnswer}</span><br><span style="color:#16a34a;">Correct answer: ${r.correctAnswer}</span></p>`;
                });
                wrongHtml += '</div>';
                document.getElementById('quizWrongAnswers').innerHTML = wrongHtml;
            } else {
                document.getElementById('quizWrongAnswers').innerHTML = '<p style="color:#16a34a;font-weight:600;">✅ All answers correct! Perfect score!</p>';
            }
        }

        await loadProgress();
        hideLoading();
        showToast(`Score: ${Math.round(data.percentage)}%`, 'info');
    } catch (error) { hideLoading(); showToast('Failed to submit quiz', 'error'); }
}

function resetQuiz() {
    document.getElementById('quizSelection').style.display = 'block';
    document.getElementById('quizContent').style.display = 'none';
    document.getElementById('quizResults').style.display = 'none';
    document.getElementById('quizWrongAnswers').innerHTML = '';
    state.currentQuiz = null;
    state.quizIndex = 0;
    state.quizAnswers = [];
    loadQuizSelection();
}

// ==================== AI CHAT ====================
function setupChat() {
    document.getElementById('sendMessage').addEventListener('click', sendMessage);
    document.getElementById('chatInput').addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });
    document.querySelectorAll('.quick-question').forEach(btn => {
        btn.addEventListener('click', function () { document.getElementById('chatInput').value = this.dataset.question; sendMessage(); });
    });
}

// Conversation history
let chatHistory = [];

async function sendMessage() {
    const input = document.getElementById('chatInput');
    const question = input.value.trim();
    
    if (!question) {
        showToast('Please type a question!', 'warning');
        return;
    }
    
    // Add user message
    addChatMessage(question, true);
    input.value = '';
    input.disabled = true;
    
    // Add typing indicator
    const typingId = addTypingIndicator();
    
    try {
        const data = await API.askAI(question);
        
        // Remove typing indicator
        removeTypingIndicator(typingId);
        
        if (data.error) {
            addChatMessage('Sorry, I had trouble processing that. Please try again!', false);
            input.disabled = false;
            return;
        }
        
        addChatMessage(data.response, false);
        input.disabled = false;
        
    } catch (error) {
        removeTypingIndicator(typingId);
        addChatMessage('Sorry, something went wrong. Please try again!', false);
        input.disabled = false;
    }
}
function addChatMessage(text, isUser) {
    const container = document.getElementById('chatMessages');
    const div = document.createElement('div');
    div.className = `message ${isUser ? 'user-message' : 'ai-message'}`;
    div.innerHTML = `<div class="message-avatar"><i class="fas ${isUser ? 'fa-user' : 'fa-robot'}"></i></div><div class="message-content">${text.replace(/\n/g, '<br>')}</div>`;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

// ==================== PROFILE ====================
function setupProfile() {
    document.getElementById('saveProfile')?.addEventListener('click', saveProfile);
    const container = document.getElementById('avatarContainer');
    if (container) {
        container.innerHTML = AVATARS.map((url, index) => `
            <div class="avatar-option ${state.user?.avatar === index ? 'selected' : ''}" onclick="selectAvatar(${index})">
                <img src="${url}" alt="Avatar ${index + 1}" />
            </div>
        `).join('');
    }
}

function selectAvatar(index) {
    state.selectedAvatar = index;
    document.querySelectorAll('.avatar-option').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('.avatar-option')[index]?.classList.add('selected');
    document.getElementById('profileAvatar').src = AVATARS[index];
}

async function loadProfile() {
    try {
        const data = await API.getProfile();
        document.getElementById('profileName').value = data.name;
        document.getElementById('profileEmail').value = data.email;
        document.getElementById('profilePoints').textContent = data.points;
        document.getElementById('profileStreak').textContent = data.streak;
        document.getElementById('profileLeague').textContent = `${data.league.icon} ${data.league.name}`;
        document.getElementById('profileTheme').value = data.theme || 'default';
        document.getElementById('profileJoinDate').textContent = new Date(data.joinDate).toLocaleDateString();

        const avatarIndex = data.avatar || 0;
        document.getElementById('profileAvatar').src = AVATARS[avatarIndex];
        document.querySelectorAll('.avatar-option').forEach((el, i) => {
            el.classList.toggle('selected', i === avatarIndex);
        });
    } catch (error) { }
}

async function saveProfile() {
    const name = document.getElementById('profileName').value;
    const theme = document.getElementById('profileTheme').value;
    const avatar = state.selectedAvatar || 0;
    showLoading();
    try {
        const data = await API.updateProfile({ name, theme, avatar });
        if (data.error) { showToast(data.error, 'error'); hideLoading(); return; }
        state.user = { ...state.user, ...data };
        localStorage.setItem('user', JSON.stringify(state.user));
        if (state.themes[theme]) applyTheme(theme);
        document.getElementById('welcomeName').textContent = data.name;
        document.getElementById('userNameDisplay').textContent = data.name;
        document.getElementById('userAvatar').src = AVATARS[avatar];
        showToast('Profile updated! 🎉');
        hideLoading();
    } catch (error) { hideLoading(); showToast('Failed to update profile', 'error'); }
}

// ==================== COMMUNITY ====================
async function loadCommunityPosts() {
    try {
        const data = await API.getCommunityPosts();
        document.getElementById('communityPosts').innerHTML = data.map(p => `
            <div class="community-post">
                <div class="post-header"><img src="${p.userAvatar}" /><div><h4>${p.userName}</h4><span>${new Date(p.timestamp).toLocaleDateString()}</span></div></div>
                <p>${p.content}</p>
                <div class="post-actions"><button onclick="likePost('${p.id}')">❤️ ${p.likes}</button><button>💬 ${p.comments}</button></div>
            </div>
        `).join('');
    } catch (error) { }
}

async function likePost(postId) {
    try {
        const data = await API.likePost(postId);
        if (data.success) loadCommunityPosts();
    } catch (error) { }
}

function showCreatePost() {
    document.getElementById('createPostForm').style.display = 'block';
}

function hideCreatePost() {
    document.getElementById('createPostForm').style.display = 'none';
    document.getElementById('postContent').value = '';
}

async function createPost() {
    const content = document.getElementById('postContent').value.trim();
    if (!content) { showToast('Please write something!', 'warning'); return; }
    showLoading();
    try {
        const data = await API.createPost(content);
        if (data.error) { showToast(data.error, 'error'); hideLoading(); return; }
        hideCreatePost();
        loadCommunityPosts();
        hideLoading();
        showToast('Post published! 🎉');
    } catch (error) { hideLoading(); showToast('Failed to create post', 'error'); }
}

// ==================== INIT ====================
if (!checkSession()) {
    document.getElementById('authModal').classList.remove('hidden');
    document.getElementById('app').style.display = 'none';
}

document.addEventListener('DOMContentLoaded', () => { setTimeout(hideLoading, 500); });
// ==================== CHAT FUNCTIONS ====================

function addTypingIndicator() {
    const container = document.getElementById('chatMessages');
    if (!container) return null;
    
    const id = 'typing-' + Date.now();
    const div = document.createElement('div');
    div.id = id;
    div.className = 'message ai-message';
    div.innerHTML = `
        <div class="message-avatar"><i class="fas fa-robot"></i></div>
        <div class="message-content">
            <span style="display: inline-block; animation: pulse 1s infinite;">●</span>
            <span style="display: inline-block; animation: pulse 1s infinite 0.2s;">●</span>
            <span style="display: inline-block; animation: pulse 1s infinite 0.4s;">●</span>
        </div>
    `;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return id;
}

function removeTypingIndicator(id) {
    if (!id) return;
    const el = document.getElementById(id);
    if (el) el.remove();
}

console.log('🚀 AI E-Learning Platform initialized!');