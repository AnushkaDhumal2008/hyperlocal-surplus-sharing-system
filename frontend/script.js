
document.addEventListener("DOMContentLoaded", function () {

    // Get homepage elements
    const shareForm = document.getElementById("shareForm");
    const itemsContainer = document.querySelector(".items-container");

    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");

    // Storage keys
    const STORAGE_KEY = "hyperlocalSharedItems";
    const REQUEST_KEY = "hyperlocalRequestedItems";

    // Get saved items
    function getSavedItems() {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    }

    // Save items
    function saveItems(items) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }

    // Get requested items
    function getRequestedItems() {
        return JSON.parse(localStorage.getItem(REQUEST_KEY)) || [];
    }

    // Save requested items
    function saveRequestedItems(items) {
        localStorage.setItem(REQUEST_KEY, JSON.stringify(items));
    }

    // Create an item card
    function createItemCard(item) {

        const itemCard = document.createElement("div");
        itemCard.className = "item-card";
        itemCard.dataset.itemId = item.id;

        const heading = document.createElement("h3");
        heading.textContent = item.name;

        const categoryText = document.createElement("p");
        categoryText.textContent = "Category: " + item.category;

        const quantityText = document.createElement("p");
        quantityText.textContent = "Quantity: " + item.quantity;

        const locationText = document.createElement("p");
        locationText.textContent = "Location: " + item.location;

        const descriptionText = document.createElement("p");
        descriptionText.textContent = item.description;

        const status = document.createElement("p");
        status.className = "item-status " + item.status.toLowerCase();
        status.textContent = item.status;

        const requestButton = document.createElement("button");

        requestButton.textContent =
            item.status === "Request Sent" ? "Request Sent" : "Request Item";

        if (item.status === "Request Sent") {
            requestButton.disabled = true;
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

    // Display saved items on homepage
    function displaySavedItems() {

        if (!itemsContainer) return;

        const savedItems = getSavedItems();

        savedItems.forEach(function (item) {

            const existingCard = itemsContainer.querySelector(
                '[data-item-id="' + item.id + '"]'
            );

            if (!existingCard) {
                itemsContainer.appendChild(createItemCard(item));
            }

        });

    }

    // Handle sharing a new item
    if (shareForm && itemsContainer) {

        shareForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const itemName =
                document.getElementById("itemName").value.trim();

            const category =
                document.getElementById("category").value;

            const quantity =
                document.getElementById("quantity").value.trim();

            const location =
                document.getElementById("location").value.trim();

            const description =
                document.getElementById("description").value.trim();

            if (!shareForm.checkValidity()) {
                shareForm.reportValidity();
                return;
            }

            const newItem = {
                id: Date.now().toString(),
                name: itemName,
                category: category,
                quantity: quantity,
                location: location,
                description: description,
                status: "Available"
            };

            const savedItems = getSavedItems();
            savedItems.push(newItem);

            saveItems(savedItems);

            itemsContainer.appendChild(createItemCard(newItem));

            alert("Your item has been added successfully!");

            shareForm.reset();

        });

    }

    // Handle Request Item button
    if (itemsContainer) {

        itemsContainer.addEventListener("click", function (event) {

            const button = event.target.closest("button");

            if (!button) return;

            const itemCard = button.closest(".item-card");

            if (!itemCard || button.disabled) return;

            const itemId = itemCard.dataset.itemId;

            if (itemId) {

                const savedItems = getSavedItems();

                const item = savedItems.find(function (savedItem) {
                    return savedItem.id === itemId;
                });

                if (item) {

                    item.status = "Request Sent";
                    saveItems(savedItems);

                    // Add item to My Requests
                    const requestedItems = getRequestedItems();

                    const alreadyRequested = requestedItems.some(
                        function (requestedItem) {
                            return requestedItem.id === itemId;
                        }
                    );

                    if (!alreadyRequested) {
                        requestedItems.push({
                            ...item,
                            requestStatus: "Request Sent"
                        });

                        saveRequestedItems(requestedItems);
                    }

                }

            }

            const itemName =
                itemCard.querySelector("h3").textContent;

            const status =
                itemCard.querySelector(".item-status");

            if (status) {
                status.textContent = "Request Sent";
                status.className = "item-status requested";
            }

            button.textContent = "Request Sent";
            button.disabled = true;

            alert(
                "Your request for " + itemName +
                " has been recorded in this demo!"
            );

        });

    }

    // Search and category filter
    function filterItems() {

        if (!itemsContainer || !searchInput || !categoryFilter) {
            return;
        }

        const searchValue = searchInput.value.toLowerCase();
        const selectedCategory = categoryFilter.value;

        const itemCards =
            itemsContainer.querySelectorAll(".item-card");

        itemCards.forEach(function (card) {

            const itemText = card.textContent.toLowerCase();

            const matchesSearch =
                itemText.includes(searchValue);

            const matchesCategory =
                selectedCategory === "all" ||
                itemText.includes(
                    "category: " + selectedCategory.toLowerCase()
                );

            card.style.display =
                matchesSearch && matchesCategory ? "" : "none";

        });

    }

    if (searchInput) {
        searchInput.addEventListener("input", filterItems);
    }

    if (categoryFilter) {
        categoryFilter.addEventListener("change", filterItems);
    }

    // Load saved items when homepage opens
    displaySavedItems();

});
