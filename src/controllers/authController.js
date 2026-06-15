const express = require('express');
const User = require('../models/userModel');

const jwt=require('jsonwebtoken');

const {sendRegistrationEmail} = require('../services/emailService');
exports.postRegister = async (req, res) => {
    const {email,password,name}=req.body

    const isExist=await User.findOne({email});
    if(isExist){
        return res.status(422).json({message:"Email already exist try to login"})
    }
    const user=await User.create({
        email,
        password,
        name
    });

    const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:"2d"});
    res.cookie("token",token);

    res.status(201).json({
        user:{
            _id:user._id,
            name:user.name,
            email:user.email
        }
        ,token
    })
    await sendRegistrationEmail(user.email,user.name);
}

exports.postLogin=async(req,res)=>{
    const{email,password}=req.body;

    const user=await User.findOne({email}).select('+password')
    //by default pasword is not selected because of select:false in user model so we need to explicitly select it here
    if(!user){
        return res.status(401).json({message:"Invalid email or password"})
    }
    const isMatch=await user.comparePassword(password)
    
    if(!isMatch){
        return res.status(401).json({message:"Invalid email or password"})
    }

    const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:"2d"});
    res.cookie("token",token);
    console.log('user logged in successfully');
    res.status(200).json({
        user:{
            _id:user._id,
            name:user.name,
            email:user.email
        },
        token:token
    })
}

