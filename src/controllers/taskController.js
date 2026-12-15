
const db = require('../database/db');

// ==========================================
// GET ALL TASKS
// ==========================================

const getTasks = (req, res) => {
    try {
        const tasks = db.prepare(`
            SELECT *
            FROM tasks
            WHERE user_id = ?
            ORDER BY due_date ASC
        `).all(req.session.userId);

        res.json({ tasks });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to fetch tasks.' });
    }
};

// ==========================================
// ADD NEW TASK
// ==========================================

const addTask = (req, res) => {
    try {
        const {
            subject_id,
            title,
            description,
            due_date,
            priority
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: 'Task title is required.'
            });
        }

        const result = db.prepare(`
            INSERT INTO tasks
            (user_id, subject_id, title, description, due_date, priority, status)
            VALUES (?, ?, ?, ?, ?, ?, 'Pending')
        `).run(
            req.session.userId,
            subject_id || null,
            title.trim(),
            description || '',
            due_date || null,
            priority || 'Medium'
        );

        res.status(201).json({
            message: 'Task added successfully!',
            taskId: result.lastInsertRowid
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to add task.' });
    }
};

// ==========================================
// UPDATE TASK
// ==========================================

const updateTask = (req, res) => {
    try {
        const { id } = req.params;

        const {
            subject_id,
            title,
            description,
            due_date,
            priority,
            status
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: 'Task title is required.'
            });
        }

        const result = db.prepare(`
            UPDATE tasks
            SET subject_id = ?,
                title = ?,
                description = ?,
                due_date = ?,
                priority = ?,
                status = ?
            WHERE id = ? AND user_id = ?
        `).run(
            subject_id || null,
            title.trim(),
            description || '',
            due_date || null,
            priority || 'Medium',
            status || 'Pending',
            id,
            req.session.userId
        );

        if (result.changes === 0) {
            return res.status(404).json({
                message: 'Task not found.'
            });
        }

        res.json({ message: 'Task updated successfully!' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to update task.' });
    }
};

// ==========================================
// DELETE TASK
// ==========================================

const deleteTask = (req, res) => {
    try {
        const result = db.prepare(`
            DELETE FROM tasks
            WHERE id = ? AND user_id = ?
        `).run(req.params.id, req.session.userId);

        if (result.changes === 0) {
            return res.status(404).json({
                message: 'Task not found.'
            });
        }

        res.json({ message: 'Task deleted successfully!' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to delete task.' });
    }
};

module.exports = {
    getTasks,
    addTask,
    updateTask,
    deleteTask
};
