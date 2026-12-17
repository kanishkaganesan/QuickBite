// ==================================
// IMPORT MENU DATA
// ==================================

import { loadMenu } from "./api.js";


// ==================================
// GET FOOD ID FROM URL
// ==================================

const urlParams = new URLSearchParams(window.location.search);

const foodId = urlParams.get("id");

const detailsContainer = document.getElementById("details-container");


// ==================================
// DISPLAY FOOD DETAILS
// ==================================

async function displayFoodDetails() {

    try {

        const menuItems = await loadMenu();

        // Find the selected food item
        const selectedItem = menuItems.find(
            item => String(item.id) === foodId
        );

        // Check whether the food item exists
        if (!selectedItem) {

            detailsContainer.innerHTML = `
                <h3>Item not found!</h3>
                <p>The requested food item does not exist.</p>
                <a href="index.html#menu">Back to Menu</a>
            `;

            return;
        }

        // Display selected food details
        detailsContainer.innerHTML = `

            <article class="menu-card">

                <img
                    src="${selectedItem.image}"
                    alt="${selectedItem.name}"
                >

                <h2>${selectedItem.name}</h2>

                <p>Category: ${selectedItem.category}</p>

                <h3>Price: ₹${selectedItem.price}</h3>

                <a href="index.html#menu">
                    Back to Menu
                </a>

            </article>

        `;

    } catch (error) {

        console.error("Error loading food details:", error);

        detailsContainer.textContent =
            "Unable to load food details.";

    }

}


// ==================================
// START DETAILS PAGE
// ==================================

displayFoodDetails();