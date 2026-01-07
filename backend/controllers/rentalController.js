const Rental = require("../models/Rental");

// ADMIN: GET ALL RENTALS
exports.getAll = async (req, res) => {
  const rentals = await Rental.find()
    .populate("userId", "name")
    .populate("bookId", "title");
  res.json(rentals);
};

// APPROVE REQUEST (NO STOCK)
exports.approve = async (req, res) => {
  const rental = await Rental.findById(req.params.id);

  if (!rental || rental.status !== "requested")
    return res.status(400).json({ message: "Invalid request" });

  rental.status = "approved";
  rental.approvedAt = new Date();
  rental.dueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  await rental.save();
  res.json({ ok: true });
};

// REJECT REQUEST
exports.reject = async (req, res) => {
  const rental = await Rental.findById(req.params.id);

  if (!rental || rental.status !== "requested")
    return res.status(400).json({ message: "Invalid request" });

  rental.status = "rejected";
  await rental.save();

  res.json({ ok: true });
};

// MARK RETURNED
exports.returnBook = async (req, res) => {
  const rental = await Rental.findById(req.params.id);

  if (!rental || rental.status !== "approved")
    return res.status(400).json({ message: "Invalid request" });

  rental.status = "returned";
  rental.returnedAt = new Date();

  await rental.save();
  res.json({ ok: true });
};

// ✅ CLEAR RENTAL HISTORY (ADMIN)
exports.clearHistory = async (req, res) => {
  await Rental.deleteMany({ status: { $ne: "requested" } });
  res.json({ message: "Rental history cleared" });
};
