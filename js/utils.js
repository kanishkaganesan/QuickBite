// Calculate total bill
export function calcTotal(price, quantity) {
    return price * quantity;
}


// Save orders in localStorage
export function saveOrders(orders) {
    localStorage.setItem(
        "quickbiteOrders",
        JSON.stringify(orders)
    );
}


// Retrieve saved orders
export function getOrders() {
    try {
        return JSON.parse(
            localStorage.getItem("quickbiteOrders")
        ) || [];

    } catch (error) {
        console.error("Unable to retrieve orders:", error);
        return [];
    }
}


// Clear saved orders
export function clearOrders() {
    localStorage.removeItem("quickbiteOrders");
}


// Get saved theme from localStorage
export function getTheme() {
    return localStorage.getItem("quickbiteTheme") || "light";
}


// Save selected theme in localStorage
export function saveTheme(theme) {
    localStorage.setItem("quickbiteTheme", theme);
}