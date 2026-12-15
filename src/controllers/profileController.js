
const db = require('../database/db');

// GET USER PROFILE
exports.getProfile = (req, res) => {
    try {
        const user = db.prepare(`
            SELECT id, full_name, email, created_at
            FROM users
            WHERE id = ?
        `).get(req.session.userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        res.json({ user });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to load profile.'
        });
    }
};

// UPDATE USER PROFILE
exports.updateProfile = (req, res) => {
    try {
        const userId = req.session.userId;
        const { full_name, email } = req.body;

        if (!full_name || !email) {
            return res.status(400).json({
                message: 'Name and email are required.'
            });
        }

        const cleanName = full_name.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (cleanName.length < 2) {
            return res.status(400).json({
                message: 'Name must contain at least 2 characters.'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                message: 'Enter a valid email address.'
            });
        }

        const existingUser = db.prepare(`
            SELECT id FROM users
            WHERE email = ? AND id != ?
        `).get(cleanEmail, userId);

        if (existingUser) {
            return res.status(409).json({
                message: 'This email is already registered.'
            });
        }

        db.prepare(`
            UPDATE users
            SET full_name = ?, email = ?
            WHERE id = ?
        `).run(cleanName, cleanEmail, userId);

        res.json({
            message: 'Profile updated successfully!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to update profile.'
        });
    }
};
