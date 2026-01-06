const User = require("../models/User");

exports.getUsers = async(req,res)=>{
 const users = await User.find({isAdmin:false});
 res.json(users);
};

exports.blockUser = async(req,res)=>{
 await User.findByIdAndUpdate(req.params.id,{blocked:true});
 res.json({message:"Blocked"});
};

exports.unblockUser = async(req,res)=>{
 await User.findByIdAndUpdate(req.params.id,{blocked:false});
 res.json({message:"Unblocked"});
};

exports.deleteUser = async(req,res)=>{
 await User.findByIdAndDelete(req.params.id);
 res.json({message:"Deleted"});
};