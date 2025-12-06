const express = require('express');
const router = express.Router();
const db = require('../database');
const { isAuthenticated, hasRole } = require('../middleware/authMiddleware');

const calculateGrade = (percentage) => {
    if (percentage >= 90) return 'A';
    if (percentage >= 80) return 'B';
    if (percentage >= 70) return 'C';
    if (percentage >= 60) return 'D';
    return 'F';
};

// Get all marks for a student
router.get('/student/:id', isAuthenticated, (req, res) => {
    const studentId = req.params.id;

    if (req.session.user.role === 'student' && req.session.user.id != studentId) {
        return res.status(403).json({ error: 'Access denied' });
    }

    const sql = `
        SELECT 
            m.id,
            m.exam_name,
            s.name as subject_name,
            m.marks_obtained,
            m.total_marks
        FROM marks m
        JOIN subjects s ON m.subject_id = s.id
        WHERE m.student_id = ?
    `;

    db.all(sql, [studentId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        const reportCard = rows.map(row => {
            const percentage = (row.marks_obtained / row.total_marks) * 100;
            return {
                ...row,
                percentage: percentage.toFixed(2),
                grade: calculateGrade(percentage)
            };
        });

        res.json(reportCard);
    });
});

// Add Marks (Teacher/Admin only)
router.post('/', isAuthenticated, hasRole(['teacher', 'admin']), (req, res) => {
    const { exam_name, subject_id, marks_data } = req.body;
    // marks_data = [{ student_id, marks_obtained, total_marks }]

    if (!exam_name || !subject_id || !marks_data || !Array.isArray(marks_data)) {
        return res.status(400).json({ error: 'Invalid data format' });
    }

    const dbStmt = db.prepare(`
        INSERT INTO marks (exam_name, student_id, subject_id, marks_obtained, total_marks)
        VALUES (?, ?, ?, ?, ?)
    `);

    db.serialize(() => {
        db.run("BEGIN TRANSACTION");
        marks_data.forEach(item => {
            dbStmt.run(exam_name, item.student_id, subject_id, item.marks_obtained, item.total_marks);
        });
        db.run("COMMIT", (err) => {
            if (err) {
                console.error("Transaction failed", err);
                res.status(500).json({ error: 'Failed to record marks' });
            } else {
                res.json({ message: 'Marks recorded successfully' });
            }
        });
        dbStmt.finalize();
    });
});

module.exports = router;
