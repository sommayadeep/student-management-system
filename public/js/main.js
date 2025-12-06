// Ensure we are running on localhost:3000
if (window.location.port !== '3000' && window.location.hostname !== 'localhost') {
    let cleanPath = window.location.pathname;
    if (cleanPath.startsWith('/public/')) {
        cleanPath = cleanPath.replace('/public/', '/');
    }
    window.location.href = 'http://localhost:3000' + cleanPath;
}

async function checkAuth(requiredRole) {
    try {
        const res = await fetch('/api/auth/me');
        if (!res.ok) {
            console.error('Auth check response not OK:', res.status);
            if (window.location.pathname.includes('dashboard')) {
                alert(`Not logged in (Server said: ${res.status}). Redirecting to login.`);
            }
            window.location.href = 'login.html';
            return null;
        }
        const user = await res.json();
        if (requiredRole && user.role !== requiredRole && user.role !== 'admin') {
            // Admin can view any dashboard, or maybe strictly separate?
            // Prompt says "redirect based on role", so stick to strict.
            if (user.role !== requiredRole) {
                window.location.href = 'index.html'; // Or their specific dashboard
                return null;
            }
        }
        return user;
    } catch (err) {
        console.error('Auth Check Failed:', err);
        // Only alert if we were supposed to be logged in (i.e. on a dashboard)
        if (window.location.pathname.includes('dashboard')) {
            alert('Session verification failed. You will be redirected to login.\nReason: ' + err.message);
        }
        window.location.href = 'login.html';
        return null;
    }
}

async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = 'login.html';
}
