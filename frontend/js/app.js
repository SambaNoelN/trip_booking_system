
// ===================================
// 1. APPLICATION CONFIGURATION
// ===================================

const API_URL = "/api";

// ===================================
// 2. DOM ELEMENTS
// ===================================

const tripsContainer =
    document.getElementById("trips-container");

const tripStatus =
    document.getElementById("trip-status");

const searchForm =
    document.getElementById("search-form");

const destinationSearch =
    document.getElementById("destination-search");

const bookingForm =
    document.getElementById("booking-form");

const tripSelect =
    document.getElementById("trip-id");

const customerName =
    document.getElementById("customer-name");

const customerEmail =
    document.getElementById("customer-email");

const seatsInput =
    document.getElementById("seats");

const bookingStatus =
    document.getElementById("booking-status");

const bookingSubmit =
    document.getElementById("booking-submit");

// ===================================
// 3. APPLICATION STATE
// ===================================

let allTrips = [];


// ===================================
// 4. LOAD TRIPS FROM API
// ===================================

async function loadTrips() {

    tripStatus.textContent = "Loading trips...";
    tripsContainer.replaceChildren();

    try {

        const response = await fetch(`${API_URL}/trips`);

        if (!response.ok) {
            throw new Error("Unable to load trips.");
        }

        const result = await response.json();

        allTrips = result.data;

        displayTrips(allTrips);

        populateTripSelect(allTrips);

        if (allTrips.length === 0) {
            tripStatus.textContent =
                "No trips are currently available.";
        } else {
            tripStatus.textContent =
                `${allTrips.length} trips available.`;
        }

    } catch (error) {

        console.error("Trip loading error:", error);

        tripStatus.textContent =
            "Network error. Please check your connection and try again.";

    }
}


// ===================================
// 5. DISPLAY TRIPS
// ===================================

function displayTrips(trips) {

    tripsContainer.replaceChildren();

    trips.forEach(trip => {

        const card = document.createElement("article");
        card.className = "trip-card";

        const content = document.createElement("div");
        content.className = "trip-card-content";

        const title = document.createElement("h3");
        title.textContent =
            `${trip.departure_location} → ${trip.destination}`;

        const date = document.createElement("p");
        date.textContent =
            `Departure: ${new Date(trip.departure_date).toLocaleString()}`;

        const seats = document.createElement("p");
        seats.textContent =
            `Available seats: ${trip.available_seats}`;

        const description = document.createElement("p");
        description.textContent =
            trip.description || "No description available.";

        const price = document.createElement("p");
        price.className = "trip-price";

        price.textContent =
            `${Number(trip.price).toLocaleString()} FCFA per seat`;

        const button = document.createElement("button");
        button.className = "book-trip";
        button.type = "button";
        button.textContent = "Book This Trip";

        button.disabled = trip.available_seats < 1;

        button.addEventListener("click", () => {
            selectTrip(trip.id);
        });

        content.append(
            title,
            date,
            seats,
            description,
            price,
            button
        );

        card.appendChild(content);

        tripsContainer.appendChild(card);

    });
}



// ===================================
// 6. POPULATE TRIP DROPDOWN
// ===================================

function populateTripSelect(trips) {

    tripSelect.replaceChildren();

    const defaultOption = document.createElement("option");

    defaultOption.value = "";
    defaultOption.textContent = "Select a trip";

    tripSelect.appendChild(defaultOption);

    trips.forEach(trip => {

        const option = document.createElement("option");

        option.value = trip.id;

        option.textContent =
            `${trip.departure_location} → ${trip.destination}
             (${trip.available_seats} seats available)`;

        option.disabled = trip.available_seats < 1;

        tripSelect.appendChild(option);

    });

}



// ===================================
// 7. SELECT A TRIP
// ===================================

function selectTrip(tripId) {

    tripSelect.value = String(tripId);

    document.getElementById("booking").scrollIntoView({
        behavior: "smooth"
    });

    const selectedTrip = allTrips.find(
        trip => trip.id === Number(tripId)
    );

    seatsInput.max = selectedTrip
        ? selectedTrip.available_seats
        : "";

}

tripSelect.addEventListener("change", () => {
    const selectedTrip = allTrips.find(
        trip => trip.id === Number(tripSelect.value)
    );

    seatsInput.max = selectedTrip
        ? selectedTrip.available_seats
        : "";
});



// ===================================
// 8. SEARCH TRIPS
// ===================================

searchForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const destination =
        destinationSearch.value.trim().toLowerCase();

    const filteredTrips = allTrips.filter(trip =>
        trip.destination.toLowerCase().includes(destination)
    );

    displayTrips(filteredTrips);

    if (filteredTrips.length === 0) {
        tripStatus.textContent =
            "No trips found for this destination.";
    } else {
        tripStatus.textContent =
            `${filteredTrips.length} matching trip(s) found.`;
    }

});



// ===================================
// 9. SUBMIT BOOKING
// ===================================

bookingForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    bookingStatus.textContent = "";
    bookingStatus.className = "";

    const bookingData = {
        trip_id: Number(tripSelect.value),
        customer_name: customerName.value.trim(),
        customer_email: customerEmail.value.trim(),
        seats: Number(seatsInput.value)
    };

    if (
        !bookingData.trip_id ||
        bookingData.customer_name.length < 2 ||
        !Number.isInteger(bookingData.seats) ||
        bookingData.seats < 1
    ) {
        bookingStatus.textContent =
            "Please enter valid booking information.";

        bookingStatus.className = "error-message";
        return;
    }

    bookingSubmit.disabled = true;
    bookingSubmit.textContent = "Processing...";

    try {

        const response = await fetch(`${API_URL}/bookings`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(bookingData)

        });

        const result = await response.json();

        // SUCCESS
        if (response.status === 201) {

            bookingStatus.textContent =
                `${result.message} Booking ID: ${result.data.booking_id}. Total: ${Number(result.data.total_price).toLocaleString()} FCFA.`;

            bookingStatus.className = "success-message";

            bookingForm.reset();

            await loadTrips();

            return;
        }

        // INVALID DATA
        if (response.status === 400) {

            bookingStatus.textContent =
                result.message || "Invalid booking information.";

        }

        // TRIP NOT FOUND
        else if (response.status === 404) {

            bookingStatus.textContent =
                result.message || "Trip not found.";

        }

        // NOT ENOUGH SEATS
        else if (response.status === 409) {

            bookingStatus.textContent =
                `${result.message} Available seats: ${result.available_seats}.`;

            await loadTrips();

        }

        // OTHER SERVER ERRORS
        else {

            bookingStatus.textContent =
                result.message || "Something went wrong.";

        }

        bookingStatus.className = "error-message";

    } catch (error) {

        console.error("Booking error:", error);

        bookingStatus.textContent =
            "Network failure. Please check your connection and try again.";

        bookingStatus.className = "error-message";

    } finally {

        bookingSubmit.disabled = false;
        bookingSubmit.textContent = "Confirm Booking";

    }

});


// ===================================
// 10. INITIALIZE APPLICATION
// ===================================

loadTrips();
