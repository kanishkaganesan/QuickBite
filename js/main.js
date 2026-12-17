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

let activeCategory = "All";

let pendingOrder = null;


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


function renderFilteredMenu() {

    const searchText = searchInput.value.toLowerCase().trim();

    let filteredItems = activeCategory === "All"
        ? menuItems
        : menuItems.filter(
            item => item.category === activeCategory
        );

    filteredItems = filteredItems.filter(
        item => item.name.toLowerCase().includes(searchText)
    );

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


// Category filtering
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
// 3. TOAST NOTIFICATION
// ==================================

const toast = document.getElementById("toast");

let toastTimeout;


function showToast() {

    toast.classList.add("show");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(function() {

        toast.classList.remove("show");

    }, 3000);

}


// ==================================
// 4. ORDER THIS BUTTON
// ==================================

const menuContainer = document.getElementById("menu-container");

menuContainer.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-id]");

    if (!button || !menuContainer.contains(button)) {
        return;
    }

    const itemId = Number(button.dataset.id);

    const item = menuItems.find(
        food => food.id === itemId
    );

    if (!item) {
        return;
    }

    const foodSelect = document.getElementById("food-item");

    foodSelect.value = item.id;

    // Show toast notification
    toast.textContent = "Added to cart!";

    showToast();

    // Scroll to order form
    document.getElementById("order").scrollIntoView({
        behavior: "smooth"
    });

});


// ==================================
// 5. BILL ESTIMATOR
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
// 6. DISPLAY RECENT ORDERS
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
// 7. CONFIRMATION MODAL
// ==================================

const orderForm = document.getElementById("order-form");

const confirmModal = document.getElementById("confirm-modal");

const closeModal = document.getElementById("close-modal");

const confirmOrderButton = document.getElementById("confirm-order");

const cancelOrderButton = document.getElementById("cancel-order");


// Open modal
function openModal() {

    confirmModal.style.display = "flex";

}


// Close modal
function hideModal() {

    confirmModal.style.display = "none";

}


// Close button
closeModal.addEventListener("click", function() {

    hideModal();

    pendingOrder = null;

});


// Cancel button
cancelOrderButton.addEventListener("click", function() {

    hideModal();

    pendingOrder = null;

});


// Close when clicking outside modal
confirmModal.addEventListener("click", function(event) {

    if (event.target === confirmModal) {

        hideModal();

        pendingOrder = null;
    }

});


// Close modal using Escape key
document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {

        hideModal();

        pendingOrder = null;
    }

});


// ==================================
// 8. PLACE ORDER
// ==================================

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


    // Store order temporarily
    pendingOrder = {

        id: Date.now(),

        name: name,

        food: item.name,

        quantity: quantity,

        total: total,

        date: new Date().toLocaleString()

    };


    // Open confirmation modal
    openModal();

});


// ==================================
// 9. CONFIRM ORDER
// ==================================

confirmOrderButton.addEventListener("click", function() {

    if (!pendingOrder) {
        return;
    }

    const orders = getOrders();

    orders.push(pendingOrder);

    saveOrders(orders);

    displayOrders();

    // Close modal
    hideModal();

    // Reset form
    orderForm.reset();

    // Show toast notification
    toast.textContent = "Added to cart!";

    showToast();

    // Clear temporary order
    pendingOrder = null;

});


// ==================================
// 10. CLEAR ORDERS
// ==================================

document.getElementById("clear-orders")
    .addEventListener("click", function() {

        clearOrders();

        displayOrders();

    });


// ==================================
// 11. DARK MODE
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
// 12. START APPLICATION
// ==================================

initializeMenu();

displayOrders();