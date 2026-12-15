
document.addEventListener('DOMContentLoaded', async () => {

    const message = document.getElementById('analyticsMessage');
    const logoutBtn = document.getElementById('logoutBtn');

    let taskChart = null;
    let weeklyChart = null;
    let subjectChart = null;

    // LOAD ANALYTICS
    async function loadAnalytics() {

        try {
            const response = await fetch('/api/analytics');

            if (response.status === 401) {
                window.location.href = 'login.html';
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            displayStatistics(data);
            displayTaskChart(data);
            displayWeeklyChart(data);
            displaySubjectChart(data);

        } catch (error) {
            console.error(error);
            message.textContent = 'Unable to load analytics.';
        }
    }

    // DISPLAY STATISTICS
    function displayStatistics(data) {

        document.getElementById('totalSubjects').textContent =
            data.subjects;

        document.getElementById('totalTasks').textContent =
            data.tasks.total;

        document.getElementById('completedTasks').textContent =
            data.tasks.completed;

        document.getElementById('pendingTasks').textContent =
            data.tasks.pending;

        document.getElementById('totalHours').textContent =
            data.study.totalHours;

        document.getElementById('completedGoals').textContent =
            data.goals.completed + ' / ' + data.goals.total;
    }

    // TASK COMPLETION CHART
    function displayTaskChart(data) {

        if (taskChart) taskChart.destroy();

        taskChart = new Chart(
            document.getElementById('taskChart'),
            {
                type: 'doughnut',

                data: {
                    labels: ['Completed', 'Pending'],

                    datasets: [{
                        data: [
                            data.tasks.completed,
                            data.tasks.pending
                        ]
                    }]
                },

                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            }
        );
    }

    // WEEKLY STUDY CHART
    function displayWeeklyChart(data) {

        const dates = [];
        const minutes = [];

        // Create seven date labels
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);

            const dateString =
                date.getFullYear() + '-' +
                String(date.getMonth() + 1).padStart(2, '0') + '-' +
                String(date.getDate()).padStart(2, '0');

            dates.push(dateString);
        }

        dates.forEach(date => {
            const session = data.weeklyActivity.find(
                item => item.session_date === date
            );

            minutes.push(session ? session.total_minutes : 0);
        });

        if (weeklyChart) weeklyChart.destroy();

        weeklyChart = new Chart(
            document.getElementById('weeklyChart'),
            {
                type: 'bar',

                data: {
                    labels: dates,

                    datasets: [{
                        label: 'Study Minutes',
                        data: minutes
                    }]
                },

                options: {
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            }
        );
    }

    // SUBJECT STUDY CHART
    function displaySubjectChart(data) {

        if (subjectChart) subjectChart.destroy();

        subjectChart = new Chart(
            document.getElementById('subjectChart'),
            {
                type: 'bar',

                data: {
                    labels: data.subjectStudy.map(
                        item => item.subject_name || 'No Subject'
                    ),

                    datasets: [{
                        label: 'Study Minutes',
                        data: data.subjectStudy.map(
                            item => item.total_minutes
                        )
                    }]
                },

                options: {
                    responsive: true,
                    indexAxis: 'y',
                    scales: {
                        x: {
                            beginAtZero: true
                        }
                    }
                }
            }
        );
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

    loadAnalytics();

});
