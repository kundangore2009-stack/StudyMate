
document.addEventListener('DOMContentLoaded', () => {

    const goalForm = document.getElementById('goalForm');
    const goalsList = document.getElementById('goalsList');
    const goalMessage = document.getElementById('goalMessage');
    const logoutBtn = document.getElementById('logoutBtn');

    let goals = [];

    // LOAD GOALS
    async function loadGoals() {
        try {
            const response = await fetch('/api/goals');

            if (response.status === 401) {
                window.location.href = 'login.html';
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            goals = data.goals;
            displayGoals();

        } catch (error) {
            console.error(error);
            goalsList.textContent = 'Unable to load goals.';
        }
    }

    // DISPLAY GOALS
    function displayGoals() {

        goalsList.innerHTML = '';

        if (goals.length === 0) {
            goalsList.textContent = 'No goals created yet.';
            return;
        }

        goals.forEach(goal => {

            const card = document.createElement('div');
            card.className = 'stat-card';
            card.style.marginBottom = '15px';

            const title = document.createElement('h3');
            title.textContent = goal.title;

            const description = document.createElement('p');
            description.textContent = goal.description || 'No description';

            const date = document.createElement('p');
            date.textContent = 'Target: ' + (goal.target_date || 'Not set');

            const status = document.createElement('p');
            status.textContent = 'Status: ' +
                (goal.status === 'completed' ? 'Completed' : 'In Progress');

            const completeBtn = document.createElement('button');
            completeBtn.textContent =
                goal.status === 'completed' ? 'Reopen Goal' : 'Complete Goal';

            completeBtn.addEventListener('click', () => {
                updateGoal(goal, goal.status === 'completed'
                    ? 'in_progress' : 'completed');
            });

            const editBtn = document.createElement('button');
            editBtn.textContent = 'Edit';
            editBtn.style.marginLeft = '8px';

            editBtn.addEventListener('click', () => editGoal(goal));

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Delete';
            deleteBtn.style.marginLeft = '8px';
            deleteBtn.style.background = '#dc2626';
            deleteBtn.style.color = 'white';

            deleteBtn.addEventListener('click', () => deleteGoal(goal.id));

            card.append(
                title, description, date, status,
                completeBtn, editBtn, deleteBtn
            );

            goalsList.appendChild(card);
        });
    }

    // ADD GOAL
    goalForm.addEventListener('submit', async event => {
        event.preventDefault();

        const goalData = {
            title: document.getElementById('title').value.trim(),
            description: document.getElementById('description').value,
            target_date: document.getElementById('target_date').value || null
        };

        try {
            const response = await fetch('/api/goals', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(goalData)
            });

            const data = await response.json();

            goalMessage.textContent = data.message;
            goalMessage.style.color = response.ok ? 'green' : 'red';

            if (response.ok) {
                goalForm.reset();
                await loadGoals();
            }

        } catch (error) {
            console.error(error);
            goalMessage.textContent = 'Unable to connect to server.';
        }
    });

    // UPDATE GOAL
    async function updateGoal(goal, status) {
        try {
            const response = await fetch(`/api/goals/${goal.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: goal.title,
                    description: goal.description,
                    target_date: goal.target_date,
                    status
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            await loadGoals();

        } catch (error) {
            console.error(error);
            alert('Unable to update goal.');
        }
    }

    // EDIT GOAL
    async function editGoal(goal) {

        const title = prompt('Goal title:', goal.title);
        if (title === null) return;

        if (!title.trim()) {
            alert('Goal title is required.');
            return;
        }

        const description = prompt('Description:', goal.description || '');
        if (description === null) return;

        const targetDate = prompt(
            'Target date (YYYY-MM-DD):',
            goal.target_date || ''
        );
        if (targetDate === null) return;

        const response = await fetch(`/api/goals/${goal.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: title.trim(),
                description,
                target_date: targetDate || null,
                status: goal.status
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        await loadGoals();
    }

    // DELETE GOAL
    async function deleteGoal(id) {

        if (!confirm('Are you sure you want to delete this goal?')) return;

        try {
            const response = await fetch(`/api/goals/${id}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            await loadGoals();

        } catch (error) {
            console.error(error);
            alert('Unable to delete goal.');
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

    loadGoals();

});
