const express = require('express');
const router = express.Router();
const db = require('../database');
const { isAuthenticated, hasRole } = require('../middleware/authMiddleware');

// Get all attendance for a student (Student view their own, Teacher/Admin view any)
router.get('/student/:id', isAuthenticated, (req, res) => {
    const studentId = req.params.id;

    // Access control
    if (req.session.user.role === 'student' && req.session.user.id != studentId) {
        return res.status(403).json({ error: 'Access denied' });
    }

    const sql = `
        SELECT 
            s.name as subject_name,
            s.code as subject_code,
            COUNT(CASE WHEN a.status IS NOT NULL THEN 1 END) as total_classes,
            COUNT(CASE WHEN a.status = 'present' THEN 1 END) as attended_classes
        FROM subjects s
        LEFT JOIN attendance a ON s.id = a.subject_id AND a.student_id = ?
        GROUP BY s.id
    `;

    db.all(sql, [studentId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        const attendanceSummary = rows.map(row => {
            const percentage = row.total_classes > 0 ? (row.attended_classes / row.total_classes) * 100 : 0;
            // 75% rule calculation
            // Needed to reach 75%: (attended + x) / (total + x) = 0.75
            // attended + x = 0.75 * total + 0.75 * x
            // 0.25 * x = 0.75 * total - attended
            // x = (0.75 * total - attended) / 0.25
            // If result is negative, they are already above 75% (or 0 if attended > 75% total)

            let classesNeeded = 0;
            if (percentage < 75) {
                classesNeeded = Math.ceil((0.75 * row.total_classes - row.attended_classes) / 0.25);
                if (classesNeeded < 0) classesNeeded = 0; // Should not happen if pct < 75
            }

            return {
                ...row,
                percentage: percentage.toFixed(2),
                classesNeeded
            };
        });

        res.json(attendanceSummary);
    });
});

// Mark Attendance (Teacher/Admin only)
// Expects: { subject_id, date, attendance_data: [{ student_id: 1, status: 'present' }, ...] }
router.post('/', isAuthenticated, hasRole(['teacher', 'admin']), (req, res) => {
    const { subject_id, date, attendance_data } = req.body;

    if (!subject_id || !date || !attendance_data || !Array.isArray(attendance_data)) {
        return res.status(400).json({ error: 'Invalid data format' });
    }

    const dbStmt = db.prepare(`
        INSERT INTO attendance (student_id, subject_id, date, status)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(student_id, subject_id, date) 
        DO UPDATE SET status=excluded.status
    `);

    // Using transaction for bulk insert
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
