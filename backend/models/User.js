const mongoose = require("mongoose");


const userSchema = new mongoose.Schema(
  {
    name: String,
    place: String,
    age: Number,
    education: String,
    phone: String,
    email: { type: String, unique: true },
    password: String,
    isAdmin: { type: Boolean, default: false },
    blocked: { type: Boolean, default: false },
    likedBooks: [{ type: mongoose.Schema.Types.ObjectId, ref: "Book" }]
  },
  { timestamps: true }
);


module.exports = mongoose.model("User", userSchema);
