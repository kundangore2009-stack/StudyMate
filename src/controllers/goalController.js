
const db = require('../database/db');

// =====================================
// GET ALL GOALS
// =====================================

exports.getGoals = (req, res) => {
    try {
        const goals = db.prepare(`
            SELECT *
            FROM goals
            WHERE user_id = ?
            ORDER BY target_date ASC
        `).all(req.session.userId);

        res.json({ goals });

    } catch (error) {
        console.error('Get goals error:', error);
        res.status(500).json({
            message: 'Failed to load goals.'
        });
    }
};

// =====================================
// ADD GOAL
// =====================================

exports.addGoal = (req, res) => {
    try {
        const { title, description, target_date } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: 'Goal title is required.'
            });
        }

        const result = db.prepare(`
            INSERT INTO goals
            (user_id, title, description, target_date)
            VALUES (?, ?, ?, ?)
        `).run(
            req.session.userId,
            title.trim(),
            description || '',
            target_date || null
        );

        res.status(201).json({
            message: 'Goal created successfully!',
            goalId: result.lastInsertRowid
        });

    } catch (error) {
        console.error('Add goal error:', error);
        res.status(500).json({
            message: 'Failed to create goal.'
        });
    }
};

// =====================================
// UPDATE GOAL
// =====================================

exports.updateGoal = (req, res) => {
    try {
        const { title, description, target_date, status } = req.body;
        const { id } = req.params;

        const allowedStatuses = [
            'in_progress',
            'completed'
        ];

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: 'Goal title is required.'
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid goal status.'
            });
        }

        const result = db.prepare(`
            UPDATE goals
            SET title = ?,
                description = ?,
                target_date = ?,
                status = ?
            WHERE id = ? AND user_id = ?
        `).run(
            title.trim(),
            description || '',
            target_date || null,
            status,
            id,
            req.session.userId
        );

        if (result.changes === 0) {
            return res.status(404).json({
                message: 'Goal not found.'
            });
        }

        res.json({
            message: 'Goal updated successfully!'
        });

    } catch (error) {
        console.error('Update goal error:', error);
        res.status(500).json({
            message: 'Failed to update goal.'
        });
    }
};

// =====================================
// DELETE GOAL
// =====================================

exports.deleteGoal = (req, res) => {
    try {
        const result = db.prepare(`
            DELETE FROM goals
            WHERE id = ? AND user_id = ?
        `).run(
            req.params.id,
            req.session.userId
        );

        if (result.changes === 0) {
            return res.status(404).json({
                message: 'Goal not found.'
            });
        }

        res.json({
            message: 'Goal deleted successfully!'
        });

    } catch (error) {
        console.error('Delete goal error:', error);
        res.status(500).json({
            message: 'Failed to delete goal.'
        });
    }
};

