


CREATE DATABASE IF NOT EXISTS trip_booking_db;

USE trip_booking_db;



CREATE TABLE IF NOT EXISTS trips (
    id INT AUTO_INCREMENT PRIMARY KEY,

    destination VARCHAR(100) NOT NULL,

    departure_location VARCHAR(100) NOT NULL,

    departure_date DATETIME NOT NULL,

    price DECIMAL(10, 2) NOT NULL,

    total_seats INT NOT NULL,

    available_seats INT NOT NULL,

    description TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_trip_price
        CHECK (price >= 0),

    CONSTRAINT chk_trip_seats
        CHECK (
            total_seats > 0
            AND available_seats >= 0
            AND available_seats <= total_seats
        )
);



CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,

    trip_id INT NOT NULL,

    customer_name VARCHAR(100) NOT NULL,

    customer_email VARCHAR(150) NOT NULL,

    seats INT NOT NULL,

    total_price DECIMAL(10, 2) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_booking_seats
        CHECK (seats > 0),

    CONSTRAINT chk_booking_price
        CHECK (total_price >= 0),

    CONSTRAINT fk_booking_trip
        FOREIGN KEY (trip_id)
        REFERENCES trips(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);



INSERT INTO trips (
    destination,
    departure_location,
    departure_date,
    price,
    total_seats,
    available_seats,
    description
)
VALUES
(
    'Douala',
    'Bamenda',
    '2027-01-15 07:00:00',
    12000,
    20,
    20,
    'Comfortable bus trip from Bamenda to Douala.'
),
(
    'Yaounde',
    'Bamenda',
    '2027-01-16 08:00:00',
    15000,
    25,
    25,
    'Direct trip from Bamenda to Yaounde.'
),
(
    'Bafoussam',
    'Douala',
    '2027-01-17 06:30:00',
    8000,
    15,
    15,
    'Affordable trip from Douala to Bafoussam.'
),
(
    'Limbe',
    'Bamenda',
    '2027-01-18 09:00:00',
    18000,
    18,
    18,
    'Explore Limbe with our comfortable transport service.'
);
