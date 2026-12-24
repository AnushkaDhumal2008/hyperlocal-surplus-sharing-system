
document.addEventListener("DOMContentLoaded", function () {

    const registerForm = document.getElementById("registerForm");
    const message = document.getElementById("message");

    const API_URL = "http://127.0.0.1:5000";

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const role = document.getElementById("role").value;

        // Validate form
        if (!registerForm.checkValidity()) {
            registerForm.reportValidity();
            return;
        }

        // Check password confirmation
        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match!";
            message.className = "error";
            return;
        }

        message.textContent = "Creating your account...";
        message.className = "";

        try {

            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: fullName,
                    email: email,
                    password: password,
                    role: role
                })
            });

            const data = await response.json();

            if (!response.ok) {
                message.textContent =
                    data.message || data.error || "Registration failed.";

                message.className = "error";
                return;
            }

            message.textContent =
                data.message || "Registration successful!";

            message.className = "success";

            // Redirect to login after successful registration
            setTimeout(function () {
                window.location.href = "login.html";
            }, 1500);

        } catch (error) {

            message.textContent =
                "Unable to connect to the server. Please check that Flask is running.";

            message.className = "error";

            console.error("Registration error:", error);
        }

    });

});
