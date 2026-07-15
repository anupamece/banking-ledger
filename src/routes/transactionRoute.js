const express=require('express');
const {authMiddleware,authSystemUser}=require('../middleware/authMiddleware');
const transactionRouter=express.Router();
const {createTransaction,initialFundsTransaction,fetchBalance}=require('../controllers/transactionController');

//creating new transaction

transactionRouter.post('/',authMiddleware,createTransaction);

transactionRouter.get('/get-balance',authMiddleware,fetchBalance);

transactionRouter.post('/system/initial-funds',authSystemUser,initialFundsTransaction);
module.exports = transactionRouter;


