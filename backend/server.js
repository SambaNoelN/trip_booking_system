
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();


const tripRoutes = require("./routes/tripRoutes");
const bookingRoutes = require("./routes/bookingRoutes");


app.use(cors());
app.use(express.json());


app.get("/", (req, res) => {
    res.status(200).json({
        message: "Trip Booking System API is running!"
    });
});


const pool = require("./config/database");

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


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
