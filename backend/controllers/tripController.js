
const pool = require("../config/database");


const getAllTrips = async (req, res) => {
    try {
        const [trips] = await pool.query(
            `SELECT
                id,
                destination,
                departure_location,
                departure_date,
                price,
                total_seats,
                available_seats,
                description
             FROM trips
             ORDER BY departure_date ASC`
        );

        res.status(200).json({
            success: true,
            count: trips.length,
            data: trips
        });

    } catch (error) {
        console.error("Error fetching trips:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve trips."
        });
    }
};


const getTripById = async (req, res) => {
    try {
        const tripId = Number(req.params.id);

        // Validate trip ID
        if (!Number.isInteger(tripId) || tripId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid trip ID."
            });
        }

        // Find trip in database
        const [trips] = await pool.execute(
            `SELECT
                id,
                destination,
                departure_location,
                departure_date,
                price,
                total_seats,
                available_seats,
                description
             FROM trips
             WHERE id = ?`,
            [tripId]
        );

        // Check whether trip exists
        if (trips.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Trip not found."
            });
        }

        res.status(200).json({
            success: true,
            data: trips[0]
        });

    } catch (error) {
        console.error("Error fetching trip:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve trip."
        });
    }
};

module.exports = {
    getAllTrips,
    getTripById
};