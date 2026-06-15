
const User= require('../models/userModel');
const jwt=require('jsonwebtoken');

const authMiddleware=async(req,res,next)=>{
    const token=req.cookies.token|| req.headers.authorization?.split(" ")[1];
    if(!token){
        return res.status(401).json({message:"Unauthorized no token provided"})
    }

    try{
        //verify token
        const decoded=jwt.verify(token,process.env.JWT_SECRET);
        const user=await User.findById(decoded.id);
        req.user=user;
        return next();
    }
    catch(err){
        return res.status(401).json({message:"Unauthorized invalid token"})
    }
}


const authSystemUser= async (req,res,next)=>{
    const token=req.cookies.token || req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(401).json({message:"Unauthorized no token provided"})
    }

    try{
        const decoded=jwt.verify(token,process.env.JWT_SECRET)

        const user =await User.findById(decoded.id).select("+systemUser");

        if(!user || !user.systemUser){
            return res.status(403).json({message:"Forbidden: Access is denied"})
        }
        req.user=user;
        return next();
    }
    catch(err){
        return res.status(401).json({message:"Unauthorized invalid token"})
    }
}
module.exports={
    authMiddleware,
    authSystemUser
}
