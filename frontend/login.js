
document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");
    const message = document.getElementById("message");
    const passwordInput = document.getElementById("password");
    const showPassword = document.getElementById("showPassword");

    const PROFILE_KEY = "hyperlocalUserProfile";
    const SESSION_KEY = "hyperlocalLoginSession";

    // Show or hide password
    showPassword.addEventListener("change", function () {
        passwordInput.type = showPassword.checked ? "text" : "password";
    });

    // Hash password using the same method as registration
    async function hashPassword(password, salt) {

        const encoder = new TextEncoder();
        const passwordData = encoder.encode(salt + password);

        const hashBuffer = await crypto.subtle.digest(
            "SHA-256",
            passwordData
        );

        const hashArray = Array.from(new Uint8Array(hashBuffer));

        return hashArray.map(function (byte) {
            return byte.toString(16).padStart(2, "0");
        }).join("");
    }

    // Handle login form submission
    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = passwordInput.value;

        if (!loginForm.checkValidity()) {

            message.textContent = "Please enter a valid email and password.";
            message.className = "error";
            loginForm.reportValidity();

            return;
        }

        if (!window.crypto || !window.crypto.subtle) {

            message.textContent =
                "Secure password verification is unavailable. Please use Live Server.";

            message.className = "error";

            return;
        }

        try {

            // Get registered profile
            const savedProfile = localStorage.getItem(PROFILE_KEY);

            if (!savedProfile) {

                message.textContent =
                    "No registered account found. Please register first.";

                message.className = "error";

                return;
            }

            const userProfile = JSON.parse(savedProfile);

            // Check email
            if (email !== userProfile.email.toLowerCase()) {

                message.textContent = "Incorrect email or password.";
                message.className = "error";

                return;
            }

            // Check password information
            if (!userProfile.passwordHash || !userProfile.passwordSalt) {

                message.textContent =
                    "Please register again before logging in.";

                message.className = "error";

                return;
            }

            // Verify password
            const enteredPasswordHash = await hashPassword(
                password,
                userProfile.passwordSalt
            );

            if (enteredPasswordHash !== userProfile.passwordHash) {

                message.textContent = "Incorrect email or password.";
                message.className = "error";

                return;
            }

            // Create login session after successful verification
            const loginSession = {
                email: userProfile.email,
                loggedIn: true,
                loginTime: Date.now()
            };

            localStorage.setItem(
                SESSION_KEY,
                JSON.stringify(loginSession)
            );

            // Login successful
            message.textContent =
                "Login successful! Opening dashboard...";

            message.className = "success";

            console.log("Login successful!");

            // Redirect to dashboard
            setTimeout(function () {

                window.location.href = "dashboard.html";

            }, 1000);

        } catch (error) {

            message.textContent =
                "Something went wrong. Please try again.";

            message.className = "error";

            console.error("Login error:", error);

        }

    });

});
