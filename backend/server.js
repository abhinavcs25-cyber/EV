const express = require("express");
const cors = require("cors");
const path = require("path");

const { stations, bookings } = require("./data/data");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/api", (req, res) => {
    res.json({ success: true, message: "EV ChargeHub API is running" });
});

app.get("/api/stations", (req, res) => {
    const { location, chargerType } = req.query;
    let result = [...stations];

    if (location) {
        result = result.filter(station =>
            station.location.toLowerCase().includes(location.toLowerCase())
        );
    }

    if (chargerType) {
        result = result.filter(station =>
            station.chargerType.toLowerCase() === chargerType.toLowerCase()
        );
    }

    res.status(200).json({ success: true, count: result.length, data: result });
});

app.get("/api/stations/:id", (req, res) => {
    const station = stations.find(s => s.id === Number(req.params.id));

    if (!station) {
        return res.status(404).json({
            success: false,
            message: "Charging station not found"
        });
    }

    res.status(200).json({ success: true, data: station });
});

app.post("/api/bookings", (req, res) => {
    const {
        userName, phone, vehicleNumber, vehicleType,
        stationId, date, timeSlot
    } = req.body;

    if (!userName || !phone || !vehicleNumber || !vehicleType ||
        !stationId || !date || !timeSlot) {
        return res.status(400).json({
            success: false,
            message: "All booking fields are required"
        });
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        return res.status(400).json({
            success: false,
            message: "Phone number must contain exactly 10 digits"
        });
    }

    const station = stations.find(s => s.id === Number(stationId));

    if (!station) {
        return res.status(404).json({
            success: false,
            message: "Charging station not found"
        });
    }

    const existingBooking = bookings.find(b =>
        b.stationId === Number(stationId) &&
        b.date === date &&
        b.timeSlot === timeSlot &&
        b.status === "Confirmed"
    );

    if (existingBooking) {
        return res.status(409).json({
            success: false,
            message: "This time slot is already booked at this station"
        });
    }

    if (station.availableSlots <= 0) {
        return res.status(409).json({
            success: false,
            message: "No charging slots available"
        });
    }

    const newBooking = {
        id: bookings.length === 0 ? 1 : Math.max(...bookings.map(b => b.id)) + 1,
        userName,
        phone,
        vehicleNumber,
        vehicleType,
        stationId: Number(stationId),
        date,
        timeSlot,
        status: "Confirmed",
        createdAt: new Date().toISOString()
    };

    bookings.push(newBooking);
    station.availableSlots--;

    res.status(201).json({
        success: true,
        message: "Booking created successfully",
        data: newBooking
    });
});

app.get("/api/bookings", (req, res) => {
    res.status(200).json({
        success: true,
        count: bookings.length,
        data: bookings
    });
});

app.get("/api/bookings/:id", (req, res) => {
    const booking = bookings.find(b => b.id === Number(req.params.id));

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Booking not found"
        });
    }

    res.status(200).json({ success: true, data: booking });
});

app.put("/api/bookings/:id", (req, res) => {
    const booking = bookings.find(b => b.id === Number(req.params.id));

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Booking not found"
        });
    }

    const {
        userName, phone, vehicleNumber, vehicleType, date, timeSlot
    } = req.body;

    if (phone && !/^[0-9]{10}$/.test(phone)) {
        return res.status(400).json({
            success: false,
            message: "Phone number must contain exactly 10 digits"
        });
    }

    const newDate = date || booking.date;
    const newTimeSlot = timeSlot || booking.timeSlot;

    const conflict = bookings.find(b =>
        b.id !== booking.id &&
        b.stationId === booking.stationId &&
        b.date === newDate &&
        b.timeSlot === newTimeSlot &&
        b.status === "Confirmed"
    );

    if (conflict) {
        return res.status(409).json({
            success: false,
            message: "This time slot is already booked"
        });
    }

    if (userName) booking.userName = userName;
    if (phone) booking.phone = phone;
    if (vehicleNumber) booking.vehicleNumber = vehicleNumber;
    if (vehicleType) booking.vehicleType = vehicleType;
    booking.date = newDate;
    booking.timeSlot = newTimeSlot;

    res.status(200).json({
        success: true,
        message: "Booking updated successfully",
        data: booking
    });
});

app.delete("/api/bookings/:id", (req, res) => {
    const index = bookings.findIndex(b => b.id === Number(req.params.id));

    if (index === -1) {
        return res.status(404).json({
            success: false,
            message: "Booking not found"
        });
    }

    const booking = bookings[index];
    const station = stations.find(s => s.id === booking.stationId);

    if (station && station.availableSlots < station.totalSlots) {
        station.availableSlots++;
    }

    bookings.splice(index, 1);

    res.status(200).json({
        success: true,
        message: "Booking cancelled successfully"
    });
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });
});

app.listen(PORT, () => {
    console.log(`EV ChargeHub server running at http://localhost:${PORT}`);
});
