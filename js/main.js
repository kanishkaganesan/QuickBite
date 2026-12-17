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


// Store menu items
let menuItems = [];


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

    } finally {

        loading.style.display = "none";
    }
}


// ==================================
// 2. CATEGORY FILTERS
// ==================================

const filters = document.getElementById("category-filters");

filters.addEventListener("click", function(event) {

    if (event.target.tagName === "BUTTON") {

        const category = event.target.textContent.trim();

        const filteredItems = category === "All"
            ? menuItems
            : menuItems.filter(item => item.category === category);

        displayMenu(filteredItems);
    }
});


// ==================================
// 3. BILL ESTIMATOR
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
// 4. DISPLAY RECENT ORDERS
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
// 5. PLACE ORDER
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

    const item = menuItems.find(food => food.id === foodId);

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
// 6. CLEAR ORDERS
// ==================================

document.getElementById("clear-orders")
    .addEventListener("click", function() {

        clearOrders();

        displayOrders();
    });


// ==================================
// 7. DARK MODE
// ==================================

const themeToggle = document.getElementById("theme-toggle");


// Apply selected theme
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


// Switch theme when button is clicked
themeToggle.addEventListener("click", function() {

    const newTheme = document.body.classList.contains("dark-mode")
        ? "light"
        : "dark";

    applyTheme(newTheme);

    saveTheme(newTheme);
});


// ==================================
// 8. START APPLICATION
// ==================================

initializeMenu();

displayOrders();