// ============================================
// GARDENGUARD AI v9.0 - FULL ENGINE
// Időjárás, Globál növények, Kártevő keresés, Naptár
// ============================================

const API_URL = 'https://www.gardenguard.hu/api';
const WEATHER_API_KEY = '4d8fb5b93d4af21d66a2948710284366';

const AI_MODELS = {
    virag: { id: 'virag', name: 'Virág', icon: '🌸', description: 'Gyors válaszok', isPro: false },
    fa: { id: 'fa', name: 'Fa', icon: '🌳', description: 'Részletes válaszok', isPro: true }
};

const LEVELS = [
    { level: 1, name: 'Magvető', minXP: 0, icon: '🌱' },
    { level: 2, name: 'Palántázó', minXP: 100, icon: '🌿' },
    { level: 3, name: 'Hobbi Kertész', minXP: 300, icon: '🪴' },
    { level: 4, name: 'Kertész', minXP: 600, icon: '🌻' },
    { level: 5, name: 'Haladó Kertész', minXP: 1000, icon: '🌳' },
    { level: 6, name: 'Növényorvos', minXP: 1500, icon: '🥼' },
    { level: 7, name: 'Kertészmérnök', minXP: 2500, icon: '🎓' },
    { level: 8, name: 'Mester Kertész', minXP: 4000, icon: '👨‍🌾' },
    { level: 9, name: 'Botanikus', minXP: 6000, icon: '🔬' },
    { level: 10, name: 'Kertlegenda', minXP: 10000, icon: '👑' }
];

const XP_REWARDS = { addPlant: 20, completeTask: 15, askAI: 5, uploadPhoto: 10, dailyLogin: 25 };

const PEST_DATABASE = [
    {
        id: 'aphid', name: 'Levéltetű', category: 'insect', icon: '🐛', severity: 'medium',
        symptoms: ['Ragadós váladék a leveleken', 'Görbült, deformált levelek', 'Apró zöld/fekete rovarok a hajtásokon', 'Hangyák jelenléte a növényen'],
        affected: ['Rózsa', 'Paradicsom', 'Paprika', 'Bab', 'Uborka', 'Cukkini'],
        treatment: ['Szappanos vizes permetezés (1 ek szappan / 1 liter víz)', 'Neemolaj használata hetente', 'Katicabogarak betelepítése', 'Fokhagymás permet készítése'],
        prevention: ['Rendszeres ellenőrzés hetente', 'Társnövények ültetése (bazsalikom, menta)', 'Túlzott nitrogén kerülése', 'Erős vízsugárral lemosás']
    },
    {
        id: 'spider-mite', name: 'Takácsatka', category: 'insect', icon: '🕷️', severity: 'high',
        symptoms: ['Apró sárga pöttyök a leveleken', 'Finom pókháló a növényen', 'Levelek barnulása, száradása', 'Növény legyengülése'],
        affected: ['Paradicsom', 'Uborka', 'Rózsa', 'Szobanövények', 'Bab', 'Eper'],
        treatment: ['Páratartalom növelése 60% fölé', 'Neemolaj permetezés 3 naponta', 'Ragadozó atkák betelepítése', 'Kénes permet használata'],
        prevention: ['Magas páratartalom fenntartása', 'Rendszeres permetezés vízzel', 'Stresszmentes környezet', 'Fertőzött növények izolálása']
    },
    {
        id: 'powdery-mildew', name: 'Lisztharmat', category: 'fungus', icon: '🍄', severity: 'medium',
        symptoms: ['Fehér, lisztes bevonat a leveleken', 'Levelek sárgulása', 'Növekedés lelassulása', 'Levelek deformálódása'],
        affected: ['Uborka', 'Tök', 'Rózsa', 'Szőlő', 'Cukkini', 'Dinnye'],
        treatment: ['Tejpermet (1:9 arányban vízzel) hetente', 'Szódabikarbóna oldat (1 tk/liter)', 'Kéntartalmú permetszer', 'Fertőzött részek eltávolítása'],
        prevention: ['Jó szellőzés biztosítása', 'Reggeli öntözés (ne a levelekre)', 'Ellenálló fajták választása', 'Megfelelő növénytávolság']
    },
    {
        id: 'root-rot', name: 'Gyökérrothadás', category: 'fungus', icon: '🍄', severity: 'high',
        symptoms: ['Hervadás öntözés ellenére', 'Sárguló, hulló levelek', 'Barna, pépessé váló gyökerek', 'Kellemetlen szag a talajból'],
        affected: ['Szobanövények', 'Pozsgások', 'Palánták', 'Orchidea', 'Fikusz'],
        treatment: ['Érintett gyökerek levágása', 'Új, száraz talajba ültetés', 'Öntözés drasztikus csökkentése', 'Gombaölő szer használata'],
        prevention: ['Megfelelő vízelvezetés biztosítása', 'Mérsékelt öntözés', 'Jó minőségű földkeverék', 'Cserép alján kavics réteg']
    },
    {
        id: 'nitrogen-def', name: 'Nitrogénhiány', category: 'deficiency', icon: '⚠️', severity: 'medium',
        symptoms: ['Alsó levelek sárgulása', 'Halvány zöld szín az egész növényen', 'Lassú növekedés', 'Vékony, gyenge szárak'],
        affected: ['Minden növény, különösen levélzöldségek', 'Fűfélék', 'Kukorica'],
        treatment: ['Nitrogénben gazdag trágya adagolása', 'Komposzt hozzáadása', 'Szerves trágyázás (pl. csirkemag)', 'Nitrogénfixáló növények ültetése'],
        prevention: ['Rendszeres trágyázás', 'Talajvizsgálat évente', 'Zöldtrágyázás', 'Megfelelő vetésforgó']
    },
    {
        id: 'iron-def', name: 'Vashiány (Klorózis)', category: 'deficiency', icon: '⚠️', severity: 'medium',
        symptoms: ['Fiatal levelek sárgulása', 'Levélerek zöldek maradnak', 'Növekedés lelassulása', 'Levelek fehéredése súlyos esetben'],
        affected: ['Hortenzia', 'Rododendron', 'Citrusfélék', 'Rózsa', 'Azálea'],
        treatment: ['Vastartalmú lombtrágyázás', 'Talaj pH csökkentése', 'Kelát-vas adagolása', 'Savanyú komposzt használata'],
        prevention: ['Megfelelő talaj pH fenntartása', 'Rendszeres tápanyag-utánpótlás', 'Esővíz használata öntözéshez']
    },
    {
        id: 'tomato-mosaic', name: 'Paradicsom mozaik vírus', category: 'virus', icon: '🦠', severity: 'critical',
        symptoms: ['Foltos, mozaikos levélszín', 'Levelek görbülése, fodrosodása', 'Törpe növekedés', 'Termés deformálódása'],
        affected: ['Paradicsom', 'Paprika', 'Dohány', 'Petúnia'],
        treatment: ['Fertőzött növény azonnali eltávolítása', 'Nincs gyógymód, megelőzés a kulcs', 'Szerszámok fertőtlenítése', 'Fertőzött növények elégetése'],
        prevention: ['Fertőtlenített szerszámok használata', 'Ellenálló fajták választása', 'Vetésforgó alkalmazása', 'Dohányzás kerülése munkavégzés előtt']
    },
    {
        id: 'bacterial-wilt', name: 'Baktériumos hervadás', category: 'bacteria', icon: '🧫', severity: 'critical',
        symptoms: ['Hirtelen hervadás napközben', 'Éjszaka részleges felépülés', 'Barna színű edénynyalábok', 'Nyálkás váladék a szárból'],
        affected: ['Paradicsom', 'Paprika', 'Burgonya', 'Padlizsán'],
        treatment: ['Fertőzött növények azonnali eltávolítása', 'Talajfertőtlenítés', 'Nincs hatékony vegyszeres kezelés', 'Hosszú vetésforgó (4-5 év)'],
        prevention: ['Ellenálló fajták használata', 'Talajhigiénia', 'Vetésforgó', 'Steril szerszámok']
    },
    {
        id: 'slugs', name: 'Csigák és Meztelen csigák', category: 'insect', icon: '🐌', severity: 'medium',
        symptoms: ['Szabálytalan lyukak a leveleken', 'Ezüstös nyálkacsík', 'Éjszakai kártétel', 'Palánták eltűnése'],
        affected: ['Saláta', 'Káposzta', 'Eper', 'Hoszta', 'Évelők'],
        treatment: ['Sörcsapda éjszakára', 'Vasalapú csigaölő granulátum', 'Kézi gyűjtés alkonyatkor', 'Kávézacc szórása'],
        prevention: ['Száraz mulcs használata', 'Réz szalag a cserepekre', 'Természetes ellenségek (sün, béka)', 'Rendszeres gyomlálás']
    },
    {
        id: 'botrytis', name: 'Szürkepenész (Botrytis)', category: 'fungus', icon: '🍄', severity: 'high',
        symptoms: ['Szürke, poros penészbevonat', 'Rothadó virágok és termések', 'Barna, vizenyős foltok', 'Növényi részek elhalása'],
        affected: ['Szőlő', 'Eper', 'Paradicsom', 'Saláta', 'Dísznövények'],
        treatment: ['Fertőzött részek eltávolítása', 'Szellőzés javítása', 'Gombaölő permetezés', 'Páratartalom csökkentése'],
        prevention: ['Jó légáramlás biztosítása', 'Növények nem túl sűrű ültetése', 'Elhalt növényi részek eltávolítása', 'Reggeli öntözés']
    }
];

let STATE = {
    isAuthenticated: false,
    token: localStorage.getItem('authToken'),
    user: null,
    userId: null,
    currentSessionId: null,
    currentSessionMessageCount: 0,
    currentTab: 'chat',
    theme: localStorage.getItem('theme') || 'dark',
    plants: [],
    globalPlants: JSON.parse(localStorage.getItem('globalPlants') || '[]'),
    plantLikes: JSON.parse(localStorage.getItem('plantLikes') || '{}'),
    reminders: [],
    globalPests: JSON.parse(localStorage.getItem('globalPests') || '[]'),
    currentModel: localStorage.getItem('selectedModel') || 'virag',
    isPro: false,
    dailyQuestionsUsed: 0,
    profile: { displayName: '', photoURL: null },
    userStats: { xp: 0, totalPlants: 0, completedTasks: 0, aiQuestions: 0, photosUploaded: 0 },
    weather: null,
    weatherAlerts: [],
    currentPlantTab: 'my',
    currentPestTab: 'database',
    currentTaskTab: 'list',
    calendarDate: new Date(),
    selectedCalendarDay: null
};

// ============================================
// INICIALIZÁLÁS
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initApp();
    initPestDatabase();
    initModelSelector();
    loadDailyLimits();
    loadWeather();
    renderCalendar();
    initGoogleSignIn();
    
    const chatInput = document.getElementById('chat-input');
    if (chatInput) {
        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleChatSubmit(e); }
        });
    }
});

async function initApp() {
    if (STATE.token) {
        try {
            const data = await apiCall('/auth/me');
            STATE.isAuthenticated = true;
            STATE.user = data.user.displayName || data.user.email;
            STATE.userId = data.user.id;
            STATE.isPro = data.user.isPro;
            STATE.profile = { displayName: data.user.displayName || '', photoURL: data.user.photoURL || null };
            if (data.stats) STATE.userStats = data.stats;
        } catch (err) { localStorage.removeItem('authToken'); STATE.token = null; }
    }
    
    updateUserMenu();
    updateMobileUserSection();
    updateDashboard();
    
    if (STATE.isAuthenticated) { await loadSessions(); await loadPlants(); await loadReminders(); }
    if (!STATE.currentSessionId) createNewSession();
    renderGlobalPlants();
    renderGlobalPests();
    renderJournalEntries();
    console.log('✅ Engine.js v9.0 betöltve');
}

// ============================================
// API HELPER
// ============================================
async function apiCall(endpoint, method = 'GET', body = null) {
    const headers = { 'Content-Type': 'application/json' };
    if (STATE.token) headers['Authorization'] = `Bearer ${STATE.token}`;
    const options = { method, headers };
    if (body) options.body = JSON.stringify(body);
    const response = await fetch(`${API_URL}${endpoint}`, options);
    if (response.status === 401 || response.status === 403) { logout(); throw new Error('Munkamenet lejárt'); }
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Hiba történt');
    return data;
}

// ============================================
// IDŐJÁRÁS KEZELÉS
// ============================================
async function loadWeather() {
    try {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(async (pos) => {
                await fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
            }, async () => { await fetchWeatherByCity('Budapest'); });
        } else { await fetchWeatherByCity('Budapest'); }
    } catch (err) { console.error('Időjárás hiba:', err); }
}

async function fetchWeatherByCoords(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=metric&lang=hu`;
    const response = await fetch(url);
    const data = await response.json();
    processWeatherData(data);
}

async function fetchWeatherByCity(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${WEATHER_API_KEY}&units=metric&lang=hu`;
    const response = await fetch(url);
    const data = await response.json();
    processWeatherData(data);
}

function processWeatherData(data) {
    if (!data || data.cod !== 200) return;
    
    STATE.weather = {
        temp: Math.round(data.main.temp),
        feels: Math.round(data.main.feels_like),
        humidity: data.main.humidity,
        description: data.weather[0].description,
        icon: getWeatherIcon(data.weather[0].icon),
        city: data.name,
        wind: data.wind.speed
    };
    
    STATE.weatherAlerts = [];
    if (STATE.weather.temp <= 2) STATE.weatherAlerts.push({ type: 'frost', icon: '❄️', text: 'Fagyveszély! Védd a növényeidet!', color: 'frost' });
    if (STATE.weather.temp >= 32) STATE.weatherAlerts.push({ type: 'heat', icon: '🔥', text: 'Hőségriadó! Öntözz többször!', color: 'heat' });
    if (STATE.weather.humidity < 30) STATE.weatherAlerts.push({ type: 'drought', icon: '🏜️', text: 'Alacsony páratartalom! Párásíts!', color: 'drought' });
    
    renderWeatherWidget();
    localStorage.setItem('weatherData', JSON.stringify(STATE.weather));
}

function getWeatherIcon(iconCode) {
    const icons = { '01d': '☀️', '01n': '🌙', '02d': '⛅', '02n': '☁️', '03d': '☁️', '03n': '☁️', '04d': '☁️', '04n': '☁️', '09d': '🌧️', '09n': '🌧️', '10d': '🌦️', '10n': '🌧️', '11d': '⛈️', '11n': '⛈️', '13d': '❄️', '13n': '❄️', '50d': '🌫️', '50n': '🌫️' };
    return icons[iconCode] || '🌡️';
}

function renderWeatherWidget() {
    const widget = document.getElementById('weather-widget');
    const alertsContainer = document.getElementById('weather-alerts');
    
    if (widget && STATE.weather) {
        widget.innerHTML = `<div class="flex items-center gap-3 cursor-pointer" onclick="openWeatherModal()"><span class="text-4xl">${STATE.weather.icon}</span><div><p class="text-2xl font-bold">${STATE.weather.temp}°C</p><p class="text-sm opacity-80">${STATE.weather.description}</p></div><i class="ph ph-caret-right ml-auto text-xl opacity-60"></i></div>`;
        widget.classList.remove('hidden');
    }
    
    if (alertsContainer && STATE.weatherAlerts.length > 0) {
        alertsContainer.innerHTML = STATE.weatherAlerts.map(a => `<div class="weather-alert ${a.color}" onclick="openWeatherModal()"><span class="text-lg">${a.icon}</span><span class="text-sm font-medium">${a.text}</span></div>`).join('');
        alertsContainer.classList.remove('hidden');
    }
}

async function openWeatherModal() {
    const modal = document.getElementById('weather-modal');
    const content = document.getElementById('weather-modal-content');
    if (!modal || !content || !STATE.weather) return;
    
    content.innerHTML = `
        <div class="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl p-6 text-white mb-6">
            <div class="flex items-center justify-between mb-4"><div><p class="text-sm opacity-80">${STATE.weather.city}</p><p class="text-5xl font-bold">${STATE.weather.temp}°C</p><p class="text-lg capitalize">${STATE.weather.description}</p></div><span class="text-7xl">${STATE.weather.icon}</span></div>
            <div class="grid grid-cols-3 gap-4 text-center text-sm"><div><p class="opacity-70">Hőérzet</p><p class="font-bold">${STATE.weather.feels}°C</p></div><div><p class="opacity-70">Páratartalom</p><p class="font-bold">${STATE.weather.humidity}%</p></div><div><p class="opacity-70">Szél</p><p class="font-bold">${STATE.weather.wind} m/s</p></div></div>
        </div>
        ${STATE.weatherAlerts.length > 0 ? `<div class="mb-6"><h4 class="font-bold mb-3">⚠️ Aktív riasztások</h4><div class="space-y-2">${STATE.weatherAlerts.map(a => `<div class="weather-alert ${a.color}">${a.icon} ${a.text}</div>`).join('')}</div></div>` : ''}
        <div class="mb-6"><h4 class="font-bold mb-3">📅 5 napos előrejelzés</h4><div id="forecast-container" class="grid grid-cols-5 gap-2"><p class="col-span-5 text-center text-slate-400 text-sm">Betöltés...</p></div></div>
        <div class="bg-green-50 dark:bg-green-900/20 rounded-2xl p-4"><h4 class="font-bold text-green-700 dark:text-green-400 mb-2">🌱 Kertészeti javaslat</h4><p class="text-sm text-green-600 dark:text-green-300">${getGardeningAdvice()}</p></div>
    `;
    modal.classList.remove('hidden');
    
    try {
        const forecastData = await fetch5DayForecast();
        document.getElementById('forecast-container').innerHTML = forecastData;
    } catch (e) {}
}

async function fetch5DayForecast() {
    try {
        let url = `https://api.openweathermap.org/data/2.5/forecast?q=${STATE.weather?.city || 'Budapest'}&appid=${WEATHER_API_KEY}&units=metric&lang=hu`;
        const response = await fetch(url);
        const data = await response.json();
        const days = {};
        data.list.forEach(item => { const date = item.dt_txt.split(' ')[0]; if (!days[date]) days[date] = item; });
        const dayNames = ['Vas', 'Hét', 'Kedd', 'Sze', 'Csüt', 'Pén', 'Szo'];
        return Object.values(days).slice(0, 5).map(day => {
            const d = new Date(day.dt_txt);
            return `<div class="bg-slate-100 dark:bg-slate-800 rounded-xl p-3 text-center"><p class="text-xs text-slate-500">${dayNames[d.getDay()]}</p><p class="text-2xl my-1">${getWeatherIcon(day.weather[0].icon)}</p><p class="font-bold">${Math.round(day.main.temp)}°</p></div>`;
        }).join('');
    } catch (e) { return '<p class="col-span-5 text-center text-slate-400 text-sm">Nem sikerült</p>'; }
}

function getGardeningAdvice() {
    if (!STATE.weather) return 'Töltsd be az időjárást!';
    const temp = STATE.weather.temp, hum = STATE.weather.humidity;
    if (temp <= 2) return 'Fagyveszély! Takard le a fagyérzékeny növényeket!';
    if (temp >= 32) return 'Hőségben öntözz kora reggel vagy késő este!';
    if (temp >= 25 && hum < 40) return 'Meleg, száraz - öntözz bőségesen reggel!';
    if (hum > 80) return 'Magas páratartalom - figyelj a gombákra!';
    if (temp >= 15 && temp <= 25) return 'Ideális kertészkedési idő!';
    return 'Normál időjárás - folytasd a rutint!';
}

function closeWeatherModal() { document.getElementById('weather-modal')?.classList.add('hidden'); }

// ============================================
// TÉMA KEZELÉS
// ============================================
function initTheme() { if (STATE.theme === 'dark') document.documentElement.classList.add('dark'); else document.documentElement.classList.remove('dark'); }
function toggleTheme() { document.documentElement.classList.toggle('dark'); STATE.theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light'; localStorage.setItem('theme', STATE.theme); }

// ============================================
// MOBIL SIDEBAR
// ============================================
function toggleMobileSidebar(show) {
    const sidebar = document.getElementById('mobile-sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (!sidebar || !overlay) return;
    if (show) { sidebar.classList.add('active'); overlay.classList.add('active'); document.body.style.overflow = 'hidden'; }
    else { sidebar.classList.remove('active'); overlay.classList.remove('active'); document.body.style.overflow = ''; }
    updateMobileUserSection();
}

function updateMobileUserSection() {
    const section = document.getElementById('mobile-user-section');
    if (!section) return;
    if (STATE.isAuthenticated) {
        const initial = (STATE.profile.displayName || STATE.user || 'G').charAt(0).toUpperCase();
        section.innerHTML = `<div class="flex items-center gap-3"><div class="w-12 h-12 rounded-full bg-brand-primary flex items-center justify-center text-white text-xl font-bold">${initial}</div><div class="flex-grow min-w-0"><p class="font-semibold truncate">${STATE.profile.displayName || STATE.user || 'Felhasználó'}</p><p class="text-xs text-slate-500">${STATE.isPro ? '⭐ Pro' : 'Free'}</p></div></div>`;
    } else {
        section.innerHTML = `<div class="space-y-2"><button onclick="toggleMobileSidebar(false); toggleLoginModal(true);" class="w-full py-3 bg-brand-primary text-white rounded-xl font-semibold">Belépés</button><button onclick="toggleMobileSidebar(false); toggleRegisterModal(true);" class="w-full py-3 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold">Regisztráció</button></div>`;
    }
}

// ============================================
// AI MODELL KEZELÉS
// ============================================
function initModelSelector() { selectModel(STATE.currentModel, false); }

function selectModel(modelId, showToast = true) {
    const model = AI_MODELS[modelId];
    if (!model) return;
    if (model.isPro && !STATE.isPro) { openUpgradeModal(); return; }
    STATE.currentModel = modelId;
    localStorage.setItem('selectedModel', modelId);
    document.querySelectorAll('.model-option').forEach(btn => btn.classList.toggle('selected', btn.dataset.model === modelId));
    const headerIcon = document.getElementById('header-model-icon');
    const headerName = document.getElementById('header-model-name');
    const currentIndicator = document.getElementById('current-model-indicator');
    if (headerIcon) headerIcon.textContent = model.icon;
    if (headerName) headerName.textContent = model.name;
    if (currentIndicator) currentIndicator.textContent = `${model.icon} ${model.name}`;
    if (showToast) showSuccessToast(`${model.icon} ${model.name} kiválasztva`);
}

// ============================================
// NAPI LIMIT
// ============================================
function loadDailyLimits() {
    const today = new Date().toDateString();
    const savedDate = localStorage.getItem('lastQuestionDate');
    STATE.dailyQuestionsUsed = savedDate === today ? parseInt(localStorage.getItem('dailyQuestionsUsed') || '0') : 0;
    localStorage.setItem('dailyQuestionsUsed', STATE.dailyQuestionsUsed.toString());
    localStorage.setItem('lastQuestionDate', today);
    updateDailyLimitDisplay();
}

function incrementDailyUsage() { STATE.dailyQuestionsUsed++; localStorage.setItem('dailyQuestionsUsed', STATE.dailyQuestionsUsed.toString()); updateDailyLimitDisplay(); }
function canAskQuestion() { return STATE.isPro || STATE.dailyQuestionsUsed < 5; }
function getRemainingQuestions() { return STATE.isPro ? '∞' : Math.max(0, 5 - STATE.dailyQuestionsUsed); }
function updateDailyLimitDisplay() { const el = document.getElementById('daily-limit-indicator'); if (el) el.textContent = STATE.isPro ? 'Korlátlan' : `${getRemainingQuestions()}/5 kérdés`; }

// ============================================
// AUTH KEZELÉS
// ============================================
function toggleLoginModal(show) { document.getElementById('login-modal')?.classList.toggle('hidden', !show); }
function toggleRegisterModal(show) { document.getElementById('register-modal')?.classList.toggle('hidden', !show); }

// Alias függvények a HTML kompatibilitáshoz
function openLoginModal() { toggleLoginModal(true); }
function closeLoginModal() { toggleLoginModal(false); }
function openRegisterModal() { toggleRegisterModal(true); }
function closeRegisterModal() { toggleRegisterModal(false); }

// Gemini képelemzés
async function analyzeWithGemini() {
    if (!currentImageBase64) {
        showErrorToast('Először tölts fel egy képet!');
        return;
    }

    document.getElementById('welcome-screen')?.remove();
    appendMessageToDOM('user', 'Elemezd ezt a képet!', currentImageBase64);

    const imgData = currentImageBase64;
    clearImage();
    showTypingIndicator();

    try {
        const response = await apiCall('/chat', 'POST', {
            message: 'Elemezd részletesen ezt a növényképet! Azonosítsd a növényt, állapotát, és adj tanácsokat.',
            image_data: imgData,
            model: STATE.currentModel,
            sessionId: STATE.currentSessionId
        });
        removeTypingIndicator();
        appendMessageToDOM('ai', response.reply);
        incrementDailyUsage();
        showSuccessToast('Elemzés kész! 🔬');
    } catch (err) {
        removeTypingIndicator();
        appendMessageToDOM('ai', 'Hiba történt az elemzés során: ' + err.message);
    }
}

async function handleLogin(e) {
    e.preventDefault();
    try {
        const data = await apiCall('/auth/login', 'POST', { email: document.getElementById('login-email').value, password: document.getElementById('login-pass').value });
        STATE.token = data.token; STATE.isAuthenticated = true; STATE.user = data.user.displayName || data.user.email; STATE.userId = data.user.id; STATE.isPro = data.user.isPro;
        localStorage.setItem('authToken', data.token);
        toggleLoginModal(false);
        showSuccessToast('Sikeres bejelentkezés! 🌱');
        await initApp();
    } catch (err) { alert(err.message); }
}

async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('register-name').value.trim();
    const password = document.getElementById('register-pass').value;
    if (password !== document.getElementById('register-pass-confirm').value) { showErrorToast('A jelszavak nem egyeznek!'); return; }
    try {
        const data = await apiCall('/auth/register', 'POST', { email: document.getElementById('register-email').value.trim(), password, name });
        STATE.token = data.token; STATE.isAuthenticated = true; STATE.user = data.user.name || data.user.email; STATE.userId = data.user.id;
        localStorage.setItem('authToken', data.token);
        toggleRegisterModal(false);
        showSuccessToast(`Üdv, ${name}! 🌱`);
        await initApp();
    } catch (err) { showErrorToast(err.message); }
}

// Google bejelentkezés callback
async function handleGoogleCredentialResponse(response) {
    try {
        console.log('Google credential received');
        const data = await apiCall('/auth/google', 'POST', { credential: response.credential });
        
        STATE.token = data.token;
        STATE.isAuthenticated = true;
        STATE.user = data.user.displayName || data.user.email;
        STATE.userId = data.user.id;
        STATE.isPro = data.user.isPro;
        STATE.profile = {
            displayName: data.user.displayName || data.user.name,
            photoURL: data.user.photoURL
        };
        
        localStorage.setItem('authToken', data.token);
        
        toggleLoginModal(false);
        toggleRegisterModal(false);
        
        showSuccessToast(`Üdv, ${data.user.displayName || data.user.name}! 🌱`);
        await initApp();
        
    } catch (err) {
        console.error('Google login error:', err);
        showErrorToast('Google bejelentkezés sikertelen: ' + err.message);
    }
}

// Google Sign-In inicializálás
function initGoogleSignIn() {
    if (typeof google !== 'undefined' && google.accounts) {
        google.accounts.id.initialize({
            client_id: '134856868204-qq7nht1v6auoma85au2i6bn8e5gpcvs9.apps.googleusercontent.com',
            callback: handleGoogleCredentialResponse
        });
        
        // Render gombok
        const loginBtn = document.getElementById('google-signin-btn-login');
        const registerBtn = document.getElementById('google-signin-btn-register');
        
        if (loginBtn) {
            google.accounts.id.renderButton(loginBtn, { 
                theme: 'outline', 
                size: 'large', 
                width: '100%',
                text: 'signin_with',
                locale: 'hu'
            });
        }
        
        if (registerBtn) {
            google.accounts.id.renderButton(registerBtn, { 
                theme: 'outline', 
                size: 'large', 
                width: '100%',
                text: 'signup_with',
                locale: 'hu'
            });
        }
        
        console.log('✅ Google Sign-In inicializálva');
    } else {
        console.log('⏳ Google Sign-In SDK még nem töltődött be, újrapróbálkozás...');
        setTimeout(initGoogleSignIn, 500);
    }
}

// Google bejelentkezés trigger
function loginWithGoogle() {
    if (typeof google !== 'undefined' && google.accounts) {
        google.accounts.id.prompt((notification) => {
            if (notification.isNotDisplayed()) {
                console.log('Google prompt nem jelenik meg:', notification.getNotDisplayedReason());
                // Fallback: redirect alapú auth
                const clientId = '134856868204-qq7nht1v6auoma85au2i6bn8e5gpcvs9.apps.googleusercontent.com';
                const redirectUri = encodeURIComponent(window.location.origin + '/app.html');
                const scope = encodeURIComponent('email profile');
                window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=token&scope=${scope}`;
            }
        });
    } else {
        showErrorToast('Google bejelentkezés nem elérhető. Próbáld újra!');
        setTimeout(initGoogleSignIn, 1000);
    }
}

function logout() { STATE.token = null; STATE.isAuthenticated = false; STATE.user = null; STATE.userId = null; STATE.plants = []; STATE.reminders = []; localStorage.removeItem('authToken'); updateUserMenu(); updateMobileUserSection(); createNewSession(); showSuccessToast('Kijelentkeztél'); }

function updateUserMenu() {
    const menu = document.getElementById('user-menu');
    if (!menu) return;
    if (STATE.isAuthenticated) {
        const initial = (STATE.profile.displayName || STATE.user || 'G').charAt(0).toUpperCase();
        menu.innerHTML = `<button onclick="openProfileModal()" class="w-9 h-9 rounded-full bg-brand-primary flex items-center justify-center text-white font-bold text-sm">${initial}</button><button onclick="logout()" class="p-2 text-slate-400 hover:text-red-500"><i class="ph ph-sign-out text-xl"></i></button>`;
    } else { menu.innerHTML = `<button onclick="toggleLoginModal(true)" class="px-4 py-2 bg-brand-primary text-white rounded-xl text-sm font-semibold">Belépés</button>`; }
}

// ============================================
// NAVIGÁCIÓ
// ============================================
function switchTab(tabName) {
    STATE.currentTab = tabName;
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.getElementById(`tab-${tabName}`)?.classList.add('active');
    document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.tab === tabName));
}

// ============================================
// CHAT KEZELÉS
// ============================================
let currentImageBase64 = null;

async function createNewSession() {
    STATE.currentSessionId = 'sess_' + Date.now();
    STATE.currentSessionMessageCount = 0;
    const stream = document.getElementById('chat-stream');
    if (stream) {
        const weatherHTML = STATE.weather ? `<div id="weather-widget" class="weather-card mb-6 cursor-pointer" onclick="openWeatherModal()"><div class="flex items-center gap-3"><span class="text-4xl">${STATE.weather.icon}</span><div><p class="text-2xl font-bold">${STATE.weather.temp}°C</p><p class="text-sm opacity-80">${STATE.weather.description}</p></div><i class="ph ph-caret-right ml-auto text-xl opacity-60"></i></div></div>` : '<div id="weather-widget" class="hidden"></div>';
        const alertsHTML = STATE.weatherAlerts.length > 0 ? `<div id="weather-alerts" class="space-y-2 mb-6 max-w-md">${STATE.weatherAlerts.map(a => `<div class="weather-alert ${a.color}" onclick="openWeatherModal()">${a.icon} ${a.text}</div>`).join('')}</div>` : '<div id="weather-alerts" class="hidden"></div>';
        stream.innerHTML = `<div class="flex flex-col items-center justify-center h-full text-center" id="welcome-screen">${weatherHTML}${alertsHTML}<div class="w-20 h-20 rounded-3xl bg-gradient-to-br from-brand-primary to-teal-400 flex items-center justify-center shadow-2xl mb-6"><i class="ph-fill ph-plant text-4xl text-white"></i></div><h1 class="text-2xl font-bold mb-2">Szia! 🌱</h1><p class="text-slate-500 max-w-md text-sm mb-6">Kérdezz a növényeidről vagy tölts fel képet!</p><div class="flex flex-wrap gap-2 justify-center max-w-lg"><button onclick="sendSuggestion('Mi ez a növény?')" class="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-full text-sm">🔍 Mi ez?</button><button onclick="sendSuggestion('Miért sárgulnak a levelek?')" class="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-full text-sm">🍂 Sárga levelek</button><button onclick="sendSuggestion('Mikor kell öntözni?')" class="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-full text-sm">💧 Öntözés</button></div></div>`;
    }
    if (STATE.isAuthenticated) { try { await apiCall('/sessions', 'POST', { id: STATE.currentSessionId, title: 'Új beszélgetés' }); await loadSessions(); } catch (e) {} }
}

function sendSuggestion(text) { document.getElementById('chat-input').value = text; handleChatSubmit(); }

async function handleChatSubmit(e) {
    if (e) e.preventDefault();
    const input = document.getElementById('chat-input');
    const txt = input.value.trim();
    if (!txt && !currentImageBase64) return;
    if (!canAskQuestion()) { showErrorToast('Napi limit elérve!'); openUpgradeModal(); return; }
    document.getElementById('welcome-screen')?.remove();
    appendMessageToDOM('user', txt, currentImageBase64);
    input.value = ''; input.style.height = 'auto';
    const imgData = currentImageBase64;
    clearImage();
    showTypingIndicator();
    try {
        const response = await apiCall('/chat', 'POST', { message: txt, image_data: imgData, model: STATE.currentModel, sessionId: STATE.currentSessionId });
        removeTypingIndicator();
        appendMessageToDOM('ai', response.reply);
        incrementDailyUsage();
        STATE.currentSessionMessageCount++;
        if (STATE.currentSessionMessageCount === 1) await apiCall(`/sessions/${STATE.currentSessionId}`, 'PUT', { title: txt.substring(0, 30) });
        await loadSessions();
    } catch (err) { removeTypingIndicator(); appendMessageToDOM('ai', 'Hiba: ' + err.message); }
}

function appendMessageToDOM(sender, text, image = null) {
    const stream = document.getElementById('chat-stream');
    if (!stream) return;
    const isUser = sender === 'user';
    const formattedText = typeof marked !== 'undefined' && !isUser ? marked.parse(text) : text.replace(/\n/g, '<br>');
    const imgHtml = image ? `<div class="mb-3 rounded-xl overflow-hidden"><img src="${image}" class="max-w-full h-auto max-h-48 object-cover"></div>` : '';
    stream.insertAdjacentHTML('beforeend', `<div class="flex gap-3 max-w-3xl mx-auto ${isUser ? 'flex-row-reverse' : ''} mb-4"><div class="w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center text-white ${isUser ? 'bg-slate-500' : 'bg-gradient-to-br from-brand-primary to-teal-400'}"><i class="ph-bold ${isUser ? 'ph-user' : 'ph-plant'} text-sm"></i></div><div class="${isUser ? 'bg-slate-100 dark:bg-slate-700' : 'bg-white dark:bg-dark-surface border border-slate-100 dark:border-slate-700'} p-4 rounded-2xl max-w-[80%]">${imgHtml}<div class="text-sm ${!isUser ? 'markdown-body' : ''}">${formattedText}</div></div></div>`);
    stream.scrollTop = stream.scrollHeight;
}

function handleImageUpload(e) { const file = e.target.files[0]; if (!file) return; const reader = new FileReader(); reader.onloadend = function() { currentImageBase64 = reader.result; document.getElementById('img-preview').src = currentImageBase64; document.getElementById('image-preview-container').classList.remove('hidden'); }; reader.readAsDataURL(file); }
function clearImage() { currentImageBase64 = null; document.getElementById('image-preview-container')?.classList.add('hidden'); const upload = document.getElementById('image-upload'); if (upload) upload.value = ''; }

function showTypingIndicator() { const stream = document.getElementById('chat-stream'); if (!stream) return; stream.insertAdjacentHTML('beforeend', `<div id="typing-indicator" class="flex gap-3 max-w-3xl mx-auto mb-4"><div class="w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center text-white bg-gradient-to-br from-brand-primary to-teal-400"><i class="ph-bold ph-plant text-sm"></i></div><div class="p-4 rounded-2xl bg-white dark:bg-dark-surface border border-slate-100 dark:border-slate-700 w-20"><div class="flex gap-1.5 items-center justify-center"><div class="w-2 h-2 bg-slate-400 rounded-full typing-dot"></div><div class="w-2 h-2 bg-slate-400 rounded-full typing-dot"></div><div class="w-2 h-2 bg-slate-400 rounded-full typing-dot"></div></div></div></div>`); stream.scrollTop = stream.scrollHeight; }
function removeTypingIndicator() { document.getElementById('typing-indicator')?.remove(); }

// ============================================
// SESSION KEZELÉS
// ============================================
async function loadSessions() { if (!STATE.isAuthenticated) return; try { const sessions = await apiCall('/sessions'); renderSessions(sessions); } catch (e) {} }

function renderSessions(sessions) {
    const list = document.getElementById('session-list');
    const mobileList = document.getElementById('mobile-session-list');
    if (!list) return;
    const html = sessions.map(s => `<div class="group flex items-center justify-between p-3 rounded-xl cursor-pointer ${s.id === STATE.currentSessionId ? 'bg-brand-primary/10 text-brand-primary' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}"><div class="flex items-center gap-3 truncate flex-grow" onclick="loadChatHistory('${s.id}')"><i class="ph ph-chat-circle text-lg"></i><span class="truncate text-sm">${s.title || 'Beszélgetés'}</span></div><button onclick="deleteSession('${s.id}', event)" class="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500"><i class="ph-bold ph-trash text-sm"></i></button></div>`).join('');
    list.innerHTML = html;
    if (mobileList) mobileList.innerHTML = html;
}

async function loadChatHistory(sessionId) { STATE.currentSessionId = sessionId; const stream = document.getElementById('chat-stream'); if (stream) stream.innerHTML = ''; try { const messages = await apiCall(`/sessions/${sessionId}/messages`); STATE.currentSessionMessageCount = messages.filter(m => m.sender === 'user').length; messages.forEach(msg => appendMessageToDOM(msg.sender, msg.text, msg.image)); if (stream) stream.scrollTop = stream.scrollHeight; await loadSessions(); toggleMobileSidebar(false); } catch (e) {} }

async function deleteSession(sessionId, event) { if (event) event.stopPropagation(); if (!confirm('Törlöd?')) return; try { await apiCall(`/sessions/${sessionId}`, 'DELETE'); if (STATE.currentSessionId === sessionId) createNewSession(); await loadSessions(); } catch (e) {} }

// ============================================
// NÖVÉNYEK KEZELÉS (MY + GLOBAL)
// ============================================
function switchPlantTab(tab) {
    STATE.currentPlantTab = tab;
    document.querySelectorAll('#tab-plants .tab-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tab));
    document.getElementById('my-plants-section')?.classList.toggle('hidden', tab !== 'my');
    document.getElementById('global-plants-section')?.classList.toggle('hidden', tab !== 'global');
}

async function loadPlants() { if (!STATE.isAuthenticated) return; try { STATE.plants = await apiCall('/plants'); renderPlants(); updateReminderPlantSelect(); } catch (e) {} }

function renderPlants() {
    const grid = document.getElementById('plants-grid');
    const empty = document.getElementById('plants-empty');
    if (!grid) return;
    if (STATE.plants.length === 0) { grid.innerHTML = ''; empty?.classList.remove('hidden'); return; }
    empty?.classList.add('hidden');
    grid.innerHTML = STATE.plants.map(p => `<div class="plant-card bg-white dark:bg-dark-surface border border-slate-100 dark:border-slate-700 rounded-2xl overflow-hidden cursor-pointer" onclick="openPlantDetail('${p.id}')"><div class="h-32 bg-slate-100 dark:bg-slate-800 overflow-hidden relative">${p.photo ? `<img src="${p.photo}" class="w-full h-full object-cover">` : `<div class="w-full h-full flex items-center justify-center"><i class="ph ph-potted-plant text-4xl text-slate-300"></i></div>`}<div class="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${p.health >= 60 ? 'bg-green-500' : p.health >= 30 ? 'bg-yellow-500' : 'bg-red-500'} text-white">${p.health || 100}</div></div><div class="p-3"><h3 class="font-bold truncate">${p.name}</h3>${p.species ? `<p class="text-xs text-slate-500 truncate">${p.species}</p>` : ''}</div></div>`).join('');
}

function renderGlobalPlants() {
    const grid = document.getElementById('global-plants-grid');
    const empty = document.getElementById('global-plants-empty');
    if (!grid) return;
    if (STATE.globalPlants.length === 0) { grid.innerHTML = ''; empty?.classList.remove('hidden'); return; }
    empty?.classList.add('hidden');
    grid.innerHTML = STATE.globalPlants.map(p => {
        const likes = STATE.plantLikes[p.id] || 0;
        const isLiked = localStorage.getItem(`liked_${p.id}`) === 'true';
        return `<div class="plant-card bg-white dark:bg-dark-surface border border-slate-100 dark:border-slate-700 rounded-2xl overflow-hidden"><div class="h-32 bg-slate-100 dark:bg-slate-800 overflow-hidden">${p.photo ? `<img src="${p.photo}" class="w-full h-full object-cover">` : `<div class="w-full h-full flex items-center justify-center"><i class="ph ph-potted-plant text-4xl text-slate-300"></i></div>`}</div><div class="p-3"><h3 class="font-bold truncate">${p.name}</h3>${p.species ? `<p class="text-xs text-slate-500 truncate">${p.species}</p>` : ''}<div class="flex items-center justify-between mt-2"><p class="text-[10px] text-slate-400">${p.owner || 'Névtelen'}</p><button onclick="likeGlobalPlant('${p.id}')" class="heart-btn ${isLiked ? 'liked' : ''}"><i class="ph${isLiked ? '-fill' : ''} ph-heart"></i><span>${likes}</span></button></div></div></div>`;
    }).join('');
}

function likeGlobalPlant(plantId) {
    const isLiked = localStorage.getItem(`liked_${plantId}`) === 'true';
    if (isLiked) { STATE.plantLikes[plantId] = Math.max(0, (STATE.plantLikes[plantId] || 1) - 1); localStorage.removeItem(`liked_${plantId}`); }
    else { STATE.plantLikes[plantId] = (STATE.plantLikes[plantId] || 0) + 1; localStorage.setItem(`liked_${plantId}`, 'true'); }
    localStorage.setItem('plantLikes', JSON.stringify(STATE.plantLikes));
    renderGlobalPlants();
}

let currentPlantPhoto = null;

function openPlantModal(plantId = null) {
    const modal = document.getElementById('plant-modal');
    document.getElementById('plant-edit-id').value = '';
    document.getElementById('plant-name').value = '';
    document.getElementById('plant-species').value = '';
    document.getElementById('plant-date').value = '';
    document.getElementById('plant-location').value = '';
    document.getElementById('plant-notes').value = '';
    document.getElementById('plant-global-share').checked = false;
    document.getElementById('plant-photo-preview').innerHTML = '<i class="ph ph-potted-plant text-4xl text-slate-400"></i>';
    currentPlantPhoto = null;
    if (plantId) {
        const plant = STATE.plants.find(p => p.id == plantId);
        if (plant) {
            document.getElementById('plant-modal-title').textContent = 'Szerkesztés';
            document.getElementById('plant-edit-id').value = plantId;
            document.getElementById('plant-name').value = plant.name || '';
            document.getElementById('plant-species').value = plant.species || '';
            document.getElementById('plant-date').value = plant.planted_date || '';
            document.getElementById('plant-location').value = plant.location || '';
            document.getElementById('plant-notes').value = plant.notes || '';
            if (plant.photo) { currentPlantPhoto = plant.photo; document.getElementById('plant-photo-preview').innerHTML = `<img src="${plant.photo}" class="w-full h-full object-cover rounded-2xl">`; }
        }
    } else { document.getElementById('plant-modal-title').textContent = 'Új növény'; }
    modal?.classList.remove('hidden');
}

function closePlantModal() { document.getElementById('plant-modal')?.classList.add('hidden'); }
function handlePlantPhotoUpload(e) { const file = e.target.files[0]; if (!file) return; const reader = new FileReader(); reader.onloadend = function() { currentPlantPhoto = reader.result; document.getElementById('plant-photo-preview').innerHTML = `<img src="${currentPlantPhoto}" class="w-full h-full object-cover rounded-2xl">`; }; reader.readAsDataURL(file); }

async function savePlant(e) {
    e.preventDefault();
    const editId = document.getElementById('plant-edit-id').value;
    const isGlobal = document.getElementById('plant-global-share').checked;
    const plantData = { name: document.getElementById('plant-name').value, species: document.getElementById('plant-species').value, plantedDate: document.getElementById('plant-date').value, location: document.getElementById('plant-location').value, notes: document.getElementById('plant-notes').value, photo: currentPlantPhoto, health: 100 };
    try {
        if (editId) { await apiCall(`/plants/${editId}`, 'PUT', plantData); }
        else {
            await apiCall('/plants', 'POST', plantData);
            if (isGlobal) {
                const globalPlant = { id: 'gp_' + Date.now(), ...plantData, owner: STATE.profile.displayName || STATE.user || 'Névtelen', createdAt: Date.now() };
                STATE.globalPlants.unshift(globalPlant);
                localStorage.setItem('globalPlants', JSON.stringify(STATE.globalPlants));
                renderGlobalPlants();
            }
        }
        await loadPlants(); closePlantModal(); showSuccessToast('Növény mentve! 🌱');
    } catch (err) { showErrorToast(err.message); }
}

async function deletePlant(plantId) { if (!confirm('Törlöd?')) return; try { await apiCall(`/plants/${plantId}`, 'DELETE'); await loadPlants(); closePlantDetailModal(); } catch (e) {} }

function openPlantDetail(plantId) {
    const plant = STATE.plants.find(p => p.id == plantId);
    if (!plant) return;
    const content = document.getElementById('plant-detail-content');
    content.innerHTML = `<div class="h-48 bg-slate-100 dark:bg-slate-800 overflow-hidden relative">${plant.photo ? `<img src="${plant.photo}" class="w-full h-full object-cover">` : `<div class="w-full h-full flex items-center justify-center"><i class="ph ph-potted-plant text-6xl text-slate-300"></i></div>`}<div class="absolute top-4 right-4 px-3 py-1.5 rounded-full ${plant.health >= 60 ? 'bg-green-500' : 'bg-yellow-500'} text-white text-sm font-bold">${plant.health || 100}%</div></div><div class="p-6"><div class="flex items-center justify-between mb-4"><h2 class="text-2xl font-bold">${plant.name}</h2><button onclick="closePlantDetailModal()" class="text-slate-400"><i class="ph-bold ph-x text-xl"></i></button></div>${plant.species ? `<p class="text-slate-500 italic mb-4">${plant.species}</p>` : ''}${plant.notes ? `<p class="text-sm mb-4">${plant.notes}</p>` : ''}<div class="space-y-2"><button onclick="getAITipsForPlant('${plant.name}', '${plant.species || ''}')" class="w-full py-3 bg-brand-primary text-white rounded-xl font-semibold"><i class="ph ph-sparkle"></i> AI tippek</button><div class="flex gap-2"><button onclick="closePlantDetailModal(); openPlantModal('${plant.id}')" class="flex-1 py-3 border border-slate-200 dark:border-slate-600 rounded-xl font-semibold">Szerkesztés</button><button onclick="deletePlant('${plant.id}')" class="py-3 px-4 border border-red-200 text-red-500 rounded-xl"><i class="ph ph-trash"></i></button></div></div></div>`;
    document.getElementById('plant-detail-modal')?.classList.remove('hidden');
}

function closePlantDetailModal() { document.getElementById('plant-detail-modal')?.classList.add('hidden'); }
function getAITipsForPlant(name, species) { closePlantDetailModal(); switchTab('chat'); document.getElementById('chat-input').value = `Adj gondozási tippeket: "${name}"${species ? ` (${species})` : ''}`; handleChatSubmit(); }

// ============================================
// KÁRTEVŐK KEZELÉS (ADATBÁZIS + KÖZÖSSÉGI)
// ============================================
function switchPestTab(tab) {
    STATE.currentPestTab = tab;
    document.querySelectorAll('#tab-pests .tab-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tab));
    document.getElementById('pest-database-section')?.classList.toggle('hidden', tab !== 'database');
    document.getElementById('pest-community-section')?.classList.toggle('hidden', tab !== 'community');
}

function initPestDatabase() { renderPests(PEST_DATABASE); renderGlobalPests(); }

function renderPests(pests) {
    const grid = document.getElementById('pests-grid');
    if (!grid) return;
    grid.innerHTML = pests.map(p => `<div class="pest-card ${p.category} bg-white dark:bg-dark-surface border border-slate-100 dark:border-slate-700 rounded-2xl overflow-hidden cursor-pointer" onclick="openPestDetail('${p.id}')"><div class="h-28 bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-5xl">${p.icon}</div><div class="p-3"><h3 class="font-bold">${p.name}</h3><p class="text-xs text-slate-500 line-clamp-2">${p.symptoms[0]}</p><span class="inline-block mt-2 px-2 py-0.5 text-[10px] rounded-full ${p.severity === 'critical' ? 'bg-red-100 text-red-700' : p.severity === 'high' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'}">${p.severity === 'critical' ? 'Kritikus' : p.severity === 'high' ? 'Súlyos' : 'Közepes'}</span></div></div>`).join('');
}

function filterPests() {
    const search = document.getElementById('pest-search')?.value.toLowerCase() || '';
    const filtered = PEST_DATABASE.filter(p => p.name.toLowerCase().includes(search) || p.symptoms.some(s => s.toLowerCase().includes(search)) || p.treatment.some(t => t.toLowerCase().includes(search)) || p.affected.some(a => a.toLowerCase().includes(search)));
    renderPests(filtered);
}

function filterPestCategory(cat) {
    document.querySelectorAll('.pest-filter-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.category === cat));
    if (cat === 'all') renderPests(PEST_DATABASE);
    else renderPests(PEST_DATABASE.filter(p => p.category === cat));
}

function openPestDetail(pestId) {
    const pest = PEST_DATABASE.find(p => p.id === pestId);
    if (!pest) return;
    const content = document.getElementById('pest-modal-content');
    content.innerHTML = `<div class="h-40 bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-7xl">${pest.icon}</div><div class="p-6"><div class="flex items-center justify-between mb-4"><h2 class="text-2xl font-bold">${pest.name}</h2><button onclick="closePestModal()" class="text-slate-400"><i class="ph-bold ph-x text-xl"></i></button></div><span class="inline-block mb-4 px-3 py-1 text-xs rounded-full ${pest.severity === 'critical' ? 'bg-red-100 text-red-700' : pest.severity === 'high' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'}">${pest.severity === 'critical' ? 'Kritikus' : pest.severity === 'high' ? 'Súlyos' : 'Közepes'}</span><div class="space-y-4"><div><h4 class="font-semibold text-sm text-slate-500 uppercase mb-2">⚠️ Tünetek</h4><ul class="space-y-1">${pest.symptoms.map(s => `<li class="text-sm flex items-start gap-2"><i class="ph-fill ph-warning text-amber-500 mt-0.5"></i>${s}</li>`).join('')}</ul></div><div><h4 class="font-semibold text-sm text-slate-500 uppercase mb-2">🎯 Érintett növények</h4><div class="flex flex-wrap gap-1">${pest.affected.map(a => `<span class="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs">${a}</span>`).join('')}</div></div><div><h4 class="font-semibold text-sm text-slate-500 uppercase mb-2">💊 Kezelés</h4><ul class="space-y-1">${pest.treatment.map(t => `<li class="text-sm flex items-start gap-2"><i class="ph-fill ph-check-circle text-brand-primary mt-0.5"></i>${t}</li>`).join('')}</ul></div><div><h4 class="font-semibold text-sm text-slate-500 uppercase mb-2">🛡️ Megelőzés</h4><ul class="space-y-1">${pest.prevention.map(p => `<li class="text-sm flex items-start gap-2"><i class="ph-fill ph-shield-check text-blue-500 mt-0.5"></i>${p}</li>`).join('')}</ul></div></div><button onclick="askAIAboutPest('${pest.name}')" class="w-full mt-6 py-3 bg-brand-primary text-white rounded-xl font-semibold">🤖 Kérdezd az AI-t</button></div>`;
    document.getElementById('pest-modal')?.classList.remove('hidden');
}

function closePestModal() { document.getElementById('pest-modal')?.classList.add('hidden'); }
function askAIAboutPest(pestName) { closePestModal(); switchTab('chat'); document.getElementById('chat-input').value = `Mesélj részletesen a ${pestName} kártevőről!`; handleChatSubmit(); }

function renderGlobalPests() {
    const container = document.getElementById('global-pests-container');
    const empty = document.getElementById('global-pests-empty');
    if (!container) return;
    if (STATE.globalPests.length === 0) { container.innerHTML = ''; empty?.classList.remove('hidden'); return; }
    empty?.classList.add('hidden');
    container.innerHTML = STATE.globalPests.map(p => `<div class="bg-white dark:bg-dark-surface border border-slate-100 dark:border-slate-700 rounded-2xl p-4"><div class="flex items-start justify-between mb-2"><div><h4 class="font-bold">${p.pestName}</h4><p class="text-xs text-slate-500">📍 ${p.location} • 🌱 ${p.affectedPlant}</p></div><span class="${p.success === 'yes' ? 'text-green-500' : p.success === 'partial' ? 'text-yellow-500' : 'text-red-500'} text-lg">${p.success === 'yes' ? '✅' : p.success === 'partial' ? '🔶' : '❌'}</span></div><p class="text-sm">${p.treatment}</p><p class="text-[10px] text-slate-400 mt-2">${p.author} • ${new Date(p.createdAt).toLocaleDateString('hu-HU')}</p></div>`).join('');
}

function openGlobalPestModal() { document.getElementById('global-pest-name').value = ''; document.getElementById('global-pest-location').value = ''; document.getElementById('global-pest-plant').value = ''; document.getElementById('global-pest-treatment').value = ''; document.getElementById('global-pest-success').value = ''; document.getElementById('global-pest-modal')?.classList.remove('hidden'); }
function closeGlobalPestModal() { document.getElementById('global-pest-modal')?.classList.add('hidden'); }

function saveGlobalPest(e) {
    e.preventDefault();
    const pest = { id: 'gpe_' + Date.now(), pestName: document.getElementById('global-pest-name').value, location: document.getElementById('global-pest-location').value, affectedPlant: document.getElementById('global-pest-plant').value, treatment: document.getElementById('global-pest-treatment').value, success: document.getElementById('global-pest-success').value, author: STATE.profile.displayName || STATE.user || 'Névtelen', createdAt: Date.now() };
    STATE.globalPests.unshift(pest);
    localStorage.setItem('globalPests', JSON.stringify(STATE.globalPests));
    renderGlobalPests();
    closeGlobalPestModal();
    showSuccessToast('Tapasztalat megosztva! 🙏');
}

// ============================================
// TEENDŐK KEZELÉS (LISTA + NAPTÁR)
// ============================================
function switchTaskTab(tab) {
    STATE.currentTaskTab = tab;
    document.querySelectorAll('#tab-tasks .tab-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tab));
    document.getElementById('tasks-list-section')?.classList.toggle('hidden', tab !== 'list');
    document.getElementById('tasks-calendar-section')?.classList.toggle('hidden', tab !== 'calendar');
    if (tab === 'calendar') renderCalendar();
}

async function loadReminders() { if (!STATE.isAuthenticated) return; try { STATE.reminders = await apiCall('/reminders'); renderReminders(); renderCalendar(); updateTasksBadge(); } catch (e) {} }

function renderReminders() {
    const todayContainer = document.getElementById('today-tasks');
    const upcomingContainer = document.getElementById('upcoming-tasks');
    const emptyState = document.getElementById('tasks-empty');
    if (!todayContainer || !upcomingContainer) return;
    if (STATE.reminders.length === 0) { todayContainer.innerHTML = ''; upcomingContainer.innerHTML = ''; emptyState?.classList.remove('hidden'); return; }
    emptyState?.classList.add('hidden');
    const today = new Date(); today.setHours(23, 59, 59, 999);
    const todayTasks = STATE.reminders.filter(r => r.next_due <= today.getTime());
    const upcomingTasks = STATE.reminders.filter(r => r.next_due > today.getTime());
    const typeIcons = { water: '💧', fertilize: '🧪', prune: '✂️', repot: '🪴', check: '👀' };
    const typeNames = { water: 'Öntözés', fertilize: 'Trágyázás', prune: 'Metszés', repot: 'Átültetés', check: 'Ellenőrzés' };
    todayContainer.innerHTML = todayTasks.length > 0 ? todayTasks.map(r => { const plant = STATE.plants.find(p => p.id == r.plant_id); return `<div class="flex items-center gap-4 p-4 bg-white dark:bg-dark-surface border border-slate-100 dark:border-slate-700 rounded-2xl"><div class="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl">${typeIcons[r.type] || '📋'}</div><div class="flex-grow"><p class="font-semibold">${typeNames[r.type] || r.type}</p><p class="text-sm text-slate-500">${plant?.name || 'Ismeretlen'}</p></div><button onclick="completeReminder('${r.id}')" class="px-4 py-2 bg-brand-primary text-white rounded-xl text-sm font-semibold">Kész ✓</button></div>`; }).join('') : '<p class="text-slate-400 text-sm py-4 text-center">Nincs mai teendő 🎉</p>';
    upcomingContainer.innerHTML = upcomingTasks.length > 0 ? upcomingTasks.slice(0, 5).map(r => { const plant = STATE.plants.find(p => p.id == r.plant_id); return `<div class="flex items-center gap-4 p-4 bg-white dark:bg-dark-surface border border-slate-100 dark:border-slate-700 rounded-2xl"><div class="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl">${typeIcons[r.type] || '📋'}</div><div class="flex-grow"><p class="font-semibold">${typeNames[r.type] || r.type}</p><p class="text-sm text-slate-500">${plant?.name || 'Ismeretlen'}</p></div><p class="text-sm text-slate-400">${new Date(r.next_due).toLocaleDateString('hu-HU')}</p></div>`; }).join('') : '<p class="text-slate-400 text-sm py-4 text-center">Nincs közelgő teendő</p>';
}

function renderCalendar() {
    const container = document.getElementById('calendar-grid');
    const monthLabel = document.getElementById('calendar-month-label');
    if (!container) return;
    const year = STATE.calendarDate.getFullYear();
    const month = STATE.calendarDate.getMonth();
    const monthNames = ['Január', 'Február', 'Március', 'Április', 'Május', 'Június', 'Július', 'Augusztus', 'Szeptember', 'Október', 'November', 'December'];
    if (monthLabel) monthLabel.textContent = `${monthNames[month]} ${year}`;
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDay = (firstDay.getDay() + 6) % 7;
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
    const taskDays = new Set();
    STATE.reminders.forEach(r => { const d = new Date(r.next_due); if (d.getMonth() === month && d.getFullYear() === year) taskDays.add(d.getDate()); });
    let html = '';
    for (let i = 0; i < startDay; i++) html += '<div class="calendar-day empty"></div>';
    for (let day = 1; day <= lastDay.getDate(); day++) {
        const dateStr = `${year}-${month}-${day}`;
        const isToday = dateStr === todayStr;
        const hasTask = taskDays.has(day);
        const isSelected = STATE.selectedCalendarDay === day && STATE.calendarDate.getMonth() === month;
        html += `<div class="calendar-day ${isToday ? 'today' : ''} ${hasTask ? 'has-task' : ''} ${isSelected ? 'selected' : ''}" onclick="selectCalendarDay(${day})">${day}</div>`;
    }
    container.innerHTML = html;
    renderSelectedDayTasks();
}

function selectCalendarDay(day) { STATE.selectedCalendarDay = day; renderCalendar(); }

function renderSelectedDayTasks() {
    const container = document.getElementById('selected-day-tasks');
    if (!container) return;
    if (!STATE.selectedCalendarDay) { container.innerHTML = '<p class="text-slate-400 text-sm text-center py-4">Válassz egy napot</p>'; return; }
    const year = STATE.calendarDate.getFullYear();
    const month = STATE.calendarDate.getMonth();
    const dayTasks = STATE.reminders.filter(r => { const d = new Date(r.next_due); return d.getDate() === STATE.selectedCalendarDay && d.getMonth() === month && d.getFullYear() === year; });
    const typeIcons = { water: '💧', fertilize: '🧪', prune: '✂️', repot: '🪴', check: '👀' };
    const typeNames = { water: 'Öntözés', fertilize: 'Trágyázás', prune: 'Metszés', repot: 'Átültetés', check: 'Ellenőrzés' };
    if (dayTasks.length === 0) { container.innerHTML = `<p class="text-slate-400 text-sm text-center py-4">${STATE.selectedCalendarDay}. - Nincs teendő</p>`; return; }
    container.innerHTML = dayTasks.map(r => { const plant = STATE.plants.find(p => p.id == r.plant_id); return `<div class="flex items-center gap-3 p-3 bg-white dark:bg-dark-surface border border-slate-100 dark:border-slate-700 rounded-xl"><span class="text-xl">${typeIcons[r.type] || '📋'}</span><div class="flex-grow"><p class="font-medium text-sm">${typeNames[r.type] || r.type}</p><p class="text-xs text-slate-500">${plant?.name || 'Ismeretlen'}</p></div></div>`; }).join('');
}

function prevMonth() { STATE.calendarDate.setMonth(STATE.calendarDate.getMonth() - 1); STATE.selectedCalendarDay = null; renderCalendar(); }
function nextMonth() { STATE.calendarDate.setMonth(STATE.calendarDate.getMonth() + 1); STATE.selectedCalendarDay = null; renderCalendar(); }

function updateReminderPlantSelect() { const select = document.getElementById('reminder-plant'); if (!select) return; select.innerHTML = '<option value="">Válassz növényt...</option>' + STATE.plants.map(p => `<option value="${p.id}">${p.name}</option>`).join(''); }
function openReminderModal() { if (STATE.plants.length === 0) { alert('Először adj hozzá növényt!'); switchTab('plants'); return; } document.getElementById('reminder-modal')?.classList.remove('hidden'); }
function closeReminderModal() { document.getElementById('reminder-modal')?.classList.add('hidden'); }

async function saveReminder(e) {
    e.preventDefault();
    try {
        await apiCall('/reminders', 'POST', { plantId: document.getElementById('reminder-plant').value, type: document.getElementById('reminder-type').value, frequency: parseInt(document.getElementById('reminder-frequency').value), nextDue: Date.now() });
        await loadReminders(); closeReminderModal(); showSuccessToast('Emlékeztető létrehozva! ⏰');
    } catch (err) { showErrorToast(err.message); }
}

async function completeReminder(reminderId) { try { await apiCall(`/reminders/${reminderId}/complete`, 'PUT'); await loadReminders(); showSuccessToast('Teendő teljesítve! ✅'); } catch (e) {} }

function updateTasksBadge() { const badge = document.getElementById('tasks-badge'); if (!badge) return; const today = new Date(); today.setHours(23, 59, 59, 999); const count = STATE.reminders.filter(r => r.next_due <= today.getTime()).length; if (count > 0) { badge.textContent = count; badge.classList.remove('hidden'); } else badge.classList.add('hidden'); }

// ============================================
// PROFIL & DASHBOARD
// ============================================
function getCurrentLevel() { const xp = STATE.userStats.xp || 0; let currentLevel = LEVELS[0]; for (const level of LEVELS) { if (xp >= level.minXP) currentLevel = level; else break; } return currentLevel; }
function getXPProgress() { const current = getCurrentLevel(); const nextIndex = LEVELS.findIndex(l => l.level === current.level) + 1; const next = nextIndex < LEVELS.length ? LEVELS[nextIndex] : null; if (!next) return 100; return Math.round(((STATE.userStats.xp - current.minXP) / (next.minXP - current.minXP)) * 100); }

function updateDashboard() {
    const level = getCurrentLevel();
    const progress = getXPProgress();
    const profileHeader = document.getElementById('profile-header');
    if (profileHeader) {
        const initial = (STATE.profile.displayName || STATE.user || 'G').charAt(0).toUpperCase();
        profileHeader.innerHTML = `<div class="flex items-center gap-4 mb-4"><div class="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center text-4xl font-bold">${initial}</div><div class="flex-grow"><h2 class="text-2xl font-bold">${STATE.profile.displayName || STATE.user || 'Felhasználó'}</h2><p class="text-white/80">${level.icon} ${level.name}</p></div></div><div class="mb-2"><div class="flex justify-between text-sm mb-1"><span>${STATE.userStats.xp || 0} XP</span><span>Köv: ${LEVELS[LEVELS.findIndex(l => l.level === level.level) + 1]?.minXP || 'MAX'} XP</span></div><div class="h-3 bg-white/20 rounded-full overflow-hidden"><div class="h-full bg-white rounded-full" style="width: ${progress}%"></div></div></div>`;
    }
    const statsContent = document.getElementById('stats-content');
    if (statsContent) {
        statsContent.innerHTML = `<div class="grid grid-cols-2 gap-4 mb-6"><div class="bg-white dark:bg-dark-surface border border-slate-100 dark:border-slate-700 rounded-2xl p-4 text-center"><div class="text-3xl mb-1">🌱</div><p class="text-2xl font-bold">${STATE.plants.length}</p><p class="text-sm text-slate-500">Növény</p></div><div class="bg-white dark:bg-dark-surface border border-slate-100 dark:border-slate-700 rounded-2xl p-4 text-center"><div class="text-3xl mb-1">✅</div><p class="text-2xl font-bold">${STATE.userStats.completedTasks || 0}</p><p class="text-sm text-slate-500">Teljesített</p></div><div class="bg-white dark:bg-dark-surface border border-slate-100 dark:border-slate-700 rounded-2xl p-4 text-center"><div class="text-3xl mb-1">🤖</div><p class="text-2xl font-bold">${STATE.userStats.aiQuestions || 0}</p><p class="text-sm text-slate-500">AI kérdés</p></div><div class="bg-white dark:bg-dark-surface border border-slate-100 dark:border-slate-700 rounded-2xl p-4 text-center"><div class="text-3xl mb-1">📸</div><p class="text-2xl font-bold">${STATE.userStats.photosUploaded || 0}</p><p class="text-sm text-slate-500">Fotó</p></div></div>`;
    }
}

function openProfileModal() { document.getElementById('profile-name').value = STATE.profile.displayName || STATE.user || ''; document.getElementById('profile-modal')?.classList.remove('hidden'); toggleMobileSidebar(false); }
function closeProfileModal() { document.getElementById('profile-modal')?.classList.add('hidden'); }

async function saveProfile(event) {
    event.preventDefault();
    STATE.profile.displayName = document.getElementById('profile-name').value.trim();
    if (STATE.isAuthenticated) { try { await apiCall('/profile', 'PUT', { displayName: STATE.profile.displayName }); } catch (e) {} }
    localStorage.setItem('userProfile', JSON.stringify(STATE.profile));
    updateUserMenu(); updateMobileUserSection(); updateDashboard();
    closeProfileModal(); showSuccessToast('Profil mentve! ✅');
}

// ============================================
// NAPLÓ (JOURNAL) KEZELÉS
// ============================================
let journalEntries = JSON.parse(localStorage.getItem('journalEntries') || '[]');
let currentJournalPhoto = null;
let selectedJournalMood = 'happy';

function openJournalModal() {
    document.getElementById('journal-title').value = '';
    document.getElementById('journal-content').value = '';
    document.getElementById('journal-plant').value = '';
    document.getElementById('journal-photo-preview').classList.add('hidden');
    currentJournalPhoto = null;
    selectedJournalMood = 'happy';
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.classList.toggle('selected', btn.dataset.mood === 'happy');
        btn.classList.toggle('ring-2', btn.dataset.mood === 'happy');
        btn.classList.toggle('ring-brand-primary', btn.dataset.mood === 'happy');
    });
    document.getElementById('journal-modal')?.classList.remove('hidden');
}

function closeJournalModal() { document.getElementById('journal-modal')?.classList.add('hidden'); }

function selectMood(btn) {
    selectedJournalMood = btn.dataset.mood;
    document.querySelectorAll('.mood-btn').forEach(b => {
        b.classList.remove('selected', 'ring-2', 'ring-brand-primary');
    });
    btn.classList.add('selected', 'ring-2', 'ring-brand-primary');
}

function handleJournalPhotoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = function() {
        currentJournalPhoto = reader.result;
        const preview = document.getElementById('journal-photo-preview');
        preview.src = currentJournalPhoto;
        preview.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
}

function saveJournalEntry(e) {
    e.preventDefault();
    const entry = {
        id: 'journal_' + Date.now(),
        title: document.getElementById('journal-title').value.trim(),
        content: document.getElementById('journal-content').value.trim(),
        plantId: document.getElementById('journal-plant').value,
        mood: selectedJournalMood,
        photo: currentJournalPhoto,
        createdAt: Date.now()
    };
    journalEntries.unshift(entry);
    localStorage.setItem('journalEntries', JSON.stringify(journalEntries));
    renderJournalEntries();
    closeJournalModal();
    showSuccessToast('Bejegyzés mentve! 📓');
}

function renderJournalEntries() {
    const list = document.getElementById('journal-list');
    const empty = document.getElementById('journal-empty');
    if (!list) return;

    if (journalEntries.length === 0) {
        list.innerHTML = '';
        empty?.classList.remove('hidden');
        return;
    }

    empty?.classList.add('hidden');
    const moodEmojis = { sad: '😢', neutral: '😐', happy: '😊', excited: '🤩' };

    list.innerHTML = journalEntries.map(entry => {
        const plant = STATE.plants.find(p => p.id == entry.plantId);
        const date = new Date(entry.createdAt).toLocaleDateString('hu-HU', { year: 'numeric', month: 'short', day: 'numeric' });
        return `
            <div class="bg-white dark:bg-dark-surface border border-slate-100 dark:border-slate-700 rounded-2xl p-4 mb-3">
                <div class="flex items-start justify-between mb-2">
                    <div>
                        <h3 class="font-bold">${entry.title}</h3>
                        <p class="text-xs text-slate-400">${date} ${moodEmojis[entry.mood] || ''}</p>
                    </div>
                    <button onclick="deleteJournalEntry('${entry.id}')" class="text-slate-400 hover:text-red-500"><i class="ph ph-trash text-sm"></i></button>
                </div>
                ${entry.photo ? `<img src="${entry.photo}" class="w-full h-32 object-cover rounded-xl mb-2">` : ''}
                ${entry.content ? `<p class="text-sm text-slate-600 dark:text-slate-300">${entry.content}</p>` : ''}
                ${plant ? `<p class="text-xs text-brand-dark mt-2">🌱 ${plant.name}</p>` : ''}
            </div>
        `;
    }).join('');
}

function deleteJournalEntry(id) {
    if (!confirm('Törlöd a bejegyzést?')) return;
    journalEntries = journalEntries.filter(e => e.id !== id);
    localStorage.setItem('journalEntries', JSON.stringify(journalEntries));
    renderJournalEntries();
    showSuccessToast('Bejegyzés törölve');
}

// ============================================
// MODALS
// ============================================
function openSettingsModal() { toggleMobileSidebar(false); document.getElementById('settings-modal')?.classList.remove('hidden'); }
function closeSettingsModal() { document.getElementById('settings-modal')?.classList.add('hidden'); }
function openUpgradeModal() { document.getElementById('upgrade-modal')?.classList.remove('hidden'); }
function closeUpgradeModal() { document.getElementById('upgrade-modal')?.classList.add('hidden'); }
function openPrivacyModal() { document.getElementById('privacy-modal')?.classList.remove('hidden'); }
function closePrivacyModal() { document.getElementById('privacy-modal')?.classList.add('hidden'); }

// ============================================
// AI TOOLS
// ============================================
function toggleAIToolsMenu() { document.getElementById('ai-tools-menu')?.classList.toggle('active'); }

function openFutureVisionModal() { toggleAIToolsMenu(); document.getElementById('future-upload-section').classList.remove('hidden'); document.getElementById('future-preview-section').classList.add('hidden'); document.getElementById('future-loading').classList.add('hidden'); document.getElementById('future-result-section').classList.add('hidden'); document.getElementById('future-vision-modal')?.classList.remove('hidden'); }
function closeFutureVisionModal() { document.getElementById('future-vision-modal')?.classList.add('hidden'); }

let futureImageData = null, futureMonths = 1;
function handleFutureImageUpload(e) { const file = e.target.files[0]; if (!file) return; const reader = new FileReader(); reader.onloadend = function() { futureImageData = reader.result; document.getElementById('future-current-image').src = futureImageData; document.getElementById('future-upload-section').classList.add('hidden'); document.getElementById('future-preview-section').classList.remove('hidden'); }; reader.readAsDataURL(file); }
function selectFutureTime(months) { futureMonths = months; document.querySelectorAll('.future-card').forEach(c => c.classList.toggle('active', parseInt(c.dataset.months) === months)); }

async function generateFutureVision() {
    document.getElementById('future-preview-section').classList.add('hidden');
    document.getElementById('future-loading').classList.remove('hidden');
    await new Promise(r => setTimeout(r, 2000));
    const predictions = { 1: { size: '+10%', leaves: '+3', flowers: 'Nem', text: 'A növény egészségesen fejlődik.' }, 3: { size: '+25%', leaves: '+8', flowers: 'Talán', text: 'Jelentős növekedés várható.' }, 6: { size: '+50%', leaves: '+15', flowers: 'Igen', text: 'A növény virágozhat!' }, 12: { size: '+100%', leaves: '+30', flowers: 'Igen', text: 'Egy év múlva jelentősen megnő.' } };
    const pred = predictions[futureMonths];
    document.getElementById('future-loading').classList.add('hidden');
    document.getElementById('future-result-section').classList.remove('hidden');
    document.getElementById('future-time-label').textContent = `${futureMonths} hónap múlva`;
    document.getElementById('future-prediction').textContent = pred.text;
    document.getElementById('future-size').textContent = pred.size;
    document.getElementById('future-leaves').textContent = pred.leaves;
    document.getElementById('future-flowers').textContent = pred.flowers;
    document.getElementById('future-tasks').innerHTML = `<div class="bg-green-50 dark:bg-green-900/20 rounded-xl p-3 flex items-center gap-2 text-sm"><span class="text-green-500">✓</span><span>Rendszeres öntözés</span></div>`;
}

function openTimelapseModal() { toggleAIToolsMenu(); document.getElementById('timelapse-upload-section').classList.remove('hidden'); document.getElementById('timelapse-player-section').classList.add('hidden'); document.getElementById('timelapse-preview-grid').innerHTML = ''; document.getElementById('timelapse-count').textContent = '0/10 kép'; document.getElementById('timelapse-generate-btn').disabled = true; document.getElementById('timelapse-modal')?.classList.remove('hidden'); }
function closeTimelapseModal() { document.getElementById('timelapse-modal')?.classList.add('hidden'); }

let timelapseImages = [], timelapseInterval = null, timelapseIndex = 0, timelapsePlaying = true;
function handleTimelapseImages(e) { const files = Array.from(e.target.files); timelapseImages = []; files.forEach(file => { const reader = new FileReader(); reader.onloadend = function() { timelapseImages.push(reader.result); document.getElementById('timelapse-count').textContent = `${timelapseImages.length}/10 kép`; if (timelapseImages.length <= 10) document.getElementById('timelapse-preview-grid').innerHTML += `<div class="w-12 h-12 rounded-lg overflow-hidden bg-slate-100"><img src="${reader.result}" class="w-full h-full object-cover"></div>`; document.getElementById('timelapse-generate-btn').disabled = timelapseImages.length < 3; }; reader.readAsDataURL(file); }); }

function generateTimelapse() { document.getElementById('timelapse-upload-section').classList.add('hidden'); document.getElementById('timelapse-player-section').classList.remove('hidden'); document.getElementById('timelapse-container').innerHTML = `<img id="timelapse-frame" src="${timelapseImages[0]}" class="w-full h-64 object-contain rounded-xl bg-black">`; timelapseIndex = 0; timelapsePlaying = true; startTimelapsePlayback(); }
function startTimelapsePlayback() { const speed = parseInt(document.getElementById('timelapse-speed').value); if (timelapseInterval) clearInterval(timelapseInterval); timelapseInterval = setInterval(() => { if (!timelapsePlaying) return; timelapseIndex = (timelapseIndex + 1) % timelapseImages.length; document.getElementById('timelapse-frame').src = timelapseImages[timelapseIndex]; }, speed); }
function timelapsePlayPause() { timelapsePlaying = !timelapsePlaying; document.getElementById('timelapse-play-btn').innerHTML = timelapsePlaying ? '<i class="ph ph-pause text-2xl"></i>' : '<i class="ph ph-play text-2xl"></i>'; }
function updateTimelapseSpeed() { if (timelapsePlaying) startTimelapsePlayback(); }

function openSoilAnalysisModal() { toggleAIToolsMenu(); document.getElementById('soil-upload-section').classList.remove('hidden'); document.getElementById('soil-preview-section').classList.add('hidden'); document.getElementById('soil-loading').classList.add('hidden'); document.getElementById('soil-result-section').classList.add('hidden'); document.getElementById('soil-analysis-modal')?.classList.remove('hidden'); }
function closeSoilAnalysisModal() { document.getElementById('soil-analysis-modal')?.classList.add('hidden'); }

let soilImageData = null;
function handleSoilImageUpload(e) { const file = e.target.files[0]; if (!file) return; const reader = new FileReader(); reader.onloadend = function() { soilImageData = reader.result; document.getElementById('soil-preview-image').src = soilImageData; document.getElementById('soil-upload-section').classList.add('hidden'); document.getElementById('soil-preview-section').classList.remove('hidden'); }; reader.readAsDataURL(file); }

async function analyzeSoil() {
    document.getElementById('soil-preview-section').classList.add('hidden');
    document.getElementById('soil-loading').classList.remove('hidden');
    await new Promise(r => setTimeout(r, 2500));
    const types = ['Homokos', 'Agyagos', 'Vályogos', 'Humuszos'];
    const type = types[Math.floor(Math.random() * types.length)];
    const ph = (5.5 + Math.random() * 2.5).toFixed(1);
    const n = Math.floor(30 + Math.random() * 50), p = Math.floor(20 + Math.random() * 60), k = Math.floor(25 + Math.random() * 55);
    document.getElementById('soil-loading').classList.add('hidden');
    document.getElementById('soil-result-section').classList.remove('hidden');
    document.getElementById('soil-type').textContent = type;
    document.getElementById('soil-ph').textContent = ph;
    document.getElementById('soil-n-value').textContent = n + '%';
    document.getElementById('soil-p-value').textContent = p + '%';
    document.getElementById('soil-k-value').textContent = k + '%';
    document.getElementById('soil-nitrogen-bar').style.width = n + '%';
    document.getElementById('soil-phosphorus-bar').style.width = p + '%';
    document.getElementById('soil-potassium-bar').style.width = k + '%';
    const recs = [];
    if (n < 50) recs.push({ icon: '🌿', text: 'Nitrogén pótlás ajánlott' });
    if (p < 40) recs.push({ icon: '💪', text: 'Foszfor pótlás szükséges' });
    if (k < 40) recs.push({ icon: '🍌', text: 'Kálium hiány' });
    document.getElementById('soil-recommendations').innerHTML = recs.length > 0 ? recs.map(r => `<div class="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-3 flex items-center gap-2 text-sm"><span>${r.icon}</span><span>${r.text}</span></div>`).join('') : '<div class="bg-green-50 dark:bg-green-900/20 rounded-xl p-3 text-sm text-center">✅ A talaj megfelelő!</div>';
}

// ============================================
// TOAST
// ============================================
function showSuccessToast(message) { const toast = document.createElement('div'); toast.className = 'fixed bottom-24 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-2xl z-50 flex items-center gap-3'; toast.innerHTML = `<i class="ph-fill ph-check-circle text-brand-primary text-xl"></i><span class="font-medium">${message}</span>`; document.body.appendChild(toast); setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity 0.3s'; setTimeout(() => toast.remove(), 300); }, 3000); }
function showErrorToast(message) { const toast = document.createElement('div'); toast.className = 'fixed bottom-24 left-1/2 -translate-x-1/2 bg-red-500 text-white px-6 py-3 rounded-2xl shadow-2xl z-50 flex items-center gap-3'; toast.innerHTML = `<i class="ph-fill ph-warning-circle text-xl"></i><span class="font-medium">${message}</span>`; document.body.appendChild(toast); setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity 0.3s'; setTimeout(() => toast.remove(), 300); }, 4000); }

// ============================================
// GLOBÁLIS EXPORT
// ============================================
window.STATE = STATE;
window.toggleTheme = toggleTheme;
window.toggleMobileSidebar = toggleMobileSidebar;
window.selectModel = selectModel;
window.toggleLoginModal = toggleLoginModal;
window.toggleRegisterModal = toggleRegisterModal;
window.openLoginModal = openLoginModal;
window.closeLoginModal = closeLoginModal;
window.openRegisterModal = openRegisterModal;
window.closeRegisterModal = closeRegisterModal;
window.analyzeWithGemini = analyzeWithGemini;
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.logout = logout;
window.switchTab = switchTab;
window.createNewSession = createNewSession;
window.sendSuggestion = sendSuggestion;
window.handleChatSubmit = handleChatSubmit;
window.handleImageUpload = handleImageUpload;
window.clearImage = clearImage;
window.loadChatHistory = loadChatHistory;
window.deleteSession = deleteSession;
window.switchPlantTab = switchPlantTab;
window.openPlantModal = openPlantModal;
window.closePlantModal = closePlantModal;
window.handlePlantPhotoUpload = handlePlantPhotoUpload;
window.savePlant = savePlant;
window.deletePlant = deletePlant;
window.openPlantDetail = openPlantDetail;
window.closePlantDetailModal = closePlantDetailModal;
window.getAITipsForPlant = getAITipsForPlant;
window.likeGlobalPlant = likeGlobalPlant;
window.switchPestTab = switchPestTab;
window.filterPests = filterPests;
window.filterPestCategory = filterPestCategory;
window.openPestDetail = openPestDetail;
window.closePestModal = closePestModal;
window.askAIAboutPest = askAIAboutPest;
window.openGlobalPestModal = openGlobalPestModal;
window.closeGlobalPestModal = closeGlobalPestModal;
window.saveGlobalPest = saveGlobalPest;
window.switchTaskTab = switchTaskTab;
window.openReminderModal = openReminderModal;
window.closeReminderModal = closeReminderModal;
window.saveReminder = saveReminder;
window.completeReminder = completeReminder;
window.prevMonth = prevMonth;
window.nextMonth = nextMonth;
window.selectCalendarDay = selectCalendarDay;
window.openWeatherModal = openWeatherModal;
window.closeWeatherModal = closeWeatherModal;
window.openProfileModal = openProfileModal;
window.closeProfileModal = closeProfileModal;
window.saveProfile = saveProfile;
window.openSettingsModal = openSettingsModal;
window.closeSettingsModal = closeSettingsModal;
window.openUpgradeModal = openUpgradeModal;
window.closeUpgradeModal = closeUpgradeModal;
window.openPrivacyModal = openPrivacyModal;
window.closePrivacyModal = closePrivacyModal;
window.openJournalModal = openJournalModal;
window.closeJournalModal = closeJournalModal;
window.selectMood = selectMood;
window.handleJournalPhotoUpload = handleJournalPhotoUpload;
window.saveJournalEntry = saveJournalEntry;
window.deleteJournalEntry = deleteJournalEntry;
window.toggleAIToolsMenu = toggleAIToolsMenu;
window.openFutureVisionModal = openFutureVisionModal;
window.closeFutureVisionModal = closeFutureVisionModal;
window.handleFutureImageUpload = handleFutureImageUpload;
window.selectFutureTime = selectFutureTime;
window.generateFutureVision = generateFutureVision;
window.openTimelapseModal = openTimelapseModal;
window.closeTimelapseModal = closeTimelapseModal;
window.handleTimelapseImages = handleTimelapseImages;
window.generateTimelapse = generateTimelapse;
window.timelapsePlayPause = timelapsePlayPause;
window.updateTimelapseSpeed = updateTimelapseSpeed;
window.openSoilAnalysisModal = openSoilAnalysisModal;
window.closeSoilAnalysisModal = closeSoilAnalysisModal;
window.handleSoilImageUpload = handleSoilImageUpload;
window.analyzeSoil = analyzeSoil;
window.handleGoogleCredentialResponse = handleGoogleCredentialResponse;
window.initGoogleSignIn = initGoogleSignIn;
window.loginWithGoogle = loginWithGoogle;

console.log('🌱 GardenGuard v9.0 Engine loaded!');