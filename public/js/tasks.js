
document.addEventListener('DOMContentLoaded', () => {

    const taskForm = document.getElementById('taskForm');
    const tasksList = document.getElementById('tasksList');
    const taskMessage = document.getElementById('taskMessage');
    const taskFilter = document.getElementById('taskFilter');
    const subjectSelect = document.getElementById('subject_id');
    const logoutBtn = document.getElementById('logoutBtn');

    let allTasks = [];

    // =====================================
    // LOAD SUBJECTS INTO DROPDOWN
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
    // LOAD TASKS
    // =====================================

    async function loadTasks() {
        try {
            const response = await fetch('/api/tasks');

            if (response.status === 401) {
                window.location.href = 'login.html';
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            allTasks = data.tasks;

            displayTasks();

        } catch (error) {
            console.error('Task loading error:', error);
            tasksList.textContent = 'Unable to load tasks.';
        }
    }

    // =====================================
    // DISPLAY TASKS
    // =====================================

    function displayTasks() {

        tasksList.innerHTML = '';

        const filter = taskFilter.value;

        let filteredTasks = allTasks;

        if (filter !== 'All') {
            filteredTasks = allTasks.filter(task =>
                task.status.toLowerCase() === filter.toLowerCase()
            );
        }

        if (filteredTasks.length === 0) {
            tasksList.textContent = 'No tasks found.';
            return;
        }

        filteredTasks.forEach(task => {

            const card = document.createElement('div');
            card.className = 'stat-card';
            card.style.marginTop = '15px';

            const title = document.createElement('h3');
            title.textContent = task.title;

            const description = document.createElement('p');
            description.textContent =
                task.description || 'No description';

            const dueDate = document.createElement('p');
            dueDate.textContent =
                'Due Date: ' + (task.due_date || 'Not specified');

            const priority = document.createElement('p');
            priority.textContent = 'Priority: ' + task.priority;

            const status = document.createElement('p');
            status.textContent = 'Status: ' + task.status;

            const completeButton = document.createElement('button');

            completeButton.textContent =
                task.status.toLowerCase() === 'completed'
                    ? 'Mark Pending'
                    : 'Mark Completed';

            completeButton.addEventListener('click', () => {
                toggleTaskStatus(task);
            });

            const editButton = document.createElement('button');
            editButton.textContent = 'Edit';
            editButton.style.marginLeft = '8px';

            editButton.addEventListener('click', () => {
                editTask(task);
            });

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Delete';
            deleteButton.style.marginLeft = '8px';
            deleteButton.style.background = '#dc2626';
            deleteButton.style.color = 'white';

            deleteButton.addEventListener('click', () => {
                deleteTask(task.id);
            });

            card.append(
                title,
                description,
                dueDate,
                priority,
                status,
                completeButton,
                editButton,
                deleteButton
            );

            tasksList.appendChild(card);
        });
    }

    // =====================================
    // ADD TASK
    // =====================================

    taskForm.addEventListener('submit', async (event) => {

        event.preventDefault();

        const taskData = {
            title: document.getElementById('title').value.trim(),
            subject_id: subjectSelect.value || null,
            description: document.getElementById('description').value.trim(),
            due_date: document.getElementById('due_date').value || null,
            priority: document.getElementById('priority').value
        };

        try {
            const response = await fetch('/api/tasks', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(taskData)
            });

            const data = await response.json();

            taskMessage.textContent = data.message;
            taskMessage.style.color = response.ok ? 'green' : 'red';

            if (response.ok) {
                taskForm.reset();

                document.getElementById('priority').value = 'Medium';

                await loadTasks();
            }

        } catch (error) {
            console.error(error);
            taskMessage.textContent = 'Unable to connect to server!';
            taskMessage.style.color = 'red';
        }
    });

    // =====================================
    // EDIT TASK
    // =====================================

    async function editTask(task) {

        const title = prompt('Enter task title:', task.title);

        if (title === null || !title.trim()) return;

        const description = prompt(
            'Enter description:',
            task.description || ''
        );

        if (description === null) return;

        const due_date = prompt(
            'Enter due date (YYYY-MM-DD):',
            task.due_date || ''
        );

        if (due_date === null) return;

        const priority = prompt(
            'Enter priority (Low, Medium, High):',
            task.priority
        );

        if (priority === null) return;

        if (!['Low', 'Medium', 'High'].includes(priority)) {
            alert('Invalid priority!');
            return;
        }

        try {
            const response = await fetch(`/api/tasks/${task.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    title: title.trim(),
                    description,
                    subject_id: task.subject_id || null,
                    due_date: due_date || null,
                    priority,
                    status: task.status
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert(data.message);
            await loadTasks();

        } catch (error) {
            console.error(error);
            alert('Unable to update task!');
        }
    }

    // =====================================
    // CHANGE TASK STATUS
    // =====================================

    async function toggleTaskStatus(task) {

        const newStatus =
            task.status.toLowerCase() === 'completed'
                ? 'Pending'
                : 'Completed';

        try {
            const response = await fetch(`/api/tasks/${task.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    title: task.title,
                    description: task.description,
                    subject_id: task.subject_id || null,
                    due_date: task.due_date,
                    priority: task.priority,
                    status: newStatus
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            await loadTasks();

        } catch (error) {
            console.error(error);
            alert('Unable to update task status!');
        }
    }

    // =====================================
    // DELETE TASK
    // =====================================

    async function deleteTask(id) {

        if (!confirm('Are you sure you want to delete this task?')) {
            return;
        }

        try {
            const response = await fetch(`/api/tasks/${id}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert(data.message);
            await loadTasks();

        } catch (error) {
            console.error(error);
            alert('Unable to delete task!');
        }
    }

    // =====================================
    // FILTER TASKS
    // =====================================

    taskFilter.addEventListener('change', displayTasks);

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
    loadTasks();

});