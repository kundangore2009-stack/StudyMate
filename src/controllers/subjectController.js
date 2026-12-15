
const db = require('../database/db');

// ==========================================
// GET ALL SUBJECTS
// ==========================================

const getSubjects = (req, res) => {
    try {
        const subjects = db.prepare(`
            SELECT *
            FROM subjects
            WHERE user_id = ?
            ORDER BY created_at DESC
        `).all(req.session.userId);

        res.status(200).json({
            message: 'Subjects retrieved successfully!',
            subjects
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Unable to retrieve subjects!'
        });
    }
};


// ==========================================
// ADD NEW SUBJECT
// ==========================================

const addSubject = (req, res) => {
    try {
        const { subject_name, subject_color, description } = req.body;

        if (typeof subject_name !== 'string' || !subject_name.trim()) {
            return res.status(400).json({
                message: 'Subject name is required!'
            });
        }

        const result = db.prepare(`
            INSERT INTO subjects
            (user_id, subject_name, subject_color, description)
            VALUES (?, ?, ?, ?)
        `).run(
            req.session.userId,
            subject_name.trim(),
            subject_color || '#4F46E5',
            description || null
        );

        res.status(201).json({
            message: 'Subject added successfully!',
            subjectId: result.lastInsertRowid
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Unable to add subject!'
        });
    }
};


// ==========================================
// UPDATE SUBJECT
// ==========================================

const updateSubject = (req, res) => {
    try {
        const { subject_name, subject_color, description } = req.body;
        const { id } = req.params;

        if (typeof subject_name !== 'string' || !subject_name.trim()) {
            return res.status(400).json({
                message: 'Subject name is required!'
            });
        }

        const result = db.prepare(`
            UPDATE subjects
            SET subject_name = ?,
                subject_color = ?,
                description = ?
            WHERE id = ? AND user_id = ?
        `).run(
            subject_name.trim(),
            subject_color || '#4F46E5',
            description || null,
            id,
            req.session.userId
        );

        if (result.changes === 0) {
            return res.status(404).json({
                message: 'Subject not found!'
            });
        }

        res.status(200).json({
            message: 'Subject updated successfully!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Unable to update subject!'
        });
    }
};


// ==========================================
// DELETE SUBJECT
// ==========================================

const deleteSubject = (req, res) => {
    try {
        const result = db.prepare(`
            DELETE FROM subjects
            WHERE id = ? AND user_id = ?
        `).run(req.params.id, req.session.userId);

        if (result.changes === 0) {
            return res.status(404).json({
                message: 'Subject not found!'
            });
        }

        res.status(200).json({
            message: 'Subject deleted successfully!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Unable to delete subject!'
        });
    }
};


// ==========================================
// EXPORT FUNCTIONS
// ==========================================

module.exports = {
    getSubjects,
    addSubject,
    updateSubject,
    deleteSubject
};
