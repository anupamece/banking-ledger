const express = require('express');
const authRouter = require('./routes/authRoute');

const cookieParser = require('cookie-parser');
const accountRouter = require('./routes/accountRoute');
const transactionRouter = require('./routes/transactionRoute');
const app= express();
app.use(express.json());
app.use(cookieParser());



app.get('/',(req,res)=>{
    res.send("Welcome to the banking-Ledger API");
});
app.use('/api/auth',authRouter);
app.use('/api/accounts',accountRouter);
app.use('/api/transactions',transactionRouter);
module.exports = app;