
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const app = express();

const tripRoutes = require("./routes/tripRoutes");
const bookingRoutes = require("./routes/bookRoutes");
const pool = require("./config/database");

app.use(cors());
app.use(express.json());

app.get("/api/health/db", async (req, res) => {
    try {
        await pool.query("SELECT 1");
        res.status(200).json({
            success: true,
            message: "MySQL database connected successfully!"
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message: "Database connection failed."
        });
    }
});

app.use("/api/trips", tripRoutes);
app.use("/api/bookings", bookingRoutes);

app.use(express.static(path.join(__dirname, "..", "frontend")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "index.html"));
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Endpoint not found."
    });
});

app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && "body" in error) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body."
        });
    }

    console.error("Server error:", error);
    return res.status(500).json({
        success: false,
        message: "Internal server error."
    });
});

const PORT = process.env.PORT || 3000;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

module.exports = app;
