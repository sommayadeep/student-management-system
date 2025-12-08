// Auth Logic (Cleaned of localhost restrictions)

// Auth Logic
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const remember = document.getElementById('remember').checked;

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, remember })
            });
            const contentType = res.headers.get('content-type');
            let data;
            if (contentType && contentType.includes('application/json')) {
                data = await res.json();
            } else {
                const text = await res.text();
                throw new Error(`Server returned non-JSON response: ${res.status} ${res.statusText}`);
            }

            if (res.ok) {
                // Redirect based on role
                if (data.role === 'student') window.location.href = 'student-dashboard.html';
                else if (data.role === 'teacher') window.location.href = 'teacher-dashboard.html';
                else if (data.role === 'admin') window.location.href = 'admin-dashboard.html';
            } else {
                alert(data.error || 'Login failed');
            }
        } catch (err) {
            console.error(err);
            if (err.message.includes('Failed to fetch')) {
                alert('Connection Error: Is the server running? Run "npm start" in the terminal.');
            } else {
                alert(`Error: ${err.message}\nCheck console for more details.`);
            }
        }
    });
}

if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const role = document.getElementById('role').value;

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, role })
            });
            const contentType = res.headers.get('content-type');
            let data;
            if (contentType && contentType.includes('application/json')) {
                data = await res.json();
            } else {
                const text = await res.text();
                throw new Error(`Server returned non-JSON response: ${res.status} ${res.statusText}`);
            }

            if (res.ok) {
                alert('Registration successful! Please login.');
                window.location.href = 'login.html';
            } else {
                alert(data.error || 'Registration failed');
            }
        } catch (err) {
            console.error(err);
            if (err.message.includes('Failed to fetch')) {
                alert('Connection Error: Is the server running? Run "npm start" in the terminal.');
            } else {
                alert('Registration error: ' + err.message);
            }
        }
    });
}
