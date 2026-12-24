document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "http://127.0.0.1:5000";
    const token = sessionStorage.getItem("accessToken");

    let profile;

    try {
        profile = JSON.parse(
            sessionStorage.getItem("hyperlocalUserProfile") || "null"
        );
    } catch (error) {
        profile = null;
    }

    if (!token || !profile) {
        window.location.replace("login.html");
        return;
    }

    const role = String(profile.role || "").toLowerCase();

    if (role !== "donor" && role !== "receiver") {
        sessionStorage.removeItem("accessToken");
        sessionStorage.removeItem("hyperlocalUserProfile");
        window.location.replace("login.html");
        return;
    }

    const userRole = document.getElementById("userRole");
    const donorDashboard = document.getElementById("donorDashboard");
    const receiverDashboard = document.getElementById("receiverDashboard");

    const myContributions = document.getElementById("myContributions");
    const myRequests = document.getElementById("myRequests");
    const receiverRequests = document.getElementById("receiverRequests");

    const profileName = document.getElementById("profileName");
    const profileEmail = document.getElementById("profileEmail");
    const profileRole = document.getElementById("profileRole");

    const editProfileBtn = document.getElementById("editProfileBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    // API request helper
    async function apiRequest(endpoint, options = {}) {

        const response = await fetch(API_URL + endpoint, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token,
                ...(options.headers || {})
            }
        });

        let data;

        try {
            data = await response.json();
        } catch (error) {
            data = {};
        }

        if (!response.ok) {
            throw new Error(
                data.error || data.message || "Request failed."
            );
        }

        return data;
    }

    // Create text element safely
    function addDetail(card, text) {
        const p = document.createElement("p");
        p.textContent = text;
        card.appendChild(p);
    }

    // Display profile
    function displayProfile() {

        if (profileName) {
            profileName.textContent = profile.name || "Not set";
        }

        if (profileEmail) {
            profileEmail.textContent = profile.email || "Not set";
        }

        if (profileRole) {
            profileRole.textContent =
                role === "receiver" ? "Receiver" : "Donor";
        }

        if (userRole) {
            userRole.value = role;
            userRole.disabled = true;
        }

        if (editProfileBtn) {
            editProfileBtn.disabled = true;
            editProfileBtn.title =
                "Profile editing is not currently supported.";
        }
    }

    // Show correct dashboard
    function switchDashboard() {

        if (donorDashboard) {
            donorDashboard.hidden = role !== "donor";
        }

        if (receiverDashboard) {
            receiverDashboard.hidden = role !== "receiver";
        }
    }

    // Display donor contributions
    async function displayContributions() {

        if (!myContributions) return;

        myContributions.textContent = "Loading contributions...";

        try {

            const contributions = await apiRequest("/my-items");

            myContributions.innerHTML = "";

            if (!Array.isArray(contributions) || contributions.length === 0) {
                myContributions.textContent =
                    "You have no contributions yet.";
                return;
            }

            contributions.forEach(function (item) {

                const card = document.createElement("div");
                card.className = "item-card";

                const heading = document.createElement("h3");
                heading.textContent = item.item_name;
                card.appendChild(heading);

                addDetail(card, "Category: " + (item.category || "Other"));
                addDetail(card, "Quantity: " + item.quantity);
                addDetail(card, "Location: " + (item.location || "Not specified"));
                addDetail(card, "Description: " + (item.description || "Not provided"));
                addDetail(card, "Status: " + (item.status || "available"));

                // Change availability status
                const statusButton = document.createElement("button");
                statusButton.type = "button";

                statusButton.textContent =
                    item.status === "available"
                        ? "Mark Unavailable"
                        : "Mark Available";

                statusButton.addEventListener("click", async function () {

                    const newStatus =
                        item.status === "available"
                            ? "unavailable"
                            : "available";

                    try {

                        await apiRequest("/items/" + item.id + "/status", {
                            method: "PUT",
                            body: JSON.stringify({
                                status: newStatus
                            })
                        });

                        alert("Item marked as " + newStatus + " successfully!");

                        await loadDashboard();

                    } catch (error) {
                        alert(error.message);
                    }
                });

                // Edit item
                const editButton = document.createElement("button");
                editButton.type = "button";
                editButton.textContent = "Edit";

                editButton.addEventListener("click", async function () {

                    const newName = prompt("Enter item name:", item.item_name);
                    if (newName === null) return;

                    const newQuantity = prompt("Enter quantity:", item.quantity);
                    if (newQuantity === null) return;

                    const newLocation = prompt("Enter location:", item.location);
                    if (newLocation === null) return;

                    const newDescription = prompt(
                        "Enter description:",
                        item.description || ""
                    );
                    if (newDescription === null) return;

                    const quantity = Number(newQuantity);

                    if (
                        !newName.trim() ||
                        !Number.isInteger(quantity) ||
                        quantity <= 0 ||
                        !newLocation.trim()
                    ) {
                        alert("Please enter valid item details.");
                        return;
                    }

                    try {

                        await apiRequest("/items/" + item.id, {
                            method: "PUT",
                            body: JSON.stringify({
                                item_name: newName.trim(),
                                quantity: quantity,
                                location: newLocation.trim(),
                                description: newDescription.trim(),
                                category: item.category,
                                condition: item.condition || ""
                            })
                        });

                        alert("Item updated successfully!");
                        await loadDashboard();

                    } catch (error) {
                        alert(error.message);
                    }
                });

                // Delete item
                const deleteButton = document.createElement("button");
                deleteButton.type = "button";
                deleteButton.textContent = "Delete";

                deleteButton.addEventListener("click", async function () {

                    if (!confirm("Are you sure you want to delete " + item.item_name + "?")) {
                        return;
                    }

                    try {

                        await apiRequest("/items/" + item.id, {
                            method: "DELETE"
                        });

                        alert("Item deleted successfully!");
                        await loadDashboard();

                    } catch (error) {
                        alert(error.message);
                    }
                });

                card.appendChild(statusButton);
                card.appendChild(editButton);
                card.appendChild(deleteButton);

                myContributions.appendChild(card);
            });

        } catch (error) {

            console.error("Contributions error:", error);

            myContributions.textContent =
                "Unable to load contributions: " + error.message;
        }
    }

    // Display reservation requests
    async function displayRequests() {

        const target = role === "donor"
            ? myRequests
            : receiverRequests;

        if (!target) return;

        target.textContent = "Loading requests...";

        try {

            const requests = await apiRequest("/reservations");

            target.innerHTML = "";

            if (!Array.isArray(requests) || requests.length === 0) {
                target.textContent = role === "donor"
                    ? "You have no incoming reservation requests."
                    : "You have not requested any items yet.";
                return;
            }

            requests.forEach(function (reservation) {

                const card = document.createElement("div");
                card.className = "item-card";

                const heading = document.createElement("h3");
                heading.textContent =
                    reservation.item_name || "Requested item";

                card.appendChild(heading);

                if (role === "donor") {

                    addDetail(
                        card,
                        "Receiver Name: " +
                        (reservation.requester_name || "Not available")
                    );

                    addDetail(
                        card,
                        "Receiver Email: " +
                        (reservation.requester_email || "Not available")
                    );
                }

                addDetail(card, "Quantity: " + reservation.quantity);
                addDetail(card, "Status: " + reservation.status);

                addDetail(
                    card,
                    "Request Date: " +
                    (reservation.created_at || "Not available")
                );

                // Approve and reject buttons for pending donor requests
                if (
                    role === "donor" &&
                    reservation.status === "pending"
                ) {

                    const approveButton = document.createElement("button");
                    approveButton.type = "button";
                    approveButton.textContent = "Approve";

                    approveButton.addEventListener("click", function () {
                        updateReservation(reservation.id, "approved");
                    });

                    const rejectButton = document.createElement("button");
                    rejectButton.type = "button";
                    rejectButton.textContent = "Reject";

                    rejectButton.addEventListener("click", function () {
                        updateReservation(reservation.id, "rejected");
                    });

                    card.appendChild(approveButton);
                    card.appendChild(rejectButton);
                }

                target.appendChild(card);
            });

        } catch (error) {

            console.error("Requests error:", error);

            target.textContent =
                "Unable to load requests: " + error.message;
        }
    }

    // Update reservation status
    async function updateReservation(id, status) {

        const action = status === "approved" ? "approve" : "reject";

        if (!confirm("Are you sure you want to " + action + " this request?")) {
            return;
        }

        try {

            await apiRequest("/reservations/" + id, {
                method: "PUT",
                body: JSON.stringify({
                    status: status
                })
            });

            alert("Reservation " + status + " successfully!");

            await loadDashboard();

        } catch (error) {
            alert(error.message);
        }
    }

    // Display statistics
    async function displayStatistics() {

        try {

            const items = role === "donor"
                ? await apiRequest("/my-items")
                : await apiRequest("/items");

            const requests = await apiRequest("/reservations");

            const contributions = role === "donor"
                ? items
                : [];

            const totalShared = document.getElementById("totalShared");
            const totalAvailable = document.getElementById("totalAvailable");
            const totalRequested = document.getElementById("totalRequested");

            if (totalShared) {
                totalShared.textContent = contributions.length;
            }

            if (totalAvailable) {
                totalAvailable.textContent = contributions.filter(
                    item => item.status === "available"
                ).length;
            }

            if (totalRequested) {
                totalRequested.textContent = requests.length;
            }

        } catch (error) {
            console.error("Statistics error:", error);
        }
    }

    // Refresh dashboard
    async function loadDashboard() {

        if (role === "donor") {
            await displayContributions();
        }

        await displayRequests();
        await displayStatistics();
    }

    // Logout
    if (logoutBtn) {

        logoutBtn.addEventListener("click", function (event) {

            event.preventDefault();

            if (confirm("Are you sure you want to logout?")) {

                sessionStorage.removeItem("accessToken");
                sessionStorage.removeItem("hyperlocalUserProfile");

                window.location.replace("login.html");
            }
        });
    }

    // Initialize dashboard
    displayProfile();
    switchDashboard();
    loadDashboard();

});