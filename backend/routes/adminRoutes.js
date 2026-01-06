const router = require("express").Router();
const User = require("../models/User");
const Rental = require("../models/Rental");
const Book = require("../models/Book");
const auth = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

// USERS (existing)
router.get("/users", auth, admin, async(req,res)=>{
 const users = await User.find({isAdmin:false});
 res.json(users);
});

router.put("/block/:id", auth, admin, async(req,res)=>{
 await User.findByIdAndUpdate(req.params.id,{blocked:true});
 res.json({ok:true});
});

router.put("/unblock/:id", auth, admin, async(req,res)=>{
 await User.findByIdAndUpdate(req.params.id,{blocked:false});
 res.json({ok:true});
});

router.delete("/:id", auth, admin, async(req,res)=>{
 await User.findByIdAndDelete(req.params.id);
 res.json({ok:true});
});

/* ---------------- RENTAL MANAGEMENT ---------------- */

// 1. Get ALL rentals with user & book
router.get("/rentals", auth, admin, async(req,res)=>{
 const rentals = await Rental.find().populate("userId").populate("bookId");
 res.json(rentals);
});

// 2. Force return rental
router.put("/rentals/return/:id", auth, admin, async(req,res)=>{
 const rental = await Rental.findById(req.params.id);
 if(!rental) return res.status(404).json({message:"Rental not found"});

 if(!rental.returned){
   rental.returned = true;
   await rental.save();

   // increase stock
   await Book.findByIdAndUpdate(rental.bookId, {$inc:{stock:1}});
 }

 res.json({message:"Book returned"});
});

// 3. Delete rental completely
router.delete("/rentals/:id", auth, admin, async(req,res)=>{
 const rental = await Rental.findById(req.params.id);
 if(rental && !rental.returned){
   await Book.findByIdAndUpdate(rental.bookId, {$inc:{stock:1}});
 }
 await Rental.findByIdAndDelete(req.params.id);
 res.json({message:"Rental removed"});
});

module.exports = router;