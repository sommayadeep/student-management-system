const express = require('express');
const router = express.Router();
const db = require('../database');
const { isAuthenticated, hasRole } = require('../middleware/authMiddleware');

// Get Attendance for a Student
router.get('/student/:id', isAuthenticated, (req, res) => {
    const studentId = req.params.id;

    // Access Control: Students can only view their own; Teachers/Admins can view anyone
    if (req.session.user.role === 'student' && req.session.user.id != studentId) {
        return res.status(403).json({ error: 'Access denied' });
    }

    const sql = `
        SELECT a.date, a.status, s.name as subject_name, s.code as subject_code
        FROM attendance a
        JOIN subjects s ON a.subject_id = s.id
        WHERE a.student_id = ?
        ORDER BY a.date DESC
    `;

    db.all(sql, [studentId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        // Calculate summary
        const total = rows.length;
        const present = rows.filter(r => r.status === 'present').length;
        const percentage = total > 0 ? ((present / total) * 100).toFixed(2) : 0;

        res.json({
            summary: { total, present, percentage },
            history: rows
        });
    });
});

// Mark Attendance (Teacher/Admin Only)
router.post('/', isAuthenticated, hasRole(['teacher', 'admin']), (req, res) => {
    const { date, subject_id, attendance_data } = req.body;
    // attendance_data = [{ student_id, status }]

    if (!date || !subject_id || !attendance_data || !Array.isArray(attendance_data)) {
        return res.status(400).json({ error: 'Invalid data format' });
    }

    const dbStmt = db.prepare(`
        INSERT INTO attendance (student_id, subject_id, date, status)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(student_id, subject_id, date) DO UPDATE SET status=excluded.status
    `);

    db.serialize(() => {
        db.run("BEGIN TRANSACTION");
        attendance_data.forEach(item => {
            dbStmt.run(item.student_id, subject_id, date, item.status);
        });
        db.run("COMMIT", (err) => {
            if (err) {
                console.error("Transaction failed", err);
                res.status(500).json({ error: 'Failed to record attendance' });
            } else {
                res.json({ message: 'Attendance recorded successfully' });
            }
        });
        dbStmt.finalize();
    });
});

module.exports = router;
