const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");
const {
  addBook,
  getBooks,
  getSingleBook,
  updateBook,
  deleteBook,
  addComment,
  editComment,
  deleteComment
} = require("../controllers/bookController");

// ---------------- BOOK ROUTES ----------------

// Get all books
router.get("/", getBooks);

// Get single book
router.get("/:id", getSingleBook);

// Admin-only book management
router.post("/", auth, admin, addBook);
router.put("/:id", auth, admin, updateBook);
router.delete("/:id", auth, admin, deleteBook);

// ---------------- COMMENT ROUTES ----------------

// Add comment
router.post("/comment/:bookId", auth, addComment);

// Edit comment
router.put("/comment/:bookId/:commentId", auth, editComment);

// Delete comment
router.delete("/comment/:bookId/:commentId", auth, deleteComment);

module.exports = router;
