const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const { getProfile, toggleLike, requestRent, returnBook } = require("../controllers/userController");

router.get("/profile", auth, getProfile);
router.post("/like/:bookId", auth, toggleLike);
router.post("/rent/:bookId", auth, requestRent);
router.post("/return/:bookId", auth, returnBook);

module.exports = router;
