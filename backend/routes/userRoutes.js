const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const {
  getProfile,
  updateProfile,
  toggleLike,
  requestRent,
  returnBook
} = require("../controllers/userController");

// Get user profile
router.get("/profile", auth, getProfile);

// Update profile
router.put("/profile", auth, updateProfile);

// Like/unlike a book
router.post("/like/:bookId", auth, toggleLike);

// Rent a book
router.post("/rent/:bookId", auth, requestRent);

// Return a book
router.post("/return/:bookId", auth, returnBook);

module.exports = router;
