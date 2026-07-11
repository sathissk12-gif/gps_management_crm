// Check if already logged in
if (localStorage.getItem("traxen_token")) {
    window.location.href = "/modules/sales/sales.html";
}

document.getElementById("password").addEventListener("keydown", function(e) {
    if (e.key === "Enter") handleLogin();
});

function handleLogin() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const errorEl = document.getElementById("loginError");

    if (!username || !password) {
        errorEl.textContent = "❌ Please enter username and password";
        errorEl.style.display = "block";
        return;
    }

    fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            localStorage.setItem("traxen_token", data.token);
            localStorage.setItem("traxen_user", username);
            window.location.href = "/modules/sales/sales.html";
        } else {
            errorEl.textContent = "❌ " + data.message;
            errorEl.style.display = "block";
        }
    })
    .catch(() => {
        errorEl.textContent = "❌ Server error. Try again.";
        errorEl.style.display = "block";
    });
}
