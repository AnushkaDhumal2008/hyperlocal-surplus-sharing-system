
document.addEventListener("DOMContentLoaded", function () {

    const forgotPasswordForm = document.getElementById("forgotPasswordForm");
    const emailInput = document.getElementById("email");
    const message = document.getElementById("message");

    const PROFILE_KEY = "hyperlocalUserProfile";
    const SESSION_KEY = "hyperlocalLoginSession";

    let verifiedEmail = "";

    // Display messages

    function showMessage(text, type) {
        message.textContent = text;
        message.className = type;
    }

    // Check registered email

    forgotPasswordForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const email = emailInput.value.trim().toLowerCase();

        if (!forgotPasswordForm.checkValidity()) {
            showMessage("Please enter a valid email address.", "error");
            forgotPasswordForm.reportValidity();
            return;
        }

        try {

            const savedProfile = localStorage.getItem(PROFILE_KEY);

            if (!savedProfile) {
                showMessage(
                    "No registered account found. Please register first.",
                    "error"
                );
                return;
            }

            const userProfile = JSON.parse(savedProfile);

            if (email !== userProfile.email.toLowerCase()) {
                showMessage(
                    "No account found with this email address.",
                    "error"
                );
                return;
            }

            // Email matched

            verifiedEmail = email;

            showMessage(
                "Email matched! You can now set a new password.",
                "success"
            );

            forgotPasswordForm.hidden = true;

            showResetPasswordForm();

        } catch (error) {

            showMessage(
                "Something went wrong. Please try again.",
                "error"
            );

            console.error("Email verification error:", error);
        }

    });

    // Display new password form

    function showResetPasswordForm() {

        const resetForm = document.createElement("form");
        resetForm.id = "resetPasswordForm";

        const heading = document.createElement("h3");
        heading.textContent = "Create New Password";

        const passwordLabel = document.createElement("label");
        passwordLabel.htmlFor = "newPassword";
        passwordLabel.textContent = "New Password:";

        const passwordInput = document.createElement("input");
        passwordInput.type = "password";
        passwordInput.id = "newPassword";
        passwordInput.placeholder = "Enter new password";
        passwordInput.required = true;
        passwordInput.minLength = 8;

        const confirmLabel = document.createElement("label");
        confirmLabel.htmlFor = "confirmNewPassword";
        confirmLabel.textContent = "Confirm New Password:";

        const confirmInput = document.createElement("input");
        confirmInput.type = "password";
        confirmInput.id = "confirmNewPassword";
        confirmInput.placeholder = "Confirm new password";
        confirmInput.required = true;
        confirmInput.minLength = 8;

        const resetButton = document.createElement("button");
        resetButton.type = "submit";
        resetButton.textContent = "Reset Password";

        resetForm.appendChild(heading);
        resetForm.appendChild(passwordLabel);
        resetForm.appendChild(passwordInput);
        resetForm.appendChild(confirmLabel);
        resetForm.appendChild(confirmInput);
        resetForm.appendChild(resetButton);

        forgotPasswordForm.parentNode.insertBefore(
            resetForm,
            message
        );

        // Handle password reset

        resetForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const newPassword = passwordInput.value;
            const confirmPassword = confirmInput.value;

            if (!resetForm.checkValidity()) {
                showMessage(
                    "Password must contain at least 8 characters.",
                    "error"
                );
                resetForm.reportValidity();
                return;
            }

            if (newPassword !== confirmPassword) {
                showMessage(
                    "Passwords do not match. Please try again.",
                    "error"
                );
                return;
            }

            if (!window.crypto || !window.crypto.subtle) {
                showMessage(
                    "Password reset is unavailable. Please use Live Server.",
                    "error"
                );
                return;
            }

            try {

                const savedProfile = localStorage.getItem(PROFILE_KEY);

                if (!savedProfile) {
                    showMessage(
                        "Account not found. Please register again.",
                        "error"
                    );
                    return;
                }

                const userProfile = JSON.parse(savedProfile);

                // Check email again before updating password

                if (userProfile.email.toLowerCase() !== verifiedEmail) {
                    showMessage(
                        "Account details changed. Please start again.",
                        "error"
                    );
                    return;
                }

                // Generate a new random salt

                const saltArray = new Uint8Array(16);
                crypto.getRandomValues(saltArray);

                const newSalt = Array.from(saltArray)
                    .map(function (byte) {
                        return byte.toString(16).padStart(2, "0");
                    })
                    .join("");

                // Hash the new password using registration method

                const encoder = new TextEncoder();
                const passwordData = encoder.encode(
                    newSalt + newPassword
                );

                const hashBuffer = await crypto.subtle.digest(
                    "SHA-256",
                    passwordData
                );

                const hashArray = Array.from(new Uint8Array(hashBuffer));

                const newPasswordHash = hashArray
                    .map(function (byte) {
                        return byte.toString(16).padStart(2, "0");
                    })
                    .join("");

                // Update saved profile

                userProfile.passwordSalt = newSalt;
                userProfile.passwordHash = newPasswordHash;

                localStorage.setItem(
                    PROFILE_KEY,
                    JSON.stringify(userProfile)
                );

                // Remove any existing login session

                localStorage.removeItem(SESSION_KEY);

                showMessage(
                    "Password reset successfully! Please login with your new password.",
                    "success"
                );

                resetForm.remove();

                setTimeout(function () {
                    window.location.href = "login.html";
                }, 2000);

            } catch (error) {

                showMessage(
                    "Password reset failed. Please try again.",
                    "error"
                );

                console.error("Password reset error:", error);
            }

        });

    }

});
