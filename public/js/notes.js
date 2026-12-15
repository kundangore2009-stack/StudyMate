
document.addEventListener('DOMContentLoaded', () => {

    const noteForm = document.getElementById('noteForm');
    const notesList = document.getElementById('notesList');
    const noteMessage = document.getElementById('noteMessage');
    const subjectSelect = document.getElementById('subject_id');
    const logoutBtn = document.getElementById('logoutBtn');

    let notes = [];

    // =====================================
    // LOAD SUBJECTS
    // =====================================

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
            console.error('Subject loading error:', error);
        }
    }

    // =====================================
    // LOAD NOTES
    // =====================================

    async function loadNotes() {
        try {
            const response = await fetch('/api/notes');

            if (response.status === 401) {
                window.location.href = 'login.html';
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            notes = data.notes;
            displayNotes();

        } catch (error) {
            console.error('Notes loading error:', error);
            notesList.textContent = 'Unable to load notes.';
        }
    }

    // =====================================
    // DISPLAY NOTES
    // =====================================

    function displayNotes() {

        notesList.innerHTML = '';

        if (notes.length === 0) {
            notesList.textContent = 'No notes available. Create your first note!';
            return;
        }

        notes.forEach(note => {

            const card = document.createElement('div');
            card.className = 'stat-card';
            card.style.marginBottom = '15px';

            const title = document.createElement('h3');
            title.textContent = note.title;

            const subject = document.createElement('p');
            subject.textContent =
                'Subject: ' + (note.subject_name || 'Not assigned');

            const content = document.createElement('p');
            content.textContent = note.content || 'No content added.';
            content.style.whiteSpace = 'pre-wrap';

            const editButton = document.createElement('button');
            editButton.textContent = 'Edit';

            editButton.addEventListener('click', () => {
                editNote(note);
            });

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Delete';
            deleteButton.style.marginLeft = '10px';
            deleteButton.style.background = '#dc2626';
            deleteButton.style.color = 'white';

            deleteButton.addEventListener('click', () => {
                deleteNote(note.id);
            });

            card.append(
                title,
                subject,
                content,
                editButton,
                deleteButton
            );

            notesList.appendChild(card);
        });
    }

    // =====================================
    // ADD NOTE
    // =====================================

    noteForm.addEventListener('submit', async event => {

        event.preventDefault();

        const noteData = {
            title: document.getElementById('title').value.trim(),
            subject_id: subjectSelect.value || null,
            content: document.getElementById('content').value
        };

        if (!noteData.title) {
            noteMessage.textContent = 'Please enter a note title.';
            return;
        }

        try {
            const response = await fetch('/api/notes', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(noteData)
            });

            const data = await response.json();

            noteMessage.textContent = data.message;
            noteMessage.style.color = response.ok ? 'green' : 'red';

            if (response.ok) {
                noteForm.reset();
                await loadNotes();
            }

        } catch (error) {
            console.error(error);
            noteMessage.textContent = 'Unable to connect to server!';
            noteMessage.style.color = 'red';
        }
    });

    // =====================================
    // EDIT NOTE
    // =====================================

    async function editNote(note) {

        const title = prompt('Enter note title:', note.title);
        if (title === null) return;

        if (!title.trim()) {
            alert('Note title is required.');
            return;
        }

        const content = prompt('Enter note content:', note.content || '');
        if (content === null) return;

        const subjectId = prompt(
            'Enter subject ID (leave blank for no subject):',
            note.subject_id || ''
        );

        if (subjectId === null) return;

        try {
            const response = await fetch(`/api/notes/${note.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    title: title.trim(),
                    content,
                    subject_id: subjectId.trim() || null
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert(data.message);
            await loadNotes();

        } catch (error) {
            console.error(error);
            alert('Unable to update note!');
        }
    }

    // =====================================
    // DELETE NOTE
    // =====================================

    async function deleteNote(id) {

        if (!confirm('Are you sure you want to delete this note?')) {
            return;
        }

        try {
            const response = await fetch(`/api/notes/${id}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert(data.message);
            await loadNotes();

        } catch (error) {
            console.error(error);
            alert('Unable to delete note!');
        }
    }

    // =====================================
    // LOGOUT
    // =====================================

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

    // =====================================
    // INITIALIZE
    // =====================================

    loadSubjects();
    loadNotes();

});
