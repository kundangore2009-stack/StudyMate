
const db = require('../database/db');

// GET SETTINGS
exports.getSettings = (req, res) => {
    try {
        const userId = req.session.userId;

        db.prepare(`
            INSERT OR IGNORE INTO user_settings (user_id)
            VALUES (?)
        `).run(userId);

        const settings = db.prepare(`
            SELECT * FROM user_settings
            WHERE user_id = ?
        `).get(userId);

        res.json({ settings });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to load settings.' });
    }
};

// UPDATE SETTINGS
exports.updateSettings = (req, res) => {
    try {
        const userId = req.session.userId;
        const { theme, notifications_enabled } = req.body;

        if (!['light', 'dark'].includes(theme)) {
            return res.status(400).json({
                message: 'Invalid theme.'
            });
        }

        if (![0, 1].includes(notifications_enabled)) {
            return res.status(400).json({
                message: 'Invalid notification setting.'
            });
        }

        db.prepare(`
            INSERT INTO user_settings
            (user_id, theme, notifications_enabled)
            VALUES (?, ?, ?)
            ON CONFLICT(user_id)
            DO UPDATE SET
                theme = excluded.theme,
                notifications_enabled = excluded.notifications_enabled
        `).run(userId, theme, notifications_enabled);

        res.json({ message: 'Settings saved successfully!' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to save settings.' });
    }
};
