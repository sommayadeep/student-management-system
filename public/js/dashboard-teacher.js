document.addEventListener('DOMContentLoaded', async () => {
    // Check Auth
    const user = await checkAuth('teacher');
    if (!user) return;

    document.getElementById('userName').textContent = `Hello, ${user.name}`;
    document.getElementById('logoutBtn').addEventListener('click', logout);

    // Initial Data Load
    await loadSubjects();
    await loadStudents();

    // Default Date
    document.getElementById('attDate').valueAsDate = new Date();
});

let studentList = [];

function showSection(section) {
    document.getElementById('attendanceSection').style.display = section === 'attendance' ? 'block' : 'none';
    document.getElementById('marksSection').style.display = section === 'marks' ? 'block' : 'none';
}

async function loadSubjects() {
    try {
        const res = await fetch('/api/dashboard/subjects');
        const subjects = await res.json();

        const attSelect = document.getElementById('attSubject');
        const markSelect = document.getElementById('markSubject');

        subjects.forEach(s => {
            const opt = `<option value="${s.id}">${s.name} (${s.code})</option>`;
            attSelect.innerHTML += opt;
            markSelect.innerHTML += opt;
        });
    } catch (err) {
        console.error('Error loading subjects:', err);
    }
}

async function loadStudents() {
    try {
        const res = await fetch('/api/dashboard/users/student');
        studentList = await res.json();

        renderAttendanceList();
        renderMarksList();
    } catch (err) {
        console.error('Error loading students:', err);
    }
}

function renderAttendanceList() {
    const tbody = document.getElementById('attStudentList');
    tbody.innerHTML = '';
    studentList.forEach(s => {
        tbody.innerHTML += `
            <tr>
                <td>${s.name}</td>
                <td>
                    <input type="checkbox" name="attendance" value="${s.id}" checked style="width: 20px; height: 20px;">
                </td>
            </tr>
        `;
    });
}

function renderMarksList() {
    const tbody = document.getElementById('markStudentList');
    tbody.innerHTML = '';
    studentList.forEach(s => {
        tbody.innerHTML += `
            <tr>
                <td>${s.name}</td>
                <td>
                    <input type="number" class="form-control marks-input" data-student-id="${s.id}" placeholder="0" required max="100">
                </td>
            </tr>
        `;
    });
}

// Attendance Submission
document.getElementById('attendanceForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const subject_id = document.getElementById('attSubject').value;
    const date = document.getElementById('attDate').value;

    // Collect data
    const checkboxes = document.querySelectorAll('input[name="attendance"]');
    const attendance_data = Array.from(checkboxes).map(chk => ({
        student_id: chk.value,
        status: chk.checked ? 'present' : 'absent'
    }));

    try {
        const res = await fetch('/api/attendance', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ subject_id, date, attendance_data })
        });
        const data = await res.json();
        alert(data.message || data.error);
    } catch (err) {
        console.error(err);
        alert('Failed to submit attendance');
    }
});

// Marks Submission
document.getElementById('marksForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const subject_id = document.getElementById('markSubject').value;
    const exam_name = document.getElementById('markExam').value;
    const total_marks = document.getElementById('markTotal').value;

    const inputs = document.querySelectorAll('.marks-input');
    const marks_data = Array.from(inputs).map(inp => ({
        student_id: inp.dataset.studentId,
        marks_obtained: inp.value,
        total_marks: total_marks
    }));

    try {
        const res = await fetch('/api/marks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ subject_id, exam_name, marks_data })
        });
        const data = await res.json();
        alert(data.message || data.error);
    } catch (err) {
        console.error(err);
        alert('Failed to submit marks');
    }
});
