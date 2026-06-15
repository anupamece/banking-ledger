const Account=require('../models/accountModel');



exports.createAccount=async(req,res)=>{
    const user=req.user;

    const account= await Account.create({
        user:user._id
    })
    res.status(201).json({account})
};