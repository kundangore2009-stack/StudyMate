
document.addEventListener('DOMContentLoaded', () => {

    const sessionForm = document.getElementById('sessionForm');
    const sessionsList = document.getElementById('sessionsList');
    const sessionMessage = document.getElementById('sessionMessage');
    const subjectSelect = document.getElementById('subject_id');
    const logoutBtn = document.getElementById('logoutBtn');

    // LOAD SUBJECTS
    async function loadSubjects() {
        try {
            const response = await fetch('/api/subjects');

            if (response.status === 401) {
                window.location.href = 'login.html';
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            subjectSelect.innerHTML =
                '<option value="">No Subject</option>';

            data.subjects.forEach(subject => {
                const option = document.createElement('option');
                option.value = subject.id;
                option.textContent = subject.subject_name;
                subjectSelect.appendChild(option);
            });

        } catch (error) {
            console.error(error);
        }
    }

    // LOAD SESSIONS
    async function loadSessions() {
        try {
            const response = await fetch('/api/study-sessions');

            if (response.status === 401) {
                window.location.href = 'login.html';
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            displaySessions(data.sessions);

        } catch (error) {
            console.error(error);
            sessionsList.textContent = 'Unable to load sessions.';
        }
    }

    // DISPLAY SESSIONS
    function displaySessions(sessions) {

        sessionsList.innerHTML = '';

        if (sessions.length === 0) {
            sessionsList.textContent = 'No study sessions recorded yet.';
            return;
        }

        sessions.forEach(session => {

            const card = document.createElement('div');
            card.className = 'stat-card';
            card.style.marginBottom = '15px';

            const subject = document.createElement('h3');
            subject.textContent =
                session.subject_name || 'General Study';

            const duration = document.createElement('p');
            duration.textContent =
                'Duration: ' + session.duration_minutes + ' minutes';

            const date = document.createElement('p');
            date.textContent = 'Date: ' + session.session_date;

            const notes = document.createElement('p');
            notes.textContent = session.notes || 'No notes added.';
            notes.style.whiteSpace = 'pre-wrap';

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Delete';
            deleteBtn.style.background = '#dc2626';
            deleteBtn.style.color = 'white';

            deleteBtn.addEventListener('click', () => {
                deleteSession(session.id);
            });

            card.append(subject, duration, date, notes, deleteBtn);
            sessionsList.appendChild(card);
        });
    }

    // ADD SESSION
    sessionForm.addEventListener('submit', async event => {
        event.preventDefault();

        const sessionData = {
            subject_id: subjectSelect.value || null,
            duration_minutes:
                Number(document.getElementById('duration_minutes').value),
            session_date:
                document.getElementById('session_date').value || null,
            notes: document.getElementById('notes').value
        };

        try {
            const response = await fetch('/api/study-sessions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(sessionData)
            });

            const data = await response.json();

            sessionMessage.textContent = data.message;
            sessionMessage.style.color = response.ok ? 'green' : 'red';

            if (response.ok) {
                sessionForm.reset();
                await loadSessions();
            }

        } catch (error) {
            console.error(error);
            sessionMessage.textContent = 'Unable to connect to server.';
        }
    });

    // DELETE SESSION
    async function deleteSession(id) {

        if (!confirm('Delete this study session?')) return;

        try {
            const response = await fetch(`/api/study-sessions/${id}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            await loadSessions();

        } catch (error) {
            console.error(error);
            alert('Unable to delete session.');
        }
    }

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

    loadSubjects();
    loadSessions();

});
