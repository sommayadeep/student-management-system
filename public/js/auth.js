// CRITICAL: Force usage of http://localhost:3000
// This prevents "405 Method Not Allowed" errors from VS Code Live Server (port 5500)
const requiredOrigin = 'http://localhost:3000';
if (window.location.origin !== requiredOrigin) {
    // If we are on 127.0.0.1 or port 5500 or file://, redirect immediately
    let cleanPath = window.location.pathname;

    // Fix for VS Code Live Server serving from parent folder
    // e.g., /student%20management%20system/public/index.html -> /index.html
    const publicIndex = cleanPath.indexOf('/public/');
    console.log('[Auth] Original Path:', cleanPath);

    // FORCE REDIRECT TO HOME PAGE to avoid confusion where VS Code opens the current file (e.g. signup.html)
    // The user wants to see the "Front Page" first.
    cleanPath = '/index.html';

    console.log('[Auth] Redirecting to:', requiredOrigin + cleanPath);
    window.location.href = requiredOrigin + cleanPath + '?t=' + Date.now();
}

// Check if running via file:// protocol (Double check, though previous block handles it)
if (window.location.protocol === 'file:') {
    document.body.innerHTML = ''; // Clear everything
    const warningDiv = document.createElement('div');
    warningDiv.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.9); color: white; display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 9999; font-family: sans-serif;';

    // Calculate the corresponding localhost URL
    const parts = window.location.pathname.split('/');
    const cleanPath = parts[parts.length - 1]; // Get 'login.html' etc
    const localhostUrl = `http://localhost:3000/${cleanPath}`;

    warningDiv.innerHTML = `
        <h1 style="color: #ff4444; margin-bottom: 20px;">⚠️ STOP ⚠️</h1>
        <h2 style="margin-bottom: 20px;">You are running the file Incorrectly</h2>
        <p style="font-size: 1.2rem; margin-bottom: 30px; max-width: 600px; text-align: center;">
            The app cannot save your login session when opened as a file.
            <br>You MUST access it through the local server.
        </p>
        <a href="${localhostUrl}" style="background: #007bff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 1.2rem;">
            CLICK HERE TO OPEN CORRECTLY
        </a>
    `;
    document.body.append(warningDiv);
    throw new Error('Halting execution due to file protocol');
}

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
