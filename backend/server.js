const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const productRoutes = require("./routes/productRoutes");

// Load environment variables from .env file
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors()); // Allows React frontend to communicate with this backend
app.use(express.json()); // Allows Express to read JSON data sent in req.body

// Health check route (quick test to see if server is alive)
app.get("/", (req, res) => {
  res.json({ message: "StockMate API is running smoothly!" });
});

// Product API routes
app.use("/api/products", productRoutes);

// Global 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ message: "API route not found" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});