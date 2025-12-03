import { db } from "../config/db";
import { exit } from "node:process";

const clearData = async () => {
    // Function to clear data from the database for testing purposes
    try {
        await db.sync({ force: true });
        console.log('Database cleared successfully for testing.');
        exit(0);
    } catch {
        exit(1);
    }
}

if (process.argv[2] === '--clear') {
    clearData();
}