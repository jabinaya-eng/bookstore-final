const Rental = require("../models/Rental");
const Book = require("../models/Book");

// ADMIN GET ALL
exports.getAll = async(req,res)=>{
  const rentals = await Rental.find()
    .populate("userId","name")
    .populate("bookId","title");
  res.json(rentals);
};

// APPROVE REQUEST
exports.approve = async(req,res)=>{
  const rental = await Rental.findById(req.params.id);
  if(!rental || rental.status!=="requested")
    return res.status(400).json({message:"Invalid"});

  const book = await Book.findById(rental.bookId);
  if(book.stock<=0) return res.status(400).json({message:"Out of stock"});

  rental.status="approved";
  rental.approvedAt=new Date();
  rental.dueDate=new Date(Date.now()+7*24*60*60*1000);
  await rental.save();

  book.stock--; await book.save();
  res.json({ok:true});
};

// REJECT
exports.reject = async(req,res)=>{
  const rental = await Rental.findById(req.params.id);
  if(!rental || rental.status!=="requested") return res.sendStatus(400);
  rental.status="rejected"; await rental.save();
  res.json({ok:true});
};

// MARK RETURNED
exports.returnBook = async(req,res)=>{
  const rental = await Rental.findById(req.params.id);
  if(!rental || rental.status!=="approved") return res.sendStatus(400);

  rental.status="returned";
  rental.returnedAt=new Date();
  await rental.save();

  const book = await Book.findById(rental.bookId);
  book.stock++; await book.save();
  res.json({ok:true});
};
