// ========================================
// 1. GET HTML ELEMENTS
// ========================================

const menuContainer = document.getElementById("menu-container");
const loading = document.getElementById("loading");
const filters = document.getElementById("category-filters");

const foodSelect = document.getElementById("food-item");
const orderForm = document.getElementById("order-form");

const customerName = document.getElementById("customer-name");
const orderQuantity = document.getElementById("quantity");

const ordersContainer = document.getElementById("orders-container");
const clearOrdersButton = document.getElementById("clear-orders");

let menuItems = [];


// ========================================
// 2. LOAD MENU FROM JSON
// ========================================

async function loadMenu() {
    try {
        loading.style.display = "block";
        loading.textContent = "Loading menu...";

        const response = await fetch("./menu.json");

        if (!response.ok) {
            throw new Error("Unable to load menu");
        }

        menuItems = await response.json();

        displayMenu(menuItems);

        // Populate food dropdown
        updateFoodOptions();

    } catch (error) {
        menuContainer.textContent =
            "Sorry! Menu could not be loaded.";

        console.error("Menu loading error:", error);

    } finally {
        loading.style.display = "none";
    }
}


// ========================================
// 3. DISPLAY MENU CARDS
// ========================================

function displayMenu(items) {
    menuContainer.innerHTML = "";

    if (items.length === 0) {
        menuContainer.textContent = "No food items found.";
        return;
    }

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


// ========================================
// 4. CATEGORY FILTERS
// ========================================

filters.addEventListener("click", function(event) {

    if (event.target.tagName === "BUTTON") {

        const category = event.target.textContent.trim();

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


// ========================================
// 5. UPDATE FOOD DROPDOWN
// ========================================

function updateFoodOptions() {

    foodSelect.innerHTML =
        '<option value="">Select an item</option>';

    menuItems.forEach(item => {

        const option = document.createElement("option");

        option.value = item.id;

        option.textContent =
            `${item.name} - ₹${item.price}`;

        foodSelect.appendChild(option);
    });

    console.log("Food dropdown updated:", menuItems.length);
}


// ========================================
// 6. BILL CALCULATION
// ========================================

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


// ========================================
// 7. VALIDATION
// ========================================

function showError(input, message) {

    let error = input.nextElementSibling;

    if (!error || !error.classList.contains("field-error")) {

        error = document.createElement("small");

        error.className = "field-error";

        input.insertAdjacentElement("afterend", error);
    }

    error.textContent = message;
    error.style.color = "red";
}


function clearError(input) {

    const error = input.nextElementSibling;

    if (error && error.classList.contains("field-error")) {
        error.textContent = "";
    }
}


// ========================================
// 8. LOCAL STORAGE
// ========================================

function getOrders() {

    try {

        return JSON.parse(
            localStorage.getItem("quickbiteOrders")
        ) || [];

    } catch (error) {

        console.error("Storage error:", error);

        return [];
    }
}


// ========================================
// 9. DISPLAY RECENT ORDERS
// ========================================

function displayOrders() {

    const orders = getOrders();

    ordersContainer.innerHTML = "";

    if (orders.length === 0) {

        ordersContainer.textContent = "No orders yet.";

        return;
    }

    orders.forEach(order => {

        const orderCard = document.createElement("article");

        orderCard.className = "order-card";

        const details = document.createElement("p");

        details.textContent =
            `${order.name} ordered ${order.food} x ${order.quantity} — ₹${order.total}`;

        const date = document.createElement("small");

        date.textContent = order.date;

        orderCard.appendChild(details);
        orderCard.appendChild(date);

        ordersContainer.appendChild(orderCard);
    });
}


// ========================================
// 10. PLACE ORDER
// ========================================

orderForm.addEventListener("submit", function(event) {

    event.preventDefault();

    clearError(customerName);
    clearError(foodSelect);
    clearError(orderQuantity);

    const name = customerName.value.trim();

    const selectedFood = Number(foodSelect.value);

    const quantity = Number(orderQuantity.value);

    let valid = true;


    // Validate customer name

    if (name.length < 3) {

        showError(
            customerName,
            "Name must contain at least 3 characters."
        );

        valid = false;
    }


    // Validate food selection

    if (!foodSelect.value) {

        showError(
            foodSelect,
            "Please select a food item."
        );

        valid = false;
    }


    // Validate quantity

    if (!Number.isInteger(quantity) || quantity < 1) {

        showError(
            orderQuantity,
            "Quantity must be at least 1."
        );

        valid = false;
    }


    if (!valid) {
        return;
    }


    // Find selected food

    const item = menuItems.find(food =>
        Number(food.id) === selectedFood
    );

    if (!item) {

        showError(
            foodSelect,
            "Please select a valid food item."
        );

        return;
    }


    // Calculate total

    const total = calcTotal(item.price, quantity);


    // Create new order

    const newOrder = {

        id: Date.now(),

        name: name,

        food: item.name,

        quantity: quantity,

        total: total,

        date: new Date().toLocaleString()
    };


    // Save order

    const orders = getOrders();

    orders.push(newOrder);

    try {

        localStorage.setItem(
            "quickbiteOrders",
            JSON.stringify(orders)
        );

    } catch (error) {

        console.error("Could not save order:", error);

        alert("Unable to save your order.");

        return;
    }


    // Update recent orders

    displayOrders();


    // Show success message

    let message = document.getElementById("order-message");

    if (!message) {

        message = document.createElement("p");

        message.id = "order-message";

        orderForm.appendChild(message);
    }

    message.textContent =
        `Order placed successfully! Total: ₹${total}`;

    message.style.color = "green";


    // Reset form

    orderForm.reset();
});


// ========================================
// 11. CLEAR ORDERS
// ========================================

clearOrdersButton.addEventListener("click", function() {

    localStorage.removeItem("quickbiteOrders");

    displayOrders();
});


// ========================================
// 12. INITIALIZE WEBSITE
// ========================================

displayOrders();

loadMenu();