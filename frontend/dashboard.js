
document.addEventListener("DOMContentLoaded", function () {

    // Check login session BEFORE loading the dashboard

    const SESSION_KEY = "hyperlocalLoginSession";

    let session;

    try {
        session = JSON.parse(
            localStorage.getItem(SESSION_KEY) || "null"
        );
    } catch (error) {
        session = null;
    }

    if (!session || session.loggedIn !== true) {
        window.location.replace("login.html");
        return;
    }

    // Get HTML elements

    const userRole = document.getElementById("userRole");
    const donorDashboard = document.getElementById("donorDashboard");
    const receiverDashboard = document.getElementById("receiverDashboard");

    const myContributions = document.getElementById("myContributions");
    const myRequests = document.getElementById("myRequests");

    const profileName = document.getElementById("profileName");
    const profileEmail = document.getElementById("profileEmail");
    const profileRole = document.getElementById("profileRole");
    const editProfileBtn = document.getElementById("editProfileBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    // Local Storage keys

    const STORAGE_KEY = "hyperlocalSharedItems";
    const REQUEST_KEY = "hyperlocalRequestedItems";
    const PROFILE_KEY = "hyperlocalUserProfile";

    // Get and save shared items

    function getSavedItems() {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    }

    function saveItems(items) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }

    // Get user profile

    function getProfile() {
        return JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
    }

    function saveProfile(profile) {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    }

    // Normalize role

    function normalizeRole(role) {
        return String(role || "").trim().toLowerCase() === "receiver"
            ? "receiver"
            : "donor";
    }

    // Display User Profile

    function displayProfile() {
        const profile = getProfile();

        if (!profile) {
            profileName.textContent = "Not set";
            profileEmail.textContent = "Not set";
            profileRole.textContent =
                userRole.value === "receiver" ? "Receiver" : "Donor";
            return;
        }

        profileName.textContent = profile.name || "Not set";
        profileEmail.textContent = profile.email || "Not set";

        profileRole.textContent =
            normalizeRole(profile.role) === "receiver"
                ? "Receiver"
                : "Donor";
    }

    // Switch Dashboard Role

    function switchDashboard() {
        if (userRole.value === "donor") {
            donorDashboard.hidden = false;
            receiverDashboard.hidden = true;
        } else {
            donorDashboard.hidden = true;
            receiverDashboard.hidden = false;
        }

        displayProfile();
    }

    // Load registered user's role

    const savedProfile = getProfile();

    if (savedProfile) {
        userRole.value = normalizeRole(savedProfile.role);
    }

    switchDashboard();

    // Change role and save it

    userRole.addEventListener("change", function () {
        const profile = getProfile();

        if (profile) {
            profile.role = userRole.value;
            saveProfile(profile);
        }

        switchDashboard();
    });

    // Edit Profile

    editProfileBtn.addEventListener("click", function () {
        const profile = getProfile();

        if (!profile) {
            alert("No registered profile found. Please register first.");
            return;
        }

        const newName = prompt("Enter your full name:", profile.name || "");

        if (newName === null) return;

        const newEmail = prompt("Enter your email address:", profile.email || "");

        if (newEmail === null) return;

        if (!newName.trim() || !newEmail.trim()) {
            alert("Name and email cannot be empty.");
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(newEmail.trim())) {
            alert("Please enter a valid email address.");
            return;
        }

        profile.name = newName.trim();
        profile.email = newEmail.trim().toLowerCase();

        saveProfile(profile);

        // Update session email too
        session.email = profile.email;

        localStorage.setItem(
            SESSION_KEY,
            JSON.stringify(session)
        );

        displayProfile();

        alert("Profile updated successfully!");
    });

    // Logout Feature

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function (event) {
            event.preventDefault();

            const confirmLogout = confirm(
                "Are you sure you want to logout?"
            );

            if (confirmLogout) {

                // Clear login session only
                localStorage.removeItem(SESSION_KEY);

                // Keep profile and project data saved
                window.location.replace("login.html");
            }
        });
    }

    // Display Dashboard Statistics

    function displayStatistics() {
        const savedItems = getSavedItems();

        const totalShared = savedItems.length;

        const totalAvailable = savedItems.filter(function (item) {
            return item.status === "Available";
        }).length;

        const totalRequested = savedItems.filter(function (item) {
            return item.status === "Request Sent";
        }).length;

        document.getElementById("totalShared").textContent = totalShared;
        document.getElementById("totalAvailable").textContent = totalAvailable;
        document.getElementById("totalRequested").textContent = totalRequested;
    }

    // Display My Contributions

    function displayContributions() {
        const savedItems = getSavedItems();

        myContributions.innerHTML = "";

        if (savedItems.length === 0) {
            myContributions.innerHTML =
                "<p>You have not shared any items yet.</p>";
            return;
        }

        savedItems.forEach(function (item) {
            const card = document.createElement("div");
            card.className = "item-card";

            const heading = document.createElement("h3");
            heading.textContent = item.name;

            const details = [
                "Category: " + item.category,
                "Quantity: " + item.quantity,
                "Location: " + item.location,
                item.description,
                "Status: " + item.status
            ];

            card.appendChild(heading);

            details.forEach(function (detail) {
                const p = document.createElement("p");
                p.textContent = detail;
                card.appendChild(p);
            });

            // Edit Item Button

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.type = "button";

            editButton.addEventListener("click", function () {
                const items = getSavedItems();

                const currentItem = items.find(function (savedItem) {
                    return savedItem.id === item.id;
                });

                if (!currentItem) return;

                const newName = prompt("Enter item name:", currentItem.name);
                if (newName === null) return;

                const newCategory = prompt("Enter category:", currentItem.category);
                if (newCategory === null) return;

                const newQuantity = prompt("Enter quantity:", currentItem.quantity);
                if (newQuantity === null) return;

                const newLocation = prompt("Enter location:", currentItem.location);
                if (newLocation === null) return;

                const newDescription = prompt("Enter description:", currentItem.description);
                if (newDescription === null) return;

                if (
                    !newName.trim() ||
                    !newCategory.trim() ||
                    !newQuantity.trim() ||
                    !newLocation.trim()
                ) {
                    alert("Please do not leave required fields empty.");
                    return;
                }

                currentItem.name = newName.trim();
                currentItem.category = newCategory.trim();
                currentItem.quantity = newQuantity.trim();
                currentItem.location = newLocation.trim();
                currentItem.description = newDescription.trim();

                saveItems(items);

                displayContributions();
                displayStatistics();

                alert("Item updated successfully!");
            });

            // Delete Item Button

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.type = "button";

            deleteButton.addEventListener("click", function () {
                const confirmDelete = confirm(
                    "Are you sure you want to delete " + item.name + "?"
                );

                if (!confirmDelete) return;

                const updatedItems = getSavedItems().filter(
                    function (savedItem) {
                        return savedItem.id !== item.id;
                    }
                );

                saveItems(updatedItems);

                displayContributions();
                displayStatistics();

                alert("Item deleted successfully!");
            });

            card.appendChild(editButton);
            card.appendChild(deleteButton);

            myContributions.appendChild(card);
        });
    }

    // Display My Requests

    function displayRequests() {
        const requestedItems = JSON.parse(
            localStorage.getItem(REQUEST_KEY) || "[]"
        );

        myRequests.innerHTML = "";

        if (requestedItems.length === 0) {
            myRequests.innerHTML =
                "<p>You have not requested any items yet.</p>";
            return;
        }

        requestedItems.forEach(function (item) {
            const card = document.createElement("div");
            card.className = "item-card";

            const heading = document.createElement("h3");
            heading.textContent = item.name;

            const details = [
                "Category: " + item.category,
                "Quantity: " + item.quantity,
                "Location: " + item.location,
                item.description,
                "Request Status: " + item.requestStatus
            ];

            card.appendChild(heading);

            details.forEach(function (detail) {
                const p = document.createElement("p");
                p.textContent = detail;
                card.appendChild(p);
            });

            myRequests.appendChild(card);
        });
    }

    // Load Dashboard Data

    displayProfile();
    displayContributions();
    displayRequests();
    displayStatistics();

    // Synchronize changes from other browser tabs

    window.addEventListener("storage", function (event) {

        // If session is removed in another tab, redirect to login
        if (event.key === SESSION_KEY || event.key === null) {

            let currentSession;

            try {
                currentSession = JSON.parse(
                    localStorage.getItem(SESSION_KEY) || "null"
                );
            } catch (error) {
                currentSession = null;
            }

            if (!currentSession || currentSession.loggedIn !== true) {
                window.location.replace("login.html");
                return;
            }
        }

        if (event.key === STORAGE_KEY || event.key === null) {
            displayContributions();
            displayStatistics();
        }

        if (event.key === REQUEST_KEY || event.key === null) {
            displayRequests();
        }

        if (event.key === PROFILE_KEY || event.key === null) {
            const updatedProfile = getProfile();

            if (updatedProfile) {
                userRole.value = normalizeRole(updatedProfile.role);
            }

            switchDashboard();
        }

    });

});
