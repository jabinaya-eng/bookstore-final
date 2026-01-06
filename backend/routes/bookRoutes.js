const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");
const {
  addBook, getBooks, getSingleBook, updateBook, deleteBook,
  addComment, editComment, deleteComment
} = require("../controllers/bookController");

router.get("/", getBooks);
router.get("/:id", getSingleBook);
router.post("/", auth, admin, addBook);
router.put("/:id", auth, admin, updateBook);
router.delete("/:id", auth, admin, deleteBook);

// COMMENTS
router.post("/comment/:bookId", auth, addComment);
router.put("/comment/:bookId/:commentId", auth, editComment);
router.delete("/comment/:bookId/:commentId", auth, deleteComment);

module.exports = router;