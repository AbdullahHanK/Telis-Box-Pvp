document.addEventListener('DOMContentLoaded', () => {
    const trackBtn = document.getElementById('trackBtn');
    const usernameInput = document.getElementById('usernameInput');
    const activityLog = document.getElementById('activityLog');
    const notificationToggle = document.getElementById('notificationToggle');
    const themeToggle = document.getElementById('themeToggle');
    const tabs = document.querySelectorAll('.tab-link');
    const tabContents = document.querySelectorAll('.tab-content');

    let trackedUser = localStorage.getItem('trackedUser') || '';
    let notificationsEnabled = localStorage.getItem('notificationsEnabled') === 'true';
    let currentTheme = localStorage.getItem('theme') || 'dark';
    let activityInterval;

    // =================================================================
    // INITIAL SETUP
    // =================================================================
    function initialize() {
        if (trackedUser) {
            usernameInput.value = trackedUser;
            startTracking(trackedUser);
        }
        updateNotificationButton();
        applyTheme(currentTheme);
        loadActivityLog();
    }

    // =================================================================
    // EVENT LISTENERS
    // =================================================================
    trackBtn.addEventListener('click', () => {
        const username = usernameInput.value.trim();
        if (username) {
            trackedUser = username;
            localStorage.setItem('trackedUser', username);
            startTracking(username);
            addActivity(`'${username}' takip edilmeye başlandı.`);
        }
    });

    notificationToggle.addEventListener('click', () => {
        if (notificationsEnabled) {
            notificationsEnabled = false;
            updateNotificationButton();
            localStorage.setItem('notificationsEnabled', 'false');
        } else {
            requestNotificationPermission();
        }
    });

    themeToggle.addEventListener('click', () => {
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
    });

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.getAttribute('data-tab');

            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            tabContents.forEach(content => {
                if (content.id === target) {
                    content.classList.add('active');
                } else {
                    content.classList.remove('active');
                }
            });
        });
    });

    // =================================================================
    // CORE FUNCTIONS
    // =================================================================
    function startTracking(username) {
        if (activityInterval) {
            clearInterval(activityInterval);
        }
        console.log(`Takip başladı: ${username}`);

        // --- MOCK ACTIVITY GENERATOR ---
        // DİKKAT: Bu bölüm, gerçek TikTok verilerini çekmez.
        // Yalnızca arayüzün ve bildirim sisteminin nasıl çalıştığını göstermek için
        // her 10 saniyede bir sahte bir aktivite oluşturur.
        // Gerçek bir entegrasyon için TikTok API'sine erişim gereklidir.
        activityInterval = setInterval(() => {
            const activities = [
                "yeni bir video paylaştı.",
                "bir hikaye ekledi.",
                "bir yoruma yanıt verdi.",
                "canlı yayına başladı.",
                "profil resmini güncelledi."
            ];
            const randomActivity = activities[Math.floor(Math.random() * activities.length)];
            const activityText = `'${username}' ${randomActivity}`;
            addActivity(activityText);
            if (notificationsEnabled) {
                showNotification(activityText);
            }
        }, 10000);
    }

    function addActivity(text) {
        const logEntry = {
            text,
            time: new Date().toISOString()
        };

        let logs = JSON.parse(localStorage.getItem('activityLog')) || [];
        logs.unshift(logEntry);
        if (logs.length > 50) { // Keep only the last 50 activities
            logs.pop();
        }
        localStorage.setItem('activityLog', JSON.stringify(logs));

        renderLogEntry(logEntry);
    }

    // =================================================================
    // UI & HELPER FUNCTIONS
    // =================================================================
    function renderLogEntry(logEntry) {
        const li = document.createElement('li');
        const timestamp = new Date(logEntry.time);
        const formattedTime = timestamp.toLocaleString('tr-TR', {
            year: 'numeric', month: 'numeric', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });

        li.innerHTML = `
            <span class="activity-text">${logEntry.text}</span>
            <span class="activity-time">${formattedTime}</span>
        `;
        activityLog.prepend(li);
    }

    function loadActivityLog() {
        let logs = JSON.parse(localStorage.getItem('activityLog')) || [];
        activityLog.innerHTML = '';
        logs.forEach(renderLogEntry);
    }

    function requestNotificationPermission() {
        if (!('Notification' in window)) {
            alert('Bu tarayıcı bildirimleri desteklemiyor.');
            return;
        }
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                notificationsEnabled = true;
                localStorage.setItem('notificationsEnabled', 'true');
                showNotification("Bildirimler başarıyla etkinleştirildi!");
            } else {
                notificationsEnabled = false;
                localStorage.setItem('notificationsEnabled', 'false');
            }
            updateNotificationButton();
        });
    }

    function showNotification(body) {
        if (!('Notification' in window) || Notification.permission !== 'granted' || !notificationsEnabled) {
            return;
        }
        new Notification('TikTrack Notifier', {
            body: "Yeni bir etkinlik gerçekleştirdi."
            // icon: 'icon.png' // İkon dosyası eklenince bu satır aktif edilebilir.
        });
    }

    function updateNotificationButton() {
        if (notificationsEnabled) {
            notificationToggle.classList.add('enabled');
            notificationToggle.textContent = 'Açık';
        } else {
            notificationToggle.classList.remove('enabled');
            notificationToggle.textContent = 'Kapalı';
        }
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        currentTheme = theme;
        localStorage.setItem('theme', theme);
        if (theme === 'dark') {
            themeToggle.textContent = 'Koyu Mod';
        } else {
            themeToggle.textContent = 'Açık Mod';
        }
    }

    // --- Start the app ---
    initialize();
});