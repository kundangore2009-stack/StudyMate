
document.addEventListener('DOMContentLoaded', () => {

    const settingsForm = document.getElementById('settingsForm');
    const themeSelect = document.getElementById('theme');
    const notifications = document.getElementById('notifications');
    const message = document.getElementById('settingsMessage');
    const logoutBtn = document.getElementById('logoutBtn');

    // LOAD SETTINGS
    async function loadSettings() {
        try {
            const response = await fetch('/api/settings');

            if (response.status === 401) {
                window.location.href = 'login.html';
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            themeSelect.value = data.settings.theme;
            notifications.checked =
                data.settings.notifications_enabled === 1;

            applyTheme(data.settings.theme);

        } catch (error) {
            console.error(error);
            message.textContent = 'Unable to load settings.';
        }
    }

    // APPLY THEME
    function applyTheme(theme) {
        document.body.classList.toggle('dark-theme', theme === 'dark');
    }

    // SAVE SETTINGS
    settingsForm.addEventListener('submit', async event => {
        event.preventDefault();

        const settings = {
            theme: themeSelect.value,
            notifications_enabled: notifications.checked ? 1 : 0
        };

        try {
            const response = await fetch('/api/settings', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(settings)
            });

            const data = await response.json();

            message.textContent = data.message;
            message.style.color = response.ok ? 'green' : 'red';

            if (response.ok) {
                applyTheme(settings.theme);
                localStorage.setItem('studymate-theme', settings.theme);
            }

        } catch (error) {
            console.error(error);
            message.textContent = 'Unable to save settings.';
        }
    });

    // LOGOUT
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async event => {
            event.preventDefault();

            const response = await fetch('/api/auth/logout', {
                method: 'POST'
            });

            if (response.ok) {
                window.location.href = 'login.html';
            }
        });
    }

    loadSettings();

});
