const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/books", require("./routes/bookRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/rentals", require("./routes/rentalRoutes")); // ADMIN RENTALS

// ⭐ ACTIVATE AUTOMATIC EMAIL REMINDER SYSTEM
require("./cron/rentalReminder");

app.get("/", (req, res) => res.send("Bookstore API Running"));

app.listen(process.env.PORT, () =>
  console.log(`🚀 Server running on port ${process.env.PORT}`)
);