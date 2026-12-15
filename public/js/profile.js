
document.addEventListener('DOMContentLoaded', () => {

    const profileForm = document.getElementById('profileForm');
    const fullName = document.getElementById('full_name');
    const email = document.getElementById('email');
    const message = document.getElementById('profileMessage');
    const createdAt = document.getElementById('createdAt');
    const logoutBtn = document.getElementById('logoutBtn');

    // LOAD PROFILE
    async function loadProfile() {
        try {
            const response = await fetch('/api/profile');

            if (response.status === 401) {
                window.location.href = 'login.html';
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            fullName.value = data.user.full_name;
            email.value = data.user.email;

            createdAt.textContent = new Date(
                data.user.created_at
            ).toLocaleDateString();

        } catch (error) {
            console.error(error);
            message.textContent = 'Unable to load profile.';
        }
    }

    // UPDATE PROFILE
    profileForm.addEventListener('submit', async event => {
        event.preventDefault();

        try {
            const response = await fetch('/api/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    full_name: fullName.value,
                    email: email.value
                })
            });

            const data = await response.json();

            message.textContent = data.message;
            message.style.color = response.ok ? 'green' : 'red';

        } catch (error) {
            console.error(error);
            message.textContent = 'Unable to update profile.';
        }
    });

    // LOGOUT
    logoutBtn.addEventListener('click', async event => {
        event.preventDefault();

        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST'
            });

            if (response.ok) {
                window.location.href = 'login.html';
            }
        } catch (error) {
            console.error(error);
        }
    });

    loadProfile();

});
