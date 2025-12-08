const express = require('express'); // Updated for Render deployment
const session = require('express-session');
const path = require('path');
const cors = require('cors'); // New
const db = require('./database'); // This initializes the DB
const authRoutes = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Session Setup - MUST be first for credentials to work
app.use(session({
    secret: 'secret_key_change_this_later',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true if using HTTPS
        httpOnly: true,
        sameSite: 'lax'
    }
}));

// CORS - After session
app.use(cors({
    origin: true, // Allow any origin (reflects the request origin)
    credentials: true // Allow cookies to be sent/received
}));

// Request Logging Middleware - After session so we can log sessionID
app.use((req, res, next) => {
    console.log(`[REQUEST] ${req.method} ${req.url}`);
    console.log(`[SESSION] ID: ${req.sessionID}, User: ${JSON.stringify(req.session ? req.session.user : 'No Session')}`);
    next();
});

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/marks', require('./routes/marks'));
app.use('/api/dashboard', require('./routes/dashboard'));




// Serve Index
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// 404 Handler
app.use((req, res) => {
    console.log(`[404] Route not found: ${req.method} ${req.url}`);
    res.status(404).json({ error: 'Route not found' });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
