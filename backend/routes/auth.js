const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../database');
const router = express.Router();

// Register
// Register
router.post('/register', async (req, res) => {
    console.log('Received registration request:', req.body);
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
        console.log('Missing fields');
        return res.status(400).json({ error: 'All fields are required' });
    }

    try {
        console.log('Hashing password...');
        const hashedPassword = await bcrypt.hash(password, 10);
        const sql = `INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)`;

        console.log('Inserting into DB...');
        db.run(sql, [name, email, hashedPassword, role], function (err) {
            if (err) {
                console.error('DB Error:', err.message);
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(400).json({ error: 'Email already exists' });
                }
                return res.status(500).json({ error: err.message });
            }
            console.log('User registered successfully, ID:', this.lastID);
            res.status(201).json({ message: 'User registered successfully' });
        });
    } catch (err) {
        console.error('Server execution error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Login
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    const sql = `SELECT * FROM users WHERE email = ?`;
    db.get(sql, [email], async (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        const match = await bcrypt.compare(password, user.password_hash);
        if (match) {
            req.session.user = { id: user.id, name: user.name, role: user.role };

            // Handle Remember Me
            if (req.body.remember) {
                req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
            } else {
                req.session.cookie.expires = false; // Session cookie (clears on close)
            }

            console.log('Session created for user:', user.email);
            req.session.save((err) => {
                if (err) {
                    console.error('Session save error:', err);
                    return res.status(500).json({ error: 'Session save failed' });
                }
                res.json({ message: 'Login successful', role: user.role });
            });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    });
});

// Logout
router.post('/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Logged out' });
});

// Get Current User
router.get('/me', (req, res) => {
    if (req.session.user) {
        res.json(req.session.user);
    } else {
        res.status(401).json({ error: 'Not authenticated' });
    }
});

module.exports = router;
