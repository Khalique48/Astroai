require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const chatRoutes = require("./routes/chat");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "Mission Control Online",
    timestamp: new Date().toISOString(),
    mongodb:
      mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
  });
});

// Routes
app.use("/api/chat", chatRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

// Connect to MongoDB then start server
const startServer = async () => {
  try {
    const mongoUri =
      process.env.MONGODB_URI || "mongodb://localhost:27017/astroai";
    await mongoose.connect(mongoUri);
    console.log("✅ MongoDB connected:", mongoUri);

    app.listen(PORT, () => {
      console.log(`🚀 AstroAI Mission Control running on port ${PORT}`);
      console.log(`🌌 Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error("❌ Failed to connect to MongoDB:", error.message);
    console.log("⚠️  Starting server without MongoDB (history disabled)...");

    app.listen(PORT, () => {
      console.log(`🚀 AstroAI running on port ${PORT} (no DB)`);
    });
  }
};

startServer();
