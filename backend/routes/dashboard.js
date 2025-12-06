const express = require('express');
const router = express.Router();
const db = require('../database');
const { isAuthenticated, hasRole } = require('../middleware/authMiddleware');

// Get all subjects
router.get('/subjects', isAuthenticated, (req, res) => {
    db.all('SELECT * FROM subjects', (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Get users by role (for Teachers/Admins to select students)
router.get('/users/:role', isAuthenticated, hasRole(['teacher', 'admin']), (req, res) => {
    const { role } = req.params;
    db.all('SELECT id, name, email FROM users WHERE role = ?', [role], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Admin Stats
router.get('/stats', isAuthenticated, hasRole(['admin']), (req, res) => {
    const sql = `
        SELECT
            (SELECT COUNT(*) FROM users WHERE role='student') as total_students,
            (SELECT COUNT(*) FROM users WHERE role='teacher') as total_teachers,
            (SELECT COUNT(*) FROM subjects) as total_subjects,
            (SELECT COUNT(*) FROM attendance WHERE status='absent') as total_absences
    `;
    db.get(sql, (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row);
    });
});

// Quick seeding endpoint for subjects (dev only)
router.post('/seed-subjects', isAuthenticated, hasRole(['admin']), (req, res) => {
    const subjects = [
        { name: 'Mathematics', code: 'MATH101' },
        { name: 'Physics', code: 'PHY101' },
        { name: 'Chemistry', code: 'CHEM101' },
        { name: 'English', code: 'ENG101' },
        { name: 'Computer Science', code: 'CS101' }
    ];

    const stmt = db.prepare('INSERT OR IGNORE INTO subjects (name, code) VALUES (?, ?)');
    subjects.forEach(sub => stmt.run(sub.name, sub.code));
    stmt.finalize();

    res.json({ message: 'Subjects seeded' });
});

// Admin Reports (Aggregated Data)
router.get('/reports', isAuthenticated, hasRole(['admin']), (req, res) => {
    const sql = `
        SELECT 
            u.id, u.name, u.email,
            (
                SELECT COUNT(*) FROM attendance a WHERE a.student_id = u.id
            ) as total_classes_global,
             (
                SELECT COUNT(*) FROM attendance a WHERE a.student_id = u.id AND a.status = 'present'
            ) as attended_classes_global,
            (
                SELECT COUNT(*) FROM marks m 
                WHERE m.student_id = u.id AND (m.marks_obtained / m.total_marks) < 0.60
            ) as failed_subjects
        FROM users u
        WHERE u.role = 'student'
    `;

    db.all(sql, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        const report = rows.map(row => {
            const pct = row.total_classes_global > 0
                ? (row.attended_classes_global / row.total_classes_global) * 100
                : 0;
            return {
                ...row,
                overall_attendance: pct.toFixed(2)
            };
        });
        res.json(report);
    });
});


module.exports = router;
