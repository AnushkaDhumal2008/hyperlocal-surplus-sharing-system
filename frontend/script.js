document.addEventListener("DOMContentLoaded", function () {

    const shareForm = document.getElementById("shareForm");
    const itemsContainer = document.getElementById("itemsContainer");
    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");

    const API_URL = "http://127.0.0.1:5000";

    // Get authentication token
    function getToken() {
        return sessionStorage.getItem("accessToken");
    }

    // Get logged-in user profile
    function getUserProfile() {
        try {
            return JSON.parse(
                sessionStorage.getItem("hyperlocalUserProfile") || "null"
            );
        } catch (error) {
            return null;
        }
    }

    // Common API headers
    function getHeaders() {
        return {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + getToken()
        };
    }

    // Safely read API response
    async function readResponse(response) {
        const text = await response.text();

        try {
            return text ? JSON.parse(text) : {};
        } catch (error) {
            throw new Error("Invalid response received from the server.");
        }
    }

    // Create an item card
    function createItemCard(item) {

        const itemCard = document.createElement("div");
        itemCard.className = "item-card";
        itemCard.dataset.itemId = item.id;

        const heading = document.createElement("h3");
        heading.textContent = item.item_name;

        const categoryText = document.createElement("p");
        categoryText.textContent =
            "Category: " + (item.category || "Other");

        const quantityText = document.createElement("p");
        quantityText.textContent = "Quantity: " + item.quantity;

        const locationText = document.createElement("p");
        locationText.textContent =
            "Location: " + (item.location || "Not specified");

        const descriptionText = document.createElement("p");
        descriptionText.textContent = item.description || "";

        const status = document.createElement("p");
        status.className = "item-status";
        status.textContent = item.status || "available";

        const requestButton = document.createElement("button");
        requestButton.type = "button";
        requestButton.textContent = "Request Item";

        const userProfile = getUserProfile();

        if (!userProfile || userProfile.role !== "receiver") {
            requestButton.disabled = true;
            requestButton.textContent = "Receiver login required";
        }

        itemCard.appendChild(heading);
        itemCard.appendChild(categoryText);
        itemCard.appendChild(quantityText);
        itemCard.appendChild(locationText);
        itemCard.appendChild(descriptionText);
        itemCard.appendChild(status);
        itemCard.appendChild(requestButton);

        return itemCard;
    }

    // Fetch items from Flask backend
    async function loadItems() {

        if (!itemsContainer) return;

        try {

            const response = await fetch(`${API_URL}/items`);
            const data = await readResponse(response);

            if (!response.ok) {
                throw new Error(
                    data.error || data.message || "Unable to load items."
                );
            }

            itemsContainer.innerHTML = "";

            if (!Array.isArray(data) || data.length === 0) {
                itemsContainer.textContent =
                    "No available items found.";
                return;
            }

            data.forEach(function (item) {
                itemsContainer.appendChild(createItemCard(item));
            });

            filterItems();

        } catch (error) {

            console.error("Loading items error:", error);

            itemsContainer.textContent =
                "Unable to load items. Please check that the backend server is running.";
        }
    }

    // Share a new item
    if (shareForm) {

        shareForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            if (!shareForm.checkValidity()) {
                shareForm.reportValidity();
                return;
            }

            const token = getToken();
            const userProfile = getUserProfile();

            if (!token || !userProfile) {
                alert("Please log in before sharing an item.");
                window.location.href = "login.html";
                return;
            }

            if (userProfile.role !== "donor") {
                alert("Only donors can share items.");
                return;
            }

            const itemData = {
                item_name: document.getElementById("itemName").value.trim(),
                category: document.getElementById("category").value,
                quantity: Number(document.getElementById("quantity").value),
                location: document.getElementById("location").value.trim(),
                description: document.getElementById("description").value.trim()
            };

            try {

                const response = await fetch(`${API_URL}/items`, {
                    method: "POST",
                    headers: getHeaders(),
                    body: JSON.stringify(itemData)
                });

                const data = await readResponse(response);

                if (!response.ok) {
                    throw new Error(
                        data.error || data.message || "Unable to share item."
                    );
                }

                alert(data.message || "Item shared successfully!");

                shareForm.reset();

                await loadItems();

            } catch (error) {

                console.error("Sharing item error:", error);
                alert(error.message);

            }

        });
    }

    // Request an item
    if (itemsContainer) {

        itemsContainer.addEventListener("click", async function (event) {

            const button = event.target.closest("button");

            if (!button || button.disabled) return;

            const itemCard = button.closest(".item-card");

            if (!itemCard) return;

            const itemId = itemCard.dataset.itemId;

            const token = getToken();
            const userProfile = getUserProfile();

            if (!token || !userProfile) {
                alert("Please log in first.");
                window.location.href = "login.html";
                return;
            }

            if (userProfile.role !== "receiver") {
                alert("Only receivers can request items.");
                return;
            }

            button.disabled = true;
            button.textContent = "Sending request...";

            try {

                const response = await fetch(
                    `${API_URL}/items/${itemId}/reserve`,
                    {
                        method: "POST",
                        headers: getHeaders(),
                        body: JSON.stringify({
                            quantity: 1,
                            message: "Requesting this item."
                        })
                    }
                );

                const data = await readResponse(response);

                if (!response.ok) {
                    throw new Error(
                        data.error || data.message || "Request failed."
                    );
                }

                alert(data.message || "Request submitted successfully!");

                button.textContent = "Request Sent";

            } catch (error) {

                console.error("Request error:", error);
                alert(error.message);

                button.disabled = false;
                button.textContent = "Request Item";

            }

        });
    }

    // Search and category filter
    function filterItems() {

        if (!itemsContainer) return;

        const searchValue = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        const selectedCategory = categoryFilter
            ? categoryFilter.value.toLowerCase()
            : "all";

        const itemCards =
            itemsContainer.querySelectorAll(".item-card");

        itemCards.forEach(function (card) {

            const itemText = card.textContent.toLowerCase();

            const categoryText =
                card.querySelector("p")?.textContent.toLowerCase() || "";

            const matchesSearch =
                itemText.includes(searchValue);

            const matchesCategory =
                selectedCategory === "all" ||
                categoryText.includes(selectedCategory);

            card.style.display =
                matchesSearch && matchesCategory ? "" : "none";

        });
    }

    // Search event
    if (searchInput) {
        searchInput.addEventListener("input", filterItems);
    }

    // Category filter event
    if (categoryFilter) {
        categoryFilter.addEventListener("change", filterItems);
    }

    // Load items when homepage opens
    loadItems();

});