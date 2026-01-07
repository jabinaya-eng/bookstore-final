const User = require("../models/User");
const Book = require("../models/Book");
const Rental = require("../models/Rental");

/* ================= PROFILE ================= */
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("likedBooks");

    const rentals = await Rental.find({
      userId: req.user.id,
      status: { $in: ["approved", "requested"] }
    }).populate("bookId");

    res.json({ user, rentals });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch profile" });
  }
};

/* ================= UPDATE PROFILE ================= */
exports.updateProfile = async (req, res) => {
  try {
    const { name, email, phone, place, education } = req.body;

    // Check if email is already used by another user
    const emailExists = await User.findOne({ email, _id: { $ne: req.user.id } });
    if (emailExists) return res.status(400).json({ message: "Email already in use" });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.name = name;
    user.email = email;
    user.phone = phone;
    user.place = place;
    user.education = education;

    await user.save();

    res.json({ message: "Profile updated successfully", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update profile" });
  }
};

/* ================= LIKE ================= */
exports.toggleLike = async (req, res) => {
  try {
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
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to toggle like" });
  }
};

/* ================= RENT ================= */
exports.requestRent = async (req, res) => {
  try {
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
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to request rent" });
  }
};

/* ================= RETURN ================= */
exports.returnBook = async (req, res) => {
  try {
    const rental = await Rental.findOne({
      userId: req.user.id,
      bookId: req.params.bookId,
      status: "approved"
    });

    if (!rental) return res.status(404).json({ message: "Not rented" });

    rental.status = "returned";
    rental.returnedAt = new Date();
    await rental.save();

    const book = await Book.findById(rental.bookId);
    book.stock++;
    await book.save();

    res.json({ returned: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to return book" });
  }
};
