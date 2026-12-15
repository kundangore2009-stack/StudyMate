
const express = require('express');
const dotenv = require('dotenv');
const helmet = require('helmet');
const path = require('path');
const session = require('express-session');

// ==========================================
// IMPORT ROUTES
// ==========================================

const authRoutes = require('./routes/authRoutes');
const subjectRoutes = require('./routes/subjectRoutes');
const taskRoutes = require('./routes/taskRoutes');
const timetableRoutes = require('./routes/timetableRoutes');
const noteRoutes = require('./routes/noteRoutes');
const goalRoutes = require('./routes/goalRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const studySessionRoutes = require('./routes/studySessionRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const profileRoutes = require('./routes/profileRoutes');
require('./database/init');
// Import SQLite session store
const SQLiteSessionStore = require('./services/sqliteSessionStore');

// ==========================================
// LOAD ENVIRONMENT VARIABLES
// ==========================================

dotenv.config();

// Create Express application
const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==========================================
// SESSION CONFIGURATION
// ==========================================

app.use(session({
    store: new SQLiteSessionStore(),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// ==========================================
// SERVE FRONTEND FILES
// ==========================================

app.use(express.static(path.join(__dirname, '../public')));

// ==========================================
// HOME API
// ==========================================

app.get('/api', (req, res) => {
    res.json({
        message: 'Welcome to StudyMate API!',
        status: 'Server is running successfully'
    });
});

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

app.use('/api/auth', authRoutes);

// ==========================================
// SUBJECT ROUTES
// ==========================================

app.use('/api/subjects', subjectRoutes);

// ==========================================
// TASK ROUTES
// ==========================================

app.use('/api/tasks', taskRoutes);

// ==========================================
// TIMETABLE ROUTES
// ==========================================

app.use('/api/timetable', timetableRoutes);

// ==========================================
// START SERVER
// ==========================================

app.use('/api/notes', noteRoutes);

app.use('/api/study-sessions', studySessionRoutes);

app.use('/api/analytics', analyticsRoutes);

app.use('/api/settings', settingsRoutes);

app.use('/api/profile', profileRoutes);
const PORT = process.env.PORT || 3000;
app.use('/api/goals', goalRoutes);
app.listen(PORT, () => {
    console.log(`StudyMate server running at http://localhost:${PORT}`);
});
