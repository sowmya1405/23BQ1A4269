require("dotenv").config();

const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.json({
    message: "Campus Connect API is running successfully!"
  });
});

// Authentication APIs
app.use("/api/auth", authRoutes);

// Notification APIs
app.use("/api/notifications", notificationRoutes);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Campus Connect API running on port ${PORT}`);
});