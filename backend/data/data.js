const stations = [
    {
        id: 1,
        name: "Sahyadri EV Station",
        location: "Mangalore",
        address: "Sahyadri Campus, Mangalore, Karnataka",
        chargerType: "DC Fast Charging",
        totalSlots: 4,
        availableSlots: 4,
        pricePerUnit: 12,
        operatingHours: "24/7",
        status: "Available"
    },
    {
        id: 2,
        name: "Mangalore Green Charge",
        location: "Mangalore",
        address: "Kottara, Mangalore, Karnataka",
        chargerType: "AC Charging",
        totalSlots: 6,
        availableSlots: 6,
        pricePerUnit: 9,
        operatingHours: "6:00 AM - 11:00 PM",
        status: "Available"
    },
    {
        id: 3,
        name: "Coastal EV Hub",
        location: "Udupi",
        address: "NH 66, Udupi, Karnataka",
        chargerType: "DC Fast Charging",
        totalSlots: 5,
        availableSlots: 5,
        pricePerUnit: 14,
        operatingHours: "24/7",
        status: "Available"
    },
    {
        id: 4,
        name: "Green Mobility Hub",
        location: "Mangalore",
        address: "Hampankatta, Mangalore, Karnataka",
        chargerType: "DC Fast Charging",
        totalSlots: 8,
        availableSlots: 8,
        pricePerUnit: 13,
        operatingHours: "24/7",
        status: "Available"
    }
];

const bookings = [];

module.exports = { stations, bookings };
