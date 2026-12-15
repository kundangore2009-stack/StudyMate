
const db = require('../database/db');

// =====================================
// GET ALL STUDY SESSIONS
// =====================================

exports.getSessions = (req, res) => {
    try {
        const sessions = db.prepare(`
            SELECT
                study_sessions.*,
                subjects.subject_name
            FROM study_sessions
            LEFT JOIN subjects
            ON study_sessions.subject_id = subjects.id
            WHERE study_sessions.user_id = ?
            ORDER BY study_sessions.session_date DESC,
                     study_sessions.created_at DESC
        `).all(req.session.userId);

        res.json({ sessions });

    } catch (error) {
        console.error('Get sessions error:', error);
        res.status(500).json({
            message: 'Failed to load study sessions.'
        });
    }
};

// =====================================
// ADD STUDY SESSION
// =====================================

exports.addSession = (req, res) => {
    try {
        const {
            subject_id,
            duration_minutes,
            session_date,
            notes
        } = req.body;

        const duration = Number(duration_minutes);

        if (!Number.isInteger(duration) || duration <= 0) {
            return res.status(400).json({
                message: 'Enter a valid study duration.'
            });
        }

        if (subject_id) {
            const subject = db.prepare(`
                SELECT id FROM subjects
                WHERE id = ? AND user_id = ?
            `).get(subject_id, req.session.userId);

            if (!subject) {
                return res.status(400).json({
                    message: 'Invalid subject.'
                });
            }
        }

        const result = db.prepare(`
            INSERT INTO study_sessions
            (user_id, subject_id, duration_minutes, session_date, notes)
            VALUES (?, ?, ?, COALESCE(?, CURRENT_DATE), ?)
        `).run(
            req.session.userId,
            subject_id || null,
            duration,
            session_date || null,
            notes || ''
        );

        res.status(201).json({
            message: 'Study session saved successfully!',
            sessionId: result.lastInsertRowid
        });

    } catch (error) {
        console.error('Add session error:', error);
        res.status(500).json({
            message: 'Failed to save study session.'
        });
    }
};

// =====================================
// DELETE STUDY SESSION
// =====================================

exports.deleteSession = (req, res) => {
    try {
        const result = db.prepare(`
            DELETE FROM study_sessions
            WHERE id = ? AND user_id = ?
        `).run(
            req.params.id,
            req.session.userId
        );

        if (result.changes === 0) {
            return res.status(404).json({
                message: 'Study session not found.'
            });
        }

        res.json({
            message: 'Study session deleted successfully!'
        });

    } catch (error) {
        console.error('Delete session error:', error);
        res.status(500).json({
            message: 'Failed to delete study session.'
        });
    }
};
