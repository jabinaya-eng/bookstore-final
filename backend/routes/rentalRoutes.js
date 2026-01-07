const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");
const {
  getAll,
  approve,
  reject,
  returnBook,
  clearHistory
} = require("../controllers/rentalController");

router.get("/", auth, admin, getAll);
router.put("/approve/:id", auth, admin, approve);
router.put("/reject/:id", auth, admin, reject);
router.put("/return/:id", auth, admin, returnBook);

// ✅ CLEAR HISTORY
router.delete("/clear-history", auth, admin, clearHistory);

module.exports = router;
