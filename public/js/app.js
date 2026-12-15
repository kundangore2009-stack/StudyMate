
// ==========================================
// REGISTRATION
// ==========================================

const registerForm = document.getElementById('registerForm');

if (registerForm) {

    registerForm.addEventListener('submit', async (event) => {

        event.preventDefault();

        const full_name = document.getElementById('full_name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const message = document.getElementById('message');

        try {

            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    full_name,
                    email,
                    password
                })
            });

            const data = await response.json();

            message.textContent = data.message;
            message.style.color = response.ok ? 'green' : 'red';

            if (response.ok) {
                registerForm.reset();
            }

        } catch (error) {

            console.error('Registration error:', error);

            message.textContent = 'Unable to connect to server!';
            message.style.color = 'red';

        }

    });

}


// ==========================================
// LOGIN
// ==========================================

const loginForm = document.getElementById('loginForm');

if (loginForm) {

    loginForm.addEventListener('submit', async (event) => {

        event.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const message = document.getElementById('message');

        try {

            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            message.textContent = data.message;
            message.style.color = response.ok ? 'green' : 'red';

            if (response.ok) {
                loginForm.reset();

                // Redirect to dashboard
                window.location.href = 'index.html';
            }

        } catch (error) {

            console.error('Login error:', error);

            message.textContent = 'Unable to connect to server!';
            message.style.color = 'red';

        }

    });

}
