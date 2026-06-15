const express= require('express');
const router= express.Router();
const User = require('../models/userModel');
const {postRegister,postLogin}=require('../controllers/authController')

// /api/auth/register
router.post('/register',postRegister);

// /api/auth/login
router.post('/login',postLogin);
module.exports = router;