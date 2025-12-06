document.addEventListener('DOMContentLoaded', async () => {
    // Check Auth
    const user = await checkAuth('admin');
    if (!user) return;

    document.getElementById('userName').textContent = `Admin Panel`;
    document.getElementById('logoutBtn').addEventListener('click', logout);

    loadStats();
    loadReports();

    document.getElementById('seedDataBtn').addEventListener('click', seedSubjects);

    // Filtering
    document.getElementById('searchInput').addEventListener('input', filterReports);
    document.getElementById('filterLowAtt').addEventListener('click', () => filterReports('attendance'));
    document.getElementById('filterFail').addEventListener('click', () => filterReports('failed'));
    document.getElementById('resetFilters').addEventListener('click', () => {
        document.getElementById('searchInput').value = '';
        renderReports(allReports);
    });
});

let allReports = [];

async function loadStats() {
    try {
        const res = await fetch('/api/dashboard/stats');
        const stats = await res.json();

        const grid = document.getElementById('statsGrid');
        grid.innerHTML = `
            <div class="stat-card"><h3>${stats.total_students}</h3><p>Students</p></div>
            <div class="stat-card"><h3>${stats.total_teachers}</h3><p>Teachers</p></div>
            <div class="stat-card"><h3>${stats.total_subjects}</h3><p>Subjects</p></div>
            <div class="stat-card"><h3>${stats.total_absences}</h3><p>Total Absences Recorded</p></div>
        `;
    } catch (err) {
        console.error('Error loading stats:', err);
    }
}

async function loadReports() {
    try {
        const res = await fetch('/api/dashboard/reports');
        allReports = await res.json();
        renderReports(allReports);
    } catch (err) {
        console.error('Error loading reports:', err);
    }
}

function renderReports(reports) {
    const tbody = document.getElementById('reportTableBody');
    tbody.innerHTML = ''; // Clear previous results

    if (reports.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No students found</td></tr>';
        return;
    }

    reports.forEach(r => {
        const row = document.createElement('tr');
        const isLowAtt = r.overall_attendance < 75;
        const isFailing = r.failed_subjects > 0;

        row.innerHTML = `
            <td>${r.name}</td>
            <td>${r.email}</td>
            <td class="${isLowAtt ? 'grade-F' : 'grade-A'}">${r.overall_attendance}%</td>
            <td class="${isFailing ? 'grade-F' : ''}">${r.failed_subjects}</td>
            <td>
                ${isLowAtt ? '<span class="alert-danger">Low Attendance</span>' : ''}
                ${isFailing ? '<span class="alert-danger">Failing</span>' : ''}
                ${!isLowAtt && !isFailing ? '<span class="grade-A">Good Standing</span>' : ''}
            </td>
        `;
        tbody.appendChild(row);
    });
}

function filterReports(criteria) {
    let filtered = allReports;

    if (criteria === 'attendance') {
        filtered = allReports.filter(r => r.overall_attendance < 75);
    } else if (criteria === 'failed') {
        filtered = allReports.filter(r => r.failed_subjects > 0);
    } else {
        // Search text
        const query = document.getElementById('searchInput').value.toLowerCase();
        filtered = allReports.filter(r => r.name.toLowerCase().includes(query) || r.email.toLowerCase().includes(query));
    }

    renderReports(filtered);
}

async function seedSubjects() {
    if (confirm('Add default subjects (Math, Physics, etc.)?')) {
        await fetch('/api/dashboard/seed-subjects', { method: 'POST' });
        loadStats(); // Update count
        alert('Subjects added!');
    }
}
