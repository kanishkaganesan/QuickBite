// ==================================
// DISPLAY MENU CARDS
// ==================================

export function displayMenu(items) {

    const menuContainer = document.getElementById("menu-container");

    menuContainer.innerHTML = items.map(
        ({ id, name, category, price, image }) => `

            <article class="menu-card" data-id="${id}">

                <img src="${image}" alt="${name}">

                <h3>
                    <a href="details.html?id=${encodeURIComponent(id)}">
                        ${name}
                    </a>
                </h3>

                <p>${category}</p>

                <h4>₹${price}</h4>

                <button
                    type="button"
                    class="select-item"
                    data-id="${id}"
                >
                    Order This
                </button>

            </article>

        `
    ).join("");

}


// ==================================
// UPDATE FOOD SELECTION DROPDOWN
// ==================================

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