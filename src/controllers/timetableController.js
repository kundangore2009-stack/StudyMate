
const db = require('../database/db');

// ==========================================
// GET ALL TIMETABLE ENTRIES
// ==========================================

const getTimetable = (req, res) => {
    try {
        const entries = db.prepare(`
            SELECT timetable.*, subjects.subject_name
            FROM timetable
            LEFT JOIN subjects
            ON timetable.subject_id = subjects.id
            WHERE timetable.user_id = ?
            ORDER BY
                CASE timetable.day_of_week
                    WHEN 'Monday' THEN 1
                    WHEN 'Tuesday' THEN 2
                    WHEN 'Wednesday' THEN 3
                    WHEN 'Thursday' THEN 4
                    WHEN 'Friday' THEN 5
                    WHEN 'Saturday' THEN 6
                    WHEN 'Sunday' THEN 7
                    ELSE 8
                END,
                timetable.start_time ASC
        `).all(req.session.userId);

        res.json({ entries });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Unable to fetch timetable.'
        });
    }
};

// ==========================================
// ADD TIMETABLE ENTRY
// ==========================================

const addTimetable = (req, res) => {
    try {
        const {
            subject_id,
            day_of_week,
            start_time,
            end_time,
            topic
        } = req.body;

        if (!day_of_week || !start_time || !end_time) {
            return res.status(400).json({
                message: 'Day and times are required.'
            });
        }

        const validDays = [
            'Monday', 'Tuesday', 'Wednesday',
            'Thursday', 'Friday', 'Saturday', 'Sunday'
        ];

        if (!validDays.includes(day_of_week)) {
            return res.status(400).json({
                message: 'Invalid day selected.'
            });
        }

        if (start_time >= end_time) {
            return res.status(400).json({
                message: 'End time must be after start time.'
            });
        }

        if (subject_id) {
            const subject = db.prepare(`
                SELECT id FROM subjects
                WHERE id = ? AND user_id = ?
            `).get(subject_id, req.session.userId);

            if (!subject) {
                return res.status(400).json({
                    message: 'Invalid subject selected.'
                });
            }
        }

        const result = db.prepare(`
            INSERT INTO timetable (
                user_id,
                subject_id,
                day_of_week,
                start_time,
                end_time,
                topic
            )
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(
            req.session.userId,
            subject_id || null,
            day_of_week,
            start_time,
            end_time,
            topic || ''
        );

        res.status(201).json({
            message: 'Timetable entry added successfully!',
            entryId: result.lastInsertRowid
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Unable to add timetable entry.'
        });
    }
};

// ==========================================
// UPDATE TIMETABLE ENTRY
// ==========================================

const updateTimetable = (req, res) => {
    try {
        const {
            subject_id,
            day_of_week,
            start_time,
            end_time,
            topic
        } = req.body;

        if (!day_of_week || !start_time || !end_time) {
            return res.status(400).json({
                message: 'Day and times are required.'
            });
        }

        const validDays = [
            'Monday', 'Tuesday', 'Wednesday',
            'Thursday', 'Friday', 'Saturday', 'Sunday'
        ];

        if (!validDays.includes(day_of_week)) {
            return res.status(400).json({
                message: 'Invalid day selected.'
            });
        }

        if (start_time >= end_time) {
            return res.status(400).json({
                message: 'End time must be after start time.'
            });
        }

        if (subject_id) {
            const subject = db.prepare(`
                SELECT id FROM subjects
                WHERE id = ? AND user_id = ?
            `).get(subject_id, req.session.userId);

            if (!subject) {
                return res.status(400).json({
                    message: 'Invalid subject selected.'
                });
            }
        }

        const result = db.prepare(`
            UPDATE timetable
            SET subject_id = ?,
                day_of_week = ?,
                start_time = ?,
                end_time = ?,
                topic = ?
            WHERE id = ? AND user_id = ?
        `).run(
            subject_id || null,
            day_of_week,
            start_time,
            end_time,
            topic || '',
            req.params.id,
            req.session.userId
        );

        if (result.changes === 0) {
            return res.status(404).json({
                message: 'Timetable entry not found.'
            });
        }

        res.json({
            message: 'Timetable entry updated successfully!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Unable to update timetable entry.'
        });
    }
};

// ==========================================
// DELETE TIMETABLE ENTRY
// ==========================================

const deleteTimetable = (req, res) => {
    try {
        const result = db.prepare(`
            DELETE FROM timetable
            WHERE id = ? AND user_id = ?
        `).run(
            req.params.id,
            req.session.userId
        );

        if (result.changes === 0) {
            return res.status(404).json({
                message: 'Timetable entry not found.'
            });
        }

        res.json({
            message: 'Timetable entry deleted successfully!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Unable to delete timetable entry.'
        });
    }
};

module.exports = {
    getTimetable,
    addTimetable,
    updateTimetable,
    deleteTimetable
};
