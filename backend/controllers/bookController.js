const Book = require("../models/Book");

// ---------------- BOOK CRUD ----------------

// ADD BOOK
exports.addBook = async (req, res) => {
  try {
    const book = await Book.create(req.body);
    res.json(book);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// GET ALL BOOKS
exports.getBooks = async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET SINGLE BOOK
exports.getSingleBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate("comments.user", "name");

    if (!book)
      return res.status(404).json({ message: "Book not found" });

    res.json(book);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE BOOK
exports.updateBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!book)
      return res.status(404).json({ message: "Book not found" });

    res.json(book);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// DELETE BOOK
exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book)
      return res.status(404).json({ message: "Book not found" });

    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ---------------- COMMENTS ----------------

// ADD COMMENT
exports.addComment = async (req, res) => {
  try {
    const book = await Book.findById(req.params.bookId);

    if (!book)
      return res.status(404).json({ message: "Book not found" });

    book.comments.push({
      user: req.user.id,
      text: req.body.text
    });

    await book.save();
    res.json(book.comments.at(-1));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// EDIT COMMENT
exports.editComment = async (req, res) => {
  try {
    const book = await Book.findById(req.params.bookId);
    if (!book)
      return res.status(404).json({ message: "Book not found" });

    const comment = book.comments.id(req.params.commentId);
    if (!comment)
      return res.status(404).json({ message: "Comment not found" });

    if (
      comment.user.toString() !== req.user.id &&
      !req.user.isAdmin
    )
      return res.status(403).json({ message: "No permission" });

    comment.text = req.body.text;
    comment.edited = true;

    await book.save();
    res.json(comment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// DELETE COMMENT
exports.deleteComment = async (req, res) => {
  try {
    const book = await Book.findById(req.params.bookId);
    if (!book)
      return res.status(404).json({ message: "Book not found" });

    book.comments = book.comments.filter(
      c => c._id.toString() !== req.params.commentId
    );

    await book.save();
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
