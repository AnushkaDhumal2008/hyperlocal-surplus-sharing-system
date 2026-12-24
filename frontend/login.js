
document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");
    const message = document.getElementById("message");
    const passwordInput = document.getElementById("password");
    const showPassword = document.getElementById("showPassword");

    const API_URL = "http://127.0.0.1:5000";

    // Show or hide password
    showPassword.addEventListener("change", function () {
        passwordInput.type = showPassword.checked ? "text" : "password";
    });

    // Handle login
    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = passwordInput.value;

        if (!loginForm.checkValidity()) {
            message.textContent = "Please enter a valid email and password.";
            message.className = "error";
            loginForm.reportValidity();
            return;
        }

        message.textContent = "Logging in...";
        message.className = "";

        try {

            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                message.textContent =
                    data.message || data.error || "Incorrect email or password.";
                message.className = "error";
                return;
            }

            // Save login session and JWT token
            sessionStorage.setItem("accessToken", data.access_token);

            sessionStorage.setItem(
                "hyperlocalUserProfile",
                JSON.stringify(data.user)
            );

            message.textContent = "Login successful! Opening dashboard...";
            message.className = "success";

            setTimeout(function () {
                window.location.href = "dashboard.html";
            }, 1000);

        } catch (error) {

            message.textContent =
                "Unable to connect to the server. Please check that Flask is running.";

            message.className = "error";

            console.error("Login error:", error);
        }

    });

});
