const User = require("../models/User");
const Book = require("../models/Book");
const Rental = require("../models/Rental");

/* ================= PROFILE ================= */
exports.getProfile = async (req, res) => {
  const user = await User.findById(req.user.id).populate("likedBooks");

  const rentals = await Rental.find({
    userId: req.user.id,
    status: { $in: ["approved", "requested"] }
  }).populate("bookId");

  res.json({ user, rentals });
};

/* ================= LIKE ================= */
exports.toggleLike = async (req, res) => {
  const book = await Book.findById(req.params.bookId);
  const user = await User.findById(req.user.id);

  const liked = book.likes.includes(req.user.id);

  if (liked) {
    book.likes.pull(req.user.id);
    user.likedBooks.pull(book._id);
  } else {
    book.likes.push(req.user.id);
    user.likedBooks.push(book._id);
  }

  await book.save();
  await user.save();

  res.json({ liked: !liked });
};

/* ================= RENT ================= */
exports.requestRent = async (req, res) => {
  const exists = await Rental.findOne({
    userId: req.user.id,
    bookId: req.params.bookId,
    status: { $in: ["requested", "approved"] }
  });

  if (exists)
    return res.status(400).json({ message: "You already rented/requested this book." });

  const book = await Book.findById(req.params.bookId);
  if (book.stock <= 0)
    return res.status(400).json({ message: "Out of stock." });

  book.stock--;
  await book.save();

  await Rental.create({ userId: req.user.id, bookId: req.params.bookId });

  res.json({ requested: true });
};

/* ================= RETURN ================= */
exports.returnBook = async (req, res) => {
  const rental = await Rental.findOne({
    userId: req.user.id,
    bookId: req.params.bookId,
    status: "approved"
  });

  if (!rental) return res.status(404).json({ message: "Not rented" });

  rental.status = "returned";
  rental.returnedAt = new Date();
  await rental.save();

  const book = await Book.findById(req.params.bookId);
  book.stock++;
  await book.save();

  res.json({ returned: true });
};
