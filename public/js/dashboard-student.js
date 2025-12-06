document.addEventListener('DOMContentLoaded', async () => {
    // Check Auth
    const user = await checkAuth('student');
    if (!user) return;

    document.getElementById('userName').textContent = `Welcome, ${user.name}`;

    // Load Attendance
    loadAttendance(user.id);

    // Load Marks
    loadMarks(user.id);

    // Logout Handler
    document.getElementById('logoutBtn').addEventListener('click', logout);
});

async function loadAttendance(studentId) {
    try {
        const res = await fetch(`/api/attendance/student/${studentId}`);
        const data = await res.json();

        const grid = document.getElementById('attendanceGrid');
        const alerts = document.getElementById('attendanceAlerts');
        grid.innerHTML = '';
        alerts.innerHTML = '';

        data.forEach(sub => {
            const isLow = sub.percentage < 75;

            // Alert
            if (isLow) {
                const alertDiv = document.createElement('div');
                alertDiv.className = 'alert alert-danger';
                alertDiv.textContent = `Warning: Your attendance in ${sub.subject_name} is ${sub.percentage}%. You need ${sub.classesNeeded} more classes to reach 75%.`;
                alerts.appendChild(alertDiv);
            }

            // Card
            const card = document.createElement('div');
            card.className = 'stat-card';
            card.innerHTML = `
                <h3>${sub.percentage}%</h3>
                <p>${sub.subject_name}</p>
                <p>${sub.attended_classes}/${sub.total_classes} Classes</p>
                <div style="font-size: 1.5rem; margin-top: 10px;">
                    ${isLow ? '❌' : '✅'}
                </div>
            `;
            grid.appendChild(card);
        });
    } catch (err) {
        console.error('Error loading attendance:', err);
    }
}

async function loadMarks(studentId) {
    try {
        const res = await fetch(`/api/marks/student/${studentId}`);
        const data = await res.json();

        const tbody = document.getElementById('marksTableBody');
        tbody.innerHTML = '';

        data.forEach(m => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${m.subject_name}</td>
                <td>${m.exam_name}</td>
                <td>${m.marks_obtained} / ${m.total_marks}</td>
                <td>${m.percentage}%</td>
                <td class="grade-${m.grade}">${m.grade}</td>
            `;
            tbody.appendChild(row);
        });
    } catch (err) {
        console.error('Error loading marks:', err);
    }
}
