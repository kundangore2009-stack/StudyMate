
const session = require('express-session');
const db = require('../database/db');

// Custom SQLite session store
class SQLiteSessionStore extends session.Store {
    constructor() {
        super();
    }

    // Get session
    get(sid, callback) {
        try {
            const row = db.prepare(
                'SELECT sess, expired FROM sessions WHERE sid = ?'
            ).get(sid);

            if (!row) {
                return callback(null, null);
            }

            if (new Date(row.expired).getTime() <= Date.now()) {
                db.prepare(
                    'DELETE FROM sessions WHERE sid = ?'
                ).run(sid);

                return callback(null, null);
            }

            callback(null, JSON.parse(row.sess));

        } catch (error) {
            callback(error);
        }
    }

    // Save session
    set(sid, sess, callback = () => {}) {
        try {
            const expires = sess.cookie?.expires
                ? new Date(sess.cookie.expires)
                : new Date(Date.now() + 86400000);

            db.prepare(`
                INSERT INTO sessions (sid, sess, expired)
                VALUES (?, ?, ?)
                ON CONFLICT(sid) DO UPDATE SET
                    sess = excluded.sess,
                    expired = excluded.expired
            `).run(
                sid,
                JSON.stringify(sess),
                expires.toISOString()
            );

            callback(null);

        } catch (error) {
            callback(error);
        }
    }

    // Delete session
    destroy(sid, callback = () => {}) {
        try {
            db.prepare(
                'DELETE FROM sessions WHERE sid = ?'
            ).run(sid);

            callback(null);

        } catch (error) {
            callback(error);
        }
    }

    // Update session expiry
    touch(sid, sess, callback = () => {}) {
        try {
            const expires = sess.cookie?.expires
                ? new Date(sess.cookie.expires)
                : new Date(Date.now() + 86400000);

            db.prepare(
                'UPDATE sessions SET expired = ? WHERE sid = ?'
            ).run(expires.toISOString(), sid);

            callback(null);

        } catch (error) {
            callback(error);
        }
    }
}

module.exports = SQLiteSessionStore;
