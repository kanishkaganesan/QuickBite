// ==================================
// IMPORT FUNCTIONS FROM MODULES
// ==================================

import { loadMenu } from "./api.js";

import {
    displayMenu,
    updateFoodOptions
} from "./ui.js";

import {
    calcTotal,
    saveOrders,
    getOrders,
    clearOrders,
    getTheme,
    saveTheme
} from "./utils.js";


// Store original menu items
let menuItems = [];

let activeCategory = "All";


// ==================================
// 1. LOAD MENU
// ==================================

async function initializeMenu() {

    const loading = document.getElementById("loading");

    try {

        loading.style.display = "block";

        menuItems = await loadMenu();

        displayMenu(menuItems);

        updateFoodOptions(menuItems);

    } catch (error) {

        document.getElementById("menu-container").textContent =
            "Unable to load menu.";

        console.error(error);

    } finally {

        loading.style.display = "none";
    }
}


// ==================================
// 2. SEARCH, FILTER AND SORT
// ==================================

const filters = document.getElementById("category-filters");

const searchInput = document.getElementById("search-input");

const sortOptions = document.getElementById("sort-options");


// Display filtered and sorted menu
function renderFilteredMenu() {

    const searchText = searchInput.value.toLowerCase().trim();

    // Filter by category
    let filteredItems = activeCategory === "All"
        ? menuItems
        : menuItems.filter(
            item => item.category === activeCategory
        );

    // Search food items
    filteredItems = filteredItems.filter(
        item => item.name.toLowerCase().includes(searchText)
    );

    // Sort by price without changing original array
    if (sortOptions.value === "low-high") {

        filteredItems = [...filteredItems].sort(
            (a, b) => a.price - b.price
        );

    } else if (sortOptions.value === "high-low") {

        filteredItems = [...filteredItems].sort(
            (a, b) => b.price - a.price
        );
    }

    displayMenu(filteredItems);

}


// Category filtering using event delegation
filters.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button || !filters.contains(button)) {
        return;
    }

    activeCategory = button.textContent.trim();

    renderFilteredMenu();

});


// Live search with 300ms debounce
let searchTimeout;

searchInput.addEventListener("input", function() {

    clearTimeout(searchTimeout);

    searchTimeout = setTimeout(function() {

        renderFilteredMenu();

    }, 300);

});


// Price sorting
sortOptions.addEventListener("change", function() {

    renderFilteredMenu();

});


// ==================================
// 3. ORDER THIS BUTTON
// ==================================

const menuContainer = document.getElementById("menu-container");

menuContainer.addEventListener("click", function(event) {

    // Find the clicked order button
    const button = event.target.closest("button[data-id]");

    if (!button || !menuContainer.contains(button)) {
        return;
    }

    // Get food item ID
    const itemId = Number(button.dataset.id);

    // Find matching food item
    const item = menuItems.find(
        food => food.id === itemId
    );

    if (!item) {
        return;
    }

    // Select food in order form
    const foodSelect = document.getElementById("food-item");

    foodSelect.value = item.id;

    // Scroll to order form
    document.getElementById("order").scrollIntoView({
        behavior: "smooth"
    });

});


// ==================================
// 4. BILL ESTIMATOR
// ==================================

const billPrice = document.getElementById("bill-price");

const billQuantity = document.getElementById("bill-quantity");

const billTotal = document.getElementById("bill-total");


function updateBill() {

    const price = Number(billPrice.value);

    const quantity = Number(billQuantity.value);

    billTotal.textContent = calcTotal(price, quantity);

}


billPrice.addEventListener("input", updateBill);

billQuantity.addEventListener("input", updateBill);


// ==================================
// 5. DISPLAY RECENT ORDERS
// ==================================

function displayOrders() {

    const ordersContainer =
        document.getElementById("orders-container");

    const orders = getOrders();

    ordersContainer.innerHTML = "";

    if (orders.length === 0) {

        ordersContainer.textContent = "No orders yet.";

        return;
    }

    orders.forEach(order => {

        const card = document.createElement("article");

        card.className = "order-card";

        const details = document.createElement("p");

        details.textContent =
            `${order.name} ordered ${order.food} x ${order.quantity} — ₹${order.total}`;

        const date = document.createElement("small");

        date.textContent = order.date;

        card.append(details, date);

        ordersContainer.appendChild(card);

    });

}


// ==================================
// 6. PLACE ORDER
// ==================================

const orderForm = document.getElementById("order-form");


orderForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("customer-name").value.trim();

    const foodId = Number(
        document.getElementById("food-item").value
    );

    const quantity = Number(
        document.getElementById("quantity").value
    );


    if (name.length < 3) {

        document.getElementById("customer-name").setCustomValidity(
            "Name must contain at least 3 characters."
        );

        orderForm.reportValidity();

        document.getElementById("customer-name").setCustomValidity("");

        return;
    }


    if (!foodId) {

        document.getElementById("food-item").reportValidity();

        return;
    }


    if (!Number.isInteger(quantity) || quantity < 1) {

        document.getElementById("quantity").reportValidity();

        return;
    }


    const item = menuItems.find(
        food => food.id === foodId
    );

    if (!item) {
        return;
    }


    const total = calcTotal(item.price, quantity);


    const newOrder = {

        id: Date.now(),

        name: name,

        food: item.name,

        quantity: quantity,

        total: total,

        date: new Date().toLocaleString()

    };


    const orders = getOrders();

    orders.push(newOrder);

    saveOrders(orders);

    displayOrders();


    let message = document.getElementById("order-message");


    if (!message) {

        message = document.createElement("p");

        message.id = "order-message";

        orderForm.appendChild(message);

    }


    message.textContent =
        `Order placed successfully! Total: ₹${total}`;

    message.style.color = "green";


    orderForm.reset();

});


// ==================================
// 7. CLEAR ORDERS
// ==================================

document.getElementById("clear-orders")
    .addEventListener("click", function() {

        clearOrders();

        displayOrders();

    });


// ==================================
// 8. DARK MODE
// ==================================

const themeToggle = document.getElementById("theme-toggle");


function applyTheme(theme) {

    if (theme === "dark") {

        document.body.classList.add("dark-mode");

        themeToggle.textContent = "☀️ Light Mode";

    } else {

        document.body.classList.remove("dark-mode");

        themeToggle.textContent = "🌙 Dark Mode";

    }

}


// Load saved theme
const savedTheme = getTheme();

applyTheme(savedTheme);


// Switch theme
themeToggle.addEventListener("click", function() {

    const newTheme = document.body.classList.contains("dark-mode")
        ? "light"
        : "dark";

    applyTheme(newTheme);

    saveTheme(newTheme);

});


// ==================================
// 9. START APPLICATION
// ==================================

initializeMenu();

displayOrders();