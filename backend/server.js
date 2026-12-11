
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/database");

const app = express();

app.use(cors());
app.use(express.json());

// API welcome route
app.get("/", (req, res) => {
    res.json({
        message: "Trip Booking System API is running!"
    });
});

// Database connection test
app.get("/api/health/db", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT 1 AS result");

        res.status(200).json({
            success: true,
            message: "MySQL database connected successfully!",
            database: rows[0].result
        });

    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed."
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
