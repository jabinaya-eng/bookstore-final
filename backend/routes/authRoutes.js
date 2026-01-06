const router = require("express").Router();
const { register, login } = require("../controllers/authController");
const auth = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");
const User = require("../models/User");

// Public
router.post("/register", register);
router.post("/login", login);

// ================= ADMIN USER MANAGEMENT =================

// Get all users
router.get("/users", auth, admin, async (req,res)=>{
  const users = await User.find({ isAdmin:false }).select("-password");
  res.json(users);
});

// Block user
router.put("/block/:id", auth, admin, async(req,res)=>{
  await User.findByIdAndUpdate(req.params.id,{blocked:true});
  res.json({message:"Blocked"});
});

// Unblock user
router.put("/unblock/:id", auth, admin, async(req,res)=>{
  await User.findByIdAndUpdate(req.params.id,{blocked:false});
  res.json({message:"Unblocked"});
});

// Delete user
router.delete("/user/:id", auth, admin, async(req,res)=>{
  await User.findByIdAndDelete(req.params.id);
  res.json({message:"Deleted"});
});

module.exports = router;