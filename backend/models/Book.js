const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  text: String,
  edited: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const bookSchema = new mongoose.Schema(
  {
    title: String,
    author: String,
    image: String,
    description: String,
    genre: String,
    category: String,
    isbn: String,
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    comments: [commentSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Book", bookSchema);
