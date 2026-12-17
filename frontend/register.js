
document.addEventListener("DOMContentLoaded", function () {

    // Get registration form
    const registerForm = document.getElementById("registerForm");
    const message = document.getElementById("message");

    // Storage key
    const PROFILE_KEY = "hyperlocalUserProfile";

    // Create a password hash using Web Crypto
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

    // Handle registration
    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const phone = document.getElementById("phone").value.trim();
        const location = document.getElementById("location").value.trim();
        const role = document.getElementById("role").value;

        // Check required fields
        if (!registerForm.checkValidity()) {
            registerForm.reportValidity();
            return;
        }

        // Check whether passwords match
        if (password !== confirmPassword) {
            message.textContent =
                "Passwords do not match! Please try again.";

            message.className = "error";
            return;
        }

        // Check browser support
        if (!window.crypto || !window.crypto.subtle) {
            message.textContent =
                "Secure password processing is unavailable. Please use Live Server.";

            message.className = "error";
            return;
        }

        try {

            // Generate a random salt
            const saltArray = crypto.getRandomValues(new Uint8Array(16));

            const salt = Array.from(saltArray).map(function (byte) {
                return byte.toString(16).padStart(2, "0");
            }).join("");

            // Hash password
            const passwordHash = await hashPassword(password, salt);

            // Create user profile
            const userProfile = {
                name: fullName,
                email: email,
                phone: phone,
                location: location,
                role: role,
                passwordHash: passwordHash,
                passwordSalt: salt
            };

            // Save profile
            localStorage.setItem(
                PROFILE_KEY,
                JSON.stringify(userProfile)
            );

            // Show success message
            message.textContent =
                "Registration successful! Your profile has been saved.";

            message.className = "success";

            console.log("User profile saved successfully!");

        } catch (error) {

            message.textContent =
                "Something went wrong during registration. Please try again.";

            message.className = "error";

            console.error("Registration error:", error);
        }

    });

});
