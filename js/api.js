// ==================================
// IMPORT SUPABASE
// ==================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";


// ==================================
// SUPABASE CONFIGURATION
// ==================================

const SUPABASE_URL = "https://peumoqmrairvuovftgej.supabase.co";

const SUPABASE_KEY = "sb_publishable_La9gm00PmRvJgM16l_zCcw_ByqZU7Da";


// Create Supabase Client
export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


// ==================================
// FETCH MENU DATA
// ==================================

export async function loadMenu() {

    try {

        const { data, error } = await supabase
            .from("menu_items")
            .select("*")
            .order("id");

        if (error) {
            throw error;
        }

        return data;

    } catch (error) {

        console.error("Menu loading error:", error);

        throw error;
    }
}


// ==================================
// SAVE CUSTOMER ORDER
// ==================================

export async function placeOrder(orderDetails) {

    try {

        const { error } = await supabase
            .from("orders")
            .insert([
                {
                    customer_name: orderDetails.customer_name,
                    phone: orderDetails.phone,
                    items: orderDetails.items,
                    total_amount: orderDetails.total_amount
                }
            ]);

        if (error) {
            throw error;
        }

        console.log("Order saved successfully!");

        return true;

    } catch (error) {

        console.error("Order submission error:", error);

        throw error;
    }
}