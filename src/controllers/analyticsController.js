
const db = require('../database/db');

exports.getAnalytics = (req, res) => {
    try {
        const userId = req.session.userId;

        // SUBJECT STATISTICS
        const subjectCount = db.prepare(`
            SELECT COUNT(*) AS total
            FROM subjects
            WHERE user_id = ?
        `).get(userId).total;

        // TASK STATISTICS
        const taskStats = db.prepare(`
            SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed,
                SUM(CASE WHEN status != 'completed' THEN 1 ELSE 0 END) AS pending
            FROM tasks
            WHERE user_id = ?
        `).get(userId);

        // GOAL STATISTICS
        const goalStats = db.prepare(`
            SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed
            FROM goals
            WHERE user_id = ?
        `).get(userId);

        // STUDY TIME
        const studyStats = db.prepare(`
            SELECT
                COALESCE(SUM(duration_minutes), 0) AS total_minutes
            FROM study_sessions
            WHERE user_id = ?
        `).get(userId);

        // WEEKLY STUDY ACTIVITY
        const weeklyActivity = db.prepare(`
            SELECT
                session_date,
                SUM(duration_minutes) AS total_minutes
            FROM study_sessions
            WHERE user_id = ?
            AND session_date >= date('now', '-6 days')
            GROUP BY session_date
            ORDER BY session_date ASC
        `).all(userId);

        // SUBJECT-WISE STUDY TIME
        const subjectStudy = db.prepare(`
            SELECT
                subjects.subject_name,
                SUM(study_sessions.duration_minutes) AS total_minutes
            FROM study_sessions
            LEFT JOIN subjects
            ON study_sessions.subject_id = subjects.id
            WHERE study_sessions.user_id = ?
            GROUP BY study_sessions.subject_id
            ORDER BY total_minutes DESC
        `).all(userId);

        res.json({
            subjects: subjectCount,
            tasks: {
                total: taskStats.total || 0,
                completed: taskStats.completed || 0,
                pending: taskStats.pending || 0
            },
            goals: {
                total: goalStats.total || 0,
                completed: goalStats.completed || 0
            },
            study: {
                totalMinutes: studyStats.total_minutes,
                totalHours: Number(
                    (studyStats.total_minutes / 60).toFixed(2)
                )
            },
            weeklyActivity,
            subjectStudy
        });

    } catch (error) {
        console.error('Analytics error:', error);

        res.status(500).json({
            message: 'Failed to load analytics.'
        });
    }
};
