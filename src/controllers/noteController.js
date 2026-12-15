
const db = require('../database/db');

// =====================================
// GET ALL NOTES
// =====================================

exports.getNotes = (req, res) => {
    try {
        const notes = db.prepare(`
            SELECT
                notes.*,
                subjects.subject_name
            FROM notes
            LEFT JOIN subjects
            ON notes.subject_id = subjects.id
            WHERE notes.user_id = ?
            ORDER BY notes.updated_at DESC
        `).all(req.session.userId);

        res.json({ notes });

    } catch (error) {
        console.error('Get notes error:', error);
        res.status(500).json({ message: 'Failed to load notes.' });
    }
};

// =====================================
// ADD NOTE
// =====================================

exports.addNote = (req, res) => {
    try {
        const { subject_id, title, content } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: 'Note title is required.'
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
            INSERT INTO notes
            (user_id, subject_id, title, content)
            VALUES (?, ?, ?, ?)
        `).run(
            req.session.userId,
            subject_id || null,
            title.trim(),
            content || ''
        );

        res.status(201).json({
            message: 'Note added successfully!',
            noteId: result.lastInsertRowid
        });

    } catch (error) {
        console.error('Add note error:', error);
        res.status(500).json({ message: 'Failed to add note.' });
    }
};

// =====================================
// UPDATE NOTE
// =====================================

exports.updateNote = (req, res) => {
    try {
        const { subject_id, title, content } = req.body;
        const { id } = req.params;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: 'Note title is required.'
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
            UPDATE notes
            SET subject_id = ?,
                title = ?,
                content = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ? AND user_id = ?
        `).run(
            subject_id || null,
            title.trim(),
            content || '',
            id,
            req.session.userId
        );

        if (result.changes === 0) {
            return res.status(404).json({
                message: 'Note not found.'
            });
        }

        res.json({ message: 'Note updated successfully!' });

    } catch (error) {
        console.error('Update note error:', error);
        res.status(500).json({ message: 'Failed to update note.' });
    }
};

// =====================================
// DELETE NOTE
// =====================================

exports.deleteNote = (req, res) => {
    try {
        const result = db.prepare(`
            DELETE FROM notes
            WHERE id = ? AND user_id = ?
        `).run(req.params.id, req.session.userId);

        if (result.changes === 0) {
            return res.status(404).json({
                message: 'Note not found.'
            });
        }

        res.json({ message: 'Note deleted successfully!' });

    } catch (error) {
        console.error('Delete note error:', error);
        res.status(500).json({ message: 'Failed to delete note.' });
    }
};
