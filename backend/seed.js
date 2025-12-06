const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcrypt');

const dbPath = path.resolve(__dirname, '../school.db');
const db = new sqlite3.Database(dbPath);

async function seed() {
    const password = await bcrypt.hash('password123', 10);

    // Users
    const users = [
        ['Admin User', 'admin@school.com', password, 'admin'],
        ['John Teacher', 'teacher1@school.com', password, 'teacher'],
        ['Sarah Teacher', 'teacher2@school.com', password, 'teacher'],
        ['Alice Student', 'student1@school.com', password, 'student'],
        ['Bob Student', 'student2@school.com', password, 'student'],
        ['Charlie Student', 'student3@school.com', password, 'student']
    ];

    db.serialize(() => {
        const userStmt = db.prepare("INSERT OR IGNORE INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)");
        users.forEach(u => userStmt.run(u));
        userStmt.finalize();
        console.log("Users seeded");

        // Subjects
        const subjects = [
            ['Mathematics', 'MATH101'],
            ['Physics', 'PHY101'],
            ['Chemistry', 'CHEM101']
        ];
        const subStmt = db.prepare("INSERT OR IGNORE INTO subjects (name, code) VALUES (?, ?)");
        subjects.forEach(s => subStmt.run(s));
        subStmt.finalize();
        console.log("Subjects seeded");

        // Attendance (Mocking some data)
        // Accessing IDs is tricky without SELECT, so we'll just run some hardcoded inserts assuming IDs 1-6
        // Admin=1, T1=2, T2=3, S1=4, S2=5, S3=6
        // Subjects: 1, 2, 3

        const attStmt = db.prepare("INSERT OR IGNORE INTO attendance (student_id, subject_id, date, status) VALUES (?, ?, ?, ?)");

        // Student 1 (Good attendance)
        attStmt.run(4, 1, '2023-10-01', 'present');
        attStmt.run(4, 1, '2023-10-02', 'present');
        attStmt.run(4, 1, '2023-10-03', 'present');

        // Student 2 (Bad attendance)
        attStmt.run(5, 1, '2023-10-01', 'absent');
        attStmt.run(5, 1, '2023-10-02', 'absent');
        attStmt.run(5, 1, '2023-10-03', 'present');

        attStmt.finalize();
        console.log("Attendance seeded");

        // Marks
        const markStmt = db.prepare("INSERT INTO marks (exam_name, student_id, subject_id, marks_obtained, total_marks) VALUES (?, ?, ?, ?, ?)");
        markStmt.run('Midterm', 4, 1, 85, 100); // 85%
        markStmt.run('Midterm', 5, 1, 45, 100); // 45% (Fail)
        markStmt.finalize();
        console.log("Marks seeded");

    });

    // Close after a short delay to ensure operations finish
    setTimeout(() => {
        db.close();
        console.log("Seeding complete. Default password is 'password123'");
    }, 1000);
}

seed();
