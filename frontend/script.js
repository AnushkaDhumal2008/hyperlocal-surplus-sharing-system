// Get the share form
const shareForm = document.getElementById("shareForm");

// Get the available items container
const itemsContainer = document.querySelector(".items-container");

// Listen for form submission
shareForm.addEventListener("submit", function(event) {

    // Prevent page refresh
    event.preventDefault();

    // Get form values
    const itemName = document.getElementById("itemName").value;
    const category = document.getElementById("category").value;
    const quantity = document.getElementById("quantity").value;
    const location = document.getElementById("location").value;
    const description = document.getElementById("description").value;

    // Create a new item card
    const itemCard = document.createElement("div");

    itemCard.className = "item-card";

    // Create item heading
    const heading = document.createElement("h3");
    heading.textContent = itemName;

    // Create item details
    const categoryText = document.createElement("p");
    categoryText.textContent = "Category: " + category;

    const quantityText = document.createElement("p");
    quantityText.textContent = "Quantity: " + quantity;

    const locationText = document.createElement("p");
    locationText.textContent = "Location: " + location;

    const descriptionText = document.createElement("p");
    descriptionText.textContent = description;

    // Add details to card
    itemCard.appendChild(heading);
    itemCard.appendChild(categoryText);
    itemCard.appendChild(quantityText);
    itemCard.appendChild(locationText);
    itemCard.appendChild(descriptionText);

    // Add card to available items
    itemsContainer.appendChild(itemCard);

    // Show success message
    alert("Your item has been added successfully!");

    // Clear the form
    shareForm.reset();

});
// Handle Request Item buttons
itemsContainer.addEventListener("click", function(event) {

    if (event.target.tagName === "BUTTON") {

        const itemCard = event.target.closest(".item-card");

        const itemName = itemCard.querySelector("h3").textContent;

        alert("You selected: " + itemName +
              ". Request functionality will be connected soon!");

    }

});