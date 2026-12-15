
const db = require('../database/db');
const bcrypt = require('bcrypt');

// ==========================================
// REGISTER A NEW USER
// ==========================================

const registerUser = async (req, res) => {
    try {
        const { full_name, email, password } = req.body;

        if (!full_name || !email || !password) {
            return res.status(400).json({
                message: 'All fields are required!'
            });
        }

        if (typeof full_name !== 'string' || !full_name.trim()) {
            return res.status(400).json({
                message: 'Please enter a valid full name!'
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (typeof email !== 'string' ||
            !emailRegex.test(email.trim())) {
            return res.status(400).json({
                message: 'Please enter a valid email address!'
            });
        }

        if (typeof password !== 'string' || password.length < 8) {
            return res.status(400).json({
                message: 'Password must contain at least 8 characters!'
            });
        }

        const existingUser = db.prepare(
            'SELECT id FROM users WHERE email = ?'
        ).get(email.toLowerCase().trim());

        if (existingUser) {
            return res.status(409).json({
                message: 'Email is already registered!'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const result = db.prepare(`
            INSERT INTO users (full_name, email, password)
            VALUES (?, ?, ?)
        `).run(
            full_name.trim(),
            email.toLowerCase().trim(),
            hashedPassword
        );

        return res.status(201).json({
            message: 'Registration successful!',
            user: {
                id: result.lastInsertRowid,
                full_name: full_name.trim(),
                email: email.toLowerCase().trim()
            }
        });

    } catch (error) {
        console.error('Registration error:', error);

        return res.status(500).json({
            message: 'Something went wrong during registration.'
        });
    }
};


// ==========================================
// LOGIN AN EXISTING USER
// ==========================================

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required!'
            });
        }

        if (typeof email !== 'string' ||
            typeof password !== 'string') {
            return res.status(400).json({
                message: 'Invalid input!'
            });
        }

        const user = db.prepare(
            'SELECT * FROM users WHERE email = ?'
        ).get(email.toLowerCase().trim());

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password!'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Invalid email or password!'
            });
        }

        // Regenerate session to prevent session fixation
        req.session.regenerate((error) => {
            if (error) {
                console.error('Session error:', error);

                return res.status(500).json({
                    message: 'Unable to create login session!'
                });
            }

            req.session.userId = user.id;
            req.session.userName = user.full_name;

            req.session.save((saveError) => {
                if (saveError) {
                    console.error('Session save error:', saveError);

                    return res.status(500).json({
                        message: 'Unable to create login session!'
                    });
                }

                return res.status(200).json({
                    message: 'Login successful!',
                    user: {
                        id: user.id,
                        full_name: user.full_name,
                        email: user.email
                    }
                });
            });
        });

    } catch (error) {
        console.error('Login error:', error);

        return res.status(500).json({
            message: 'Something went wrong during login.'
        });
    }
};


// ==========================================
// LOGOUT USER
// ==========================================

const logoutUser = (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error('Logout error:', error);

            return res.status(500).json({
                message: 'Unable to logout!'
            });
        }

        res.clearCookie('connect.sid');

        return res.status(200).json({
            message: 'Logout successful!'
        });
    });
};


// ==========================================
// GET LOGGED-IN USER PROFILE
// ==========================================

const getProfile = (req, res) => {
    try {
        const user = db.prepare(`
            SELECT id, full_name, email, created_at
            FROM users
            WHERE id = ?
        `).get(req.session.userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found!'
            });
        }

        return res.status(200).json({
            message: 'Profile retrieved successfully!',
            user
        });

    } catch (error) {
        console.error('Profile error:', error);

        return res.status(500).json({
            message: 'Unable to retrieve profile!'
        });
    }
};


// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    getProfile
};
