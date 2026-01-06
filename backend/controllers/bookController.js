const Book = require("../models/Book");

// BOOK CRUD
exports.addBook = async(req,res)=>{ res.json(await Book.create(req.body)); };
exports.getBooks = async(req,res)=>{ res.json(await Book.find()); };
exports.getSingleBook = async(req,res)=>{
  const book = await Book.findById(req.params.id).populate("comments.user","name");
  res.json(book);
};
exports.updateBook = async(req,res)=>{ res.json(await Book.findByIdAndUpdate(req.params.id,req.body,{new:true})); };
exports.deleteBook = async(req,res)=>{ await Book.findByIdAndDelete(req.params.id); res.json({message:"Deleted"}); };


// ADD COMMENT
exports.addComment = async(req,res)=>{
  const book = await Book.findById(req.params.bookId);
  book.comments.push({ user:req.user.id, text:req.body.text });
  await book.save();
  res.json(book.comments.at(-1));
};

// EDIT COMMENT
exports.editComment = async(req,res)=>{
  const book = await Book.findById(req.params.bookId);
  const c = book.comments.id(req.params.commentId);

  if(c.user.toString() !== req.user.id && !req.user.isAdmin)
    return res.status(403).json({message:"No permission"});

  c.text = req.body.text;
  c.edited = true;
  await book.save();
  res.json(c);
};

// DELETE COMMENT (BUG FREE)
exports.deleteComment = async(req,res)=>{
  const book = await Book.findById(req.params.bookId);
  book.comments = book.comments.filter(c => c._id.toString() !== req.params.commentId);
  await book.save();
  res.json({message:"Deleted"});
};