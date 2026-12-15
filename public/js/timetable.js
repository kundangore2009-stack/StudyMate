
document.addEventListener('DOMContentLoaded', () => {

    const timetableForm = document.getElementById('timetableForm');
    const timetableList = document.getElementById('timetableList');
    const timetableMessage = document.getElementById('timetableMessage');
    const subjectSelect = document.getElementById('subject_id');
    const logoutBtn = document.getElementById('logoutBtn');

    const days = [
        'Monday', 'Tuesday', 'Wednesday',
        'Thursday', 'Friday', 'Saturday', 'Sunday'
    ];

    let entries = [];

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

            subjectSelect.innerHTML = '<option value="">No Subject</option>';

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
    // LOAD TIMETABLE
    // =====================================

    async function loadTimetable() {
        try {
            const response = await fetch('/api/timetable');

            if (response.status === 401) {
                window.location.href = 'login.html';
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            entries = data.entries;
            displayTimetable();

        } catch (error) {
            console.error('Timetable loading error:', error);
            timetableList.textContent = 'Unable to load timetable.';
        }
    }

    // =====================================
    // DISPLAY TIMETABLE
    // =====================================

    function displayTimetable() {

        timetableList.innerHTML = '';

        days.forEach(day => {

            const dayEntries = entries.filter(
                entry => entry.day_of_week === day
            );

            const daySection = document.createElement('div');
            daySection.style.marginBottom = '25px';

            const heading = document.createElement('h3');
            heading.textContent = day;

            daySection.appendChild(heading);

            if (dayEntries.length === 0) {
                const empty = document.createElement('p');
                empty.textContent = 'No study sessions planned.';
                daySection.appendChild(empty);
            }

            dayEntries.forEach(entry => {

                const card = document.createElement('div');
                card.className = 'stat-card';
                card.style.marginTop = '12px';

                const topic = document.createElement('h3');
                topic.textContent = entry.topic || 'Study Session';

                const subject = document.createElement('p');
                subject.textContent =
                    'Subject: ' + (entry.subject_name || 'Not assigned');

                const time = document.createElement('p');
                time.textContent =
                    `Time: ${entry.start_time} - ${entry.end_time}`;

                const editButton = document.createElement('button');
                editButton.textContent = 'Edit';

                editButton.addEventListener('click', () => {
                    editEntry(entry);
                });

                const deleteButton = document.createElement('button');
                deleteButton.textContent = 'Delete';
                deleteButton.style.marginLeft = '10px';
                deleteButton.style.background = '#dc2626';
                deleteButton.style.color = 'white';

                deleteButton.addEventListener('click', () => {
                    deleteEntry(entry.id);
                });

                card.append(
                    topic,
                    subject,
                    time,
                    editButton,
                    deleteButton
                );

                daySection.appendChild(card);
            });

            timetableList.appendChild(daySection);
        });
    }

    // =====================================
    // ADD TIMETABLE ENTRY
    // =====================================

    timetableForm.addEventListener('submit', async event => {

        event.preventDefault();

        const entryData = {
            subject_id: subjectSelect.value || null,
            day_of_week: document.getElementById('day_of_week').value,
            start_time: document.getElementById('start_time').value,
            end_time: document.getElementById('end_time').value,
            topic: document.getElementById('topic').value.trim()
        };

        if (entryData.start_time >= entryData.end_time) {
            timetableMessage.textContent =
                'End time must be after start time!';
            timetableMessage.style.color = 'red';
            return;
        }

        try {
            const response = await fetch('/api/timetable', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(entryData)
            });

            const data = await response.json();

            timetableMessage.textContent = data.message;
            timetableMessage.style.color = response.ok ? 'green' : 'red';

            if (response.ok) {
                timetableForm.reset();
                await loadTimetable();
            }

        } catch (error) {
            console.error(error);
            timetableMessage.textContent = 'Unable to connect to server!';
            timetableMessage.style.color = 'red';
        }
    });

    // =====================================
    // EDIT TIMETABLE ENTRY
    // =====================================

    async function editEntry(entry) {

        const day = prompt('Enter day:', entry.day_of_week);
        if (day === null) return;

        if (!days.includes(day)) {
            alert('Invalid day!');
            return;
        }

        const start = prompt('Enter start time (HH:MM):', entry.start_time);
        if (start === null) return;

        const end = prompt('Enter end time (HH:MM):', entry.end_time);
        if (end === null) return;

        const topic = prompt('Enter topic:', entry.topic || '');
        if (topic === null) return;

        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(start) ||
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(end) ||
            start >= end) {
            alert('Please enter valid times. End time must be later.');
            return;
        }

        try {
            const response = await fetch(`/api/timetable/${entry.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    subject_id: entry.subject_id || null,
                    day_of_week: day,
                    start_time: start,
                    end_time: end,
                    topic
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert(data.message);
            await loadTimetable();

        } catch (error) {
            console.error(error);
            alert('Unable to update timetable!');
        }
    }

    // =====================================
    // DELETE TIMETABLE ENTRY
    // =====================================

    async function deleteEntry(id) {

        if (!confirm('Delete this study session?')) return;

        try {
            const response = await fetch(`/api/timetable/${id}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert(data.message);
            await loadTimetable();

        } catch (error) {
            console.error(error);
            alert('Unable to delete session!');
        }
    }

    // =====================================
    // LOGOUT
    // =====================================

    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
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
    loadTimetable();

});
