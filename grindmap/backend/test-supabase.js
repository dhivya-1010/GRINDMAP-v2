
import { supabaseAdmin } from "./src/config/supabase.js";

async function testConnection() {
    try {
        const { data, error } = await supabaseAdmin
            .from("profiles")
            .select("*")
            .limit(1);

        if (error) {
            console.log("Supabase responded, but query failed:", error.message);
            return;
        }

        console.log("Supabase connection successful!");
        console.log("Profiles:", data);
    } catch (err) {
        console.error("Connection failed:", err.message);
    }
}

testConnection();
