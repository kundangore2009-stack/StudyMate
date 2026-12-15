
document.addEventListener('DOMContentLoaded', () => {

    const subjectForm = document.getElementById('subjectForm');
    const subjectsList = document.getElementById('subjectsList');
    const subjectMessage = document.getElementById('subjectMessage');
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

            subjectsList.innerHTML = '';

            if (data.subjects.length === 0) {
                subjectsList.textContent = 'No subjects added yet.';
                return;
            }

            data.subjects.forEach(subject => {

                const card = document.createElement('div');
                card.className = 'stat-card';

                const title = document.createElement('h3');
                title.textContent = subject.subject_name;

                const description = document.createElement('p');
                description.textContent =
                    subject.description || 'No description';

                const color = /^#[0-9A-Fa-f]{6}$/.test(subject.subject_color)
                    ? subject.subject_color
                    : '#4F46E5';

                card.style.borderLeft = `6px solid ${color}`;

                // EDIT BUTTON
                const editButton = document.createElement('button');
                editButton.textContent = 'Edit';
                editButton.style.marginRight = '10px';

                editButton.addEventListener('click', () => {
                    editSubject(subject);
                });

                // DELETE BUTTON
                const deleteButton = document.createElement('button');
                deleteButton.textContent = 'Delete';
                deleteButton.style.background = '#dc2626';
                deleteButton.style.color = 'white';
                deleteButton.style.padding = '10px';
                deleteButton.style.border = 'none';
                deleteButton.style.borderRadius = '6px';
                deleteButton.style.cursor = 'pointer';

                deleteButton.addEventListener('click', () => {
                    deleteSubject(subject.id);
                });

                card.appendChild(title);
                card.appendChild(description);
                card.appendChild(editButton);
                card.appendChild(deleteButton);

                subjectsList.appendChild(card);
            });

        } catch (error) {
            console.error(error);
            subjectsList.textContent = 'Unable to load subjects.';
        }
    }

    // ADD SUBJECT
    if (subjectForm) {
        subjectForm.addEventListener('submit', async (event) => {

            event.preventDefault();

            const subject_name =
                document.getElementById('subject_name').value.trim();

            const subject_color =
                document.getElementById('subject_color').value;

            const description =
                document.getElementById('description').value.trim();

            try {
                const response = await fetch('/api/subjects', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        subject_name,
                        subject_color,
                        description
                    })
                });

                const data = await response.json();

                subjectMessage.textContent = data.message;
                subjectMessage.style.color = response.ok ? 'green' : 'red';

                if (response.ok) {
                    subjectForm.reset();
                    document.getElementById('subject_color').value = '#4F46E5';
                    await loadSubjects();
                }

            } catch (error) {
                console.error(error);
                subjectMessage.textContent = 'Unable to connect to server!';
            }
        });
    }

    // EDIT SUBJECT
    async function editSubject(subject) {

        const subject_name = prompt(
            'Enter new subject name:',
            subject.subject_name
        );

        if (subject_name === null || !subject_name.trim()) return;

        const description = prompt(
            'Enter new description:',
            subject.description || ''
        );

        if (description === null) return;

        const subject_color = prompt(
            'Enter new color in HEX format (example: #FF0000):',
            subject.subject_color
        );

        if (subject_color === null) return;

        if (!/^#[0-9A-Fa-f]{6}$/.test(subject_color)) {
            alert('Please enter a valid HEX color!');
            return;
        }

        try {
            const response = await fetch(`/api/subjects/${subject.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    subject_name: subject_name.trim(),
                    subject_color,
                    description: description.trim()
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || 'Unable to update subject!');
                return;
            }

            alert(data.message);
            await loadSubjects();

        } catch (error) {
            console.error(error);
            alert('Unable to connect to server!');
        }
    }

    // DELETE SUBJECT
    async function deleteSubject(id) {

        if (!confirm('Are you sure you want to delete this subject?')) {
            return;
        }

        try {
            const response = await fetch(`/api/subjects/${id}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert(data.message);
            await loadSubjects();

        } catch (error) {
            console.error(error);
            alert('Unable to delete subject!');
        }
    }

    // LOGOUT
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {

            const response = await fetch('/api/auth/logout', {
                method: 'POST'
            });

            if (response.ok) {
                window.location.href = 'login.html';
            } else {
                alert('Unable to logout!');
            }
        });
    }

    // LOAD SUBJECTS WHEN PAGE OPENS
    loadSubjects();

});
