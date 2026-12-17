// Display menu cards
export function displayMenu(items) {
    const menuContainer = document.getElementById("menu-container");

    menuContainer.innerHTML = "";

    items.forEach(item => {
        const card = document.createElement("article");

        card.className = "menu-card";

        card.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <h3>${item.name}</h3>
            <p>${item.category}</p>
            <h4>₹${item.price}</h4>
        `;

        menuContainer.appendChild(card);
    });
}


// Update food selection dropdown
export function updateFoodOptions(items) {
    const foodSelect = document.getElementById("food-item");

    foodSelect.innerHTML = '<option value="">Select an item</option>';

    items.forEach(item => {
        const option = document.createElement("option");

        option.value = item.id;
        option.textContent = `${item.name} - ₹${item.price}`;

        foodSelect.appendChild(option);
    });
}