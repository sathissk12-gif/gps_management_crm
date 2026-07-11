// Auth check — redirect to login if no valid token
(function() {
    const token = localStorage.getItem("traxen_token");
    if (!token) {
        window.location.href = "/modules/auth/login.html";
        return;
    }
    // Verify token with server (async, non-blocking)
    fetch("/api/verify-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token })
    })
    .then(res => res.json())
    .then(data => {
        if (!data.valid) {
            localStorage.removeItem("traxen_token");
            localStorage.removeItem("traxen_user");
            window.location.href = "/modules/auth/login.html";
        }
    })
    .catch(() => {
        // Server down? Allow access anyway (offline fallback)
    });
})();
