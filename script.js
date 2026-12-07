// Get HTML elements
const menuContainer = document.getElementById("menu-container");
const loading = document.getElementById("loading");
const filters = document.getElementById("category-filters");

let menuItems = [];

// Load menu from JSON
async function loadMenu() {
    try {
        loading.textContent = "Loading menu...";

        const response = await fetch("menu.json");

        if (!response.ok) {
            throw new Error("Unable to load menu");
        }

        menuItems = await response.json();

        displayMenu(menuItems);
        updateFoodOptions();

    } catch (error) {
        menuContainer.textContent = "Sorry! Menu could not be loaded.";
        console.error(error);

    } finally {
        loading.style.display = "none";
    }
}

// Display menu cards
function displayMenu(items) {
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

// Category filters
filters.addEventListener("click", function(event) {
    if (event.target.tagName === "BUTTON") {
        const category = event.target.textContent;

        if (category === "All") {
            displayMenu(menuItems);
        } else {
            const filteredItems = menuItems.filter(item =>
                item.category === category
            );

            displayMenu(filteredItems);
        }
    }
});

// Update order dropdown
function updateFoodOptions() {
    const foodSelect = document.getElementById("food-item");

    menuItems.forEach(item => {
        const option = document.createElement("option");

        option.value = item.id;
        option.textContent = `${item.name} - ₹${item.price}`;

        foodSelect.appendChild(option);
    });
}

// Bill calculation function
function calcTotal(price, qty) {
    return price * qty;
}

// Live bill estimator
const billPrice = document.getElementById("bill-price");
const billQuantity = document.getElementById("bill-quantity");
const billTotal = document.getElementById("bill-total");

function updateBill() {
    const price = Number(billPrice.value);
    const qty = Number(billQuantity.value);

    billTotal.textContent = calcTotal(price, qty);
}

billPrice.addEventListener("input", updateBill);
billQuantity.addEventListener("input", updateBill);

// Start loading menu
loadMenu();