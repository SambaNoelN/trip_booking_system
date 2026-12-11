
const pool = require("../config/database");

const createBooking = async (req, res) => {
    let connection;

    try {
        const {
            trip_id,
            customer_name,
            customer_email,
            seats
        } = req.body;

        // 1. Validate input
        const validTripId =
            Number.isSafeInteger(trip_id) && trip_id > 0;

        const validSeats =
            Number.isSafeInteger(seats) && seats > 0;

        const validName =
            typeof customer_name === "string" &&
            customer_name.trim().length >= 2 &&
            customer_name.trim().length <= 100;

        const validEmail =
            typeof customer_email === "string" &&
            customer_email.length <= 150 &&
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer_email);

        if (
            !validTripId ||
            !validSeats ||
            !validName ||
            !validEmail
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking information."
            });
        }

        // 2. Get a database connection
        connection = await pool.getConnection();

        // 3. Start transaction
        await connection.beginTransaction();

        // 4. Lock the selected trip row
        const [trips] = await connection.execute(
            `SELECT id, price, available_seats
             FROM trips
             WHERE id = ?
             FOR UPDATE`,
            [trip_id]
        );

        // 5. Check if trip exists
        if (trips.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Trip not found."
            });
        }

        const trip = trips[0];

        // 6. Check seat availability
        if (seats > trip.available_seats) {
            await connection.rollback();

            return res.status(409).json({
                success: false,
                message: "Not enough seats available.",
                available_seats: trip.available_seats
            });
        }

        // 7. Calculate total price
        const totalPrice = (
            Number(trip.price) * seats
        ).toFixed(2);

        // 8. Insert booking
        const [bookingResult] = await connection.execute(
            `INSERT INTO bookings
                (trip_id, customer_name, customer_email, seats, total_price)
             VALUES (?, ?, ?, ?, ?)`,
            [
                trip_id,
                customer_name.trim(),
                customer_email.trim().toLowerCase(),
                seats,
                totalPrice
            ]
        );

        // 9. Reduce available seats
        await connection.execute(
            `UPDATE trips
             SET available_seats = available_seats - ?
             WHERE id = ?`,
            [seats, trip_id]
        );

        // 10. Commit transaction
        await connection.commit();

        // 11. Return successful response
        return res.status(201).json({
            success: true,
            message: "Booking created successfully!",
            data: {
                booking_id: bookingResult.insertId,
                trip_id,
                customer_name: customer_name.trim(),
                customer_email: customer_email.trim().toLowerCase(),
                seats,
                total_price: totalPrice
            }
        });

    } catch (error) {
        // Roll back if something goes wrong
        if (connection) {
            await connection.rollback();
        }

        console.error("Booking error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to create booking."
        });

    } finally {
        // Always release the connection
        if (connection) {
            connection.release();
        }
    }
};

module.exports = {
    createBooking
};
