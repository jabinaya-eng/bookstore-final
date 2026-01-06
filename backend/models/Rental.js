const mongoose = require("mongoose");

const rentalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: "Book" },

  status: { type: String, enum:["requested","approved","rejected","returned"], default:"requested" },

  requestedAt: { type: Date, default: Date.now },
  approvedAt: Date,
  returnedAt: Date,
  dueDate: Date
},{timestamps:true});

module.exports = mongoose.model("Rental", rentalSchema);
