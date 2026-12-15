
document.addEventListener('DOMContentLoaded', async () => {

    // ======================================
    // GET LOGGED-IN USER PROFILE
    // ======================================

    try {

        const response = await fetch('/api/auth/profile');

        if (response.status === 401) {
            window.location.href = 'login.html';
            return;
        }

        if (!response.ok) {
            throw new Error('Unable to load profile');
        }

        const data = await response.json();

        // Display user's name
        const welcomeHeading = document.querySelector('.welcome-card h2');

        if (welcomeHeading) {
            welcomeHeading.textContent =
                `Hello, ${data.user.full_name}! 👋`;
        }

    } catch (error) {

        console.error('Dashboard error:', error);
        alert('Unable to load your dashboard.');

    }


    // ======================================
    // DISPLAY CURRENT DATE
    // ======================================

    const dateElement = document.getElementById('currentDate');

    if (dateElement) {

        const today = new Date();

        dateElement.textContent = today.toLocaleDateString(
            'en-IN',
            {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            }
        );

    }


    // ======================================
    // LOGOUT
    // ======================================

    const logoutBtn = document.getElementById('logoutBtn');

    if (logoutBtn) {

        logoutBtn.addEventListener('click', async () => {

            try {

                const response = await fetch('/api/auth/logout', {
                    method: 'POST'
                });

                if (response.ok) {
                    window.location.href = 'login.html';
                } else {
                    alert('Unable to logout. Please try again.');
                }

            } catch (error) {

                console.error('Logout error:', error);
                alert('Unable to connect to server.');

            }

        });

    }

});
