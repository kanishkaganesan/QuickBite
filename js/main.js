// ==================================
// IMPORT FUNCTIONS FROM MODULES
// ==================================

import { loadMenu, placeOrder } from "./api.js";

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


// ==================================
// GLOBAL VARIABLES
// ==================================

let menuItems = [];

let activeCategory = "All";

let pendingOrder = null;


// ==================================
// 1. LOAD MENU FROM SUPABASE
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
            "Unable to load menu. Please try again.";

        console.error("Menu loading error:", error);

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


// Live search with debounce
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


function showToast(message) {

    toast.textContent = message;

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
        food => Number(food.id) === itemId
    );

    if (!item) {
        return;
    }

    const foodSelect = document.getElementById("food-item");

    foodSelect.value = item.id;

    showToast("Item selected!");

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


function openModal() {

    confirmModal.style.display = "flex";

}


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

    const phone = document.getElementById("customer-phone").value.trim();

    const foodId = Number(
        document.getElementById("food-item").value
    );

    const quantity = Number(
        document.getElementById("quantity").value
    );


    // Validate customer name
    if (name.length < 3) {

        document.getElementById("customer-name").setCustomValidity(
            "Name must contain at least 3 characters."
        );

        orderForm.reportValidity();

        document.getElementById("customer-name").setCustomValidity("");

        return;

    }


    // Validate phone number
    if (!/^[0-9]{10}$/.test(phone)) {

        document.getElementById("customer-phone").setCustomValidity(
            "Enter a valid 10-digit phone number."
        );

        orderForm.reportValidity();

        document.getElementById("customer-phone").setCustomValidity("");

        return;

    }


    // Validate food selection
    if (!foodId) {

        document.getElementById("food-item").reportValidity();

        return;

    }


    // Validate quantity
    if (!Number.isInteger(quantity) || quantity < 1) {

        document.getElementById("quantity").reportValidity();

        return;

    }


    // Find selected food item
    const item = menuItems.find(
        food => Number(food.id) === foodId
    );

    if (!item) {

        showToast("Please select a valid food item.");

        return;

    }


    // Calculate total
    const total = calcTotal(Number(item.price), quantity);


    // Store order temporarily
    pendingOrder = {

        id: Date.now(),

        name: name,

        phone: phone,

        food: item.name,

        foodId: item.id,

        quantity: quantity,

        price: Number(item.price),

        total: total,

        date: new Date().toLocaleString()

    };


    // Open confirmation modal
    openModal();

});


// ==================================
// 9. CONFIRM ORDER AND SAVE TO SUPABASE
// ==================================

confirmOrderButton.addEventListener("click", async function() {

    if (!pendingOrder) {
        return;
    }

    const order = pendingOrder;

    // Prevent multiple submissions
    confirmOrderButton.disabled = true;

    confirmOrderButton.textContent = "Placing Order...";

    try {

        // Save order to Supabase
        await placeOrder({

            customer_name: order.name,

            phone: order.phone,

            items: [
                {
                    id: order.foodId,
                    name: order.food,
                    price: order.price,
                    quantity: order.quantity
                }
            ],

            total_amount: order.total

        });


        // Save recent order locally after successful submission
        const orders = getOrders();

        orders.push(order);

        saveOrders(orders);

        // Update recent orders section
        displayOrders();

        // Close modal
        hideModal();

        // Reset form
        orderForm.reset();

        // Show success notification
        showToast("Order placed successfully!");

        // Clear pending order
        pendingOrder = null;

    } catch (error) {

        console.error("Order confirmation failed:", error);

        showToast("Order failed! Please try again.");

    } finally {

        confirmOrderButton.disabled = false;

        confirmOrderButton.textContent = "Yes, Confirm Order";

    }

});


// ==================================
// 10. CLEAR RECENT ORDERS
// ==================================

document.getElementById("clear-orders")
    .addEventListener("click", function() {

        clearOrders();

        displayOrders();

        showToast("Recent orders cleared.");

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