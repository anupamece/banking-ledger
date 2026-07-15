const Transaction=require('../models/transactionModel');
const Ledger=require('../models/ledgerModel');
const Account=require('../models/accountModel');
const mongoose=require('mongoose');
/**
 * *-10 steps to create a transaction:
 * 1. Validate input data (fromAccount, toAccount, amount, idempotencyKey)
 * 2. validate idempotencyKey
 * 3.CHeck acoount status
 * 4.derive sender balance from ledger
 * 5.check if sender has enough balance
 * 6.create transaction with status PENDING
 * 7.create ledger entry for sender with type DEBIT
 * 8.create ledger entry for receiver with type CREDIT
 * 9.update transaction status to COMPLETED
 * 10.handle errors and update transaction status to FAILED if any step fails
 * (send email notification to sender and receiver in case of failure or success)
 */

const {sendTransactionSuccessEmail,sendTransactionFailureEmail}=require('../services/emailService');


const createTransaction=async(req,res)=>{
    const {fromAccount,toAccount,amount,idempotencyKey}=req.body;
    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({message:"All fields are required"})
    }
    const transactionAmount=Number(amount);
    if(!Number.isFinite(transactionAmount) || transactionAmount<=0){
        return res.status(400).json({message:"Amount must be a valid positive number"})
    }

    const fromUserAccount=await Account.findOne({_id:fromAccount,user:req.user._id});
    const toUserAccount=await Account.findOne({_id:toAccount});

    if(!fromUserAccount || !toUserAccount){
        return res.status(400).json({message:"From account or To account not found"})
    }

    const transactionExist=await Transaction.findOne({idempotencyKey});
    if(transactionExist){
        if(transactionExist.status==="COMPLETED"){
            return res.status(200).json({
                message:"Transaction with this idempotencyKey is completed!"
            })
        }

        if(transactionExist.status==="PENDING"){
            return res.status(409).json({
                message:"Transaction with this idempotencyKey is pending"
            })
        }
        if(transactionExist.status==="FAILED"){
            return res.status(409).json({
                message:"Transaction with this idempotencyKey has failed"
            })
        }
        if(transactionExist.status==="REVOKED"){
            return res.status(409).json({
                message:"Transaction with this idempotencyKey has been revoked"
            })
        }
    }
    //checking account status


    if(fromUserAccount.status!=="ACTIVE" || toUserAccount.status!=="ACTIVE"){
        return res.status(400).json({
            message:"From account or To account is not active"
        })
    }

    //4.derive sender balance from ledger

    const balance=await fromUserAccount.getBalance();

    if(balance<transactionAmount){
        return res.status(400).json({
            message:"Insufficient balance in from account your current balance is "+balance
        })
    }

    //create transaction with status PENDING
    const session= await mongoose.startSession(); 
    let transaction;
    try{
        

        session.startTransaction();
        [transaction]= await Transaction.create([{
            fromAccount,
            toAccount,
            amount:transactionAmount,
            idempotencyKey,
            status:"PENDING"
        }],{session})

        const [debitLedgerEntry]=await Ledger.create([{
            account:fromAccount,
            amount:transactionAmount,
            transaction:transaction._id,
            type:"DEBIT"
        }],{session})

        const [creditLedgerEntry]=await Ledger.create([{
            account:toAccount,
            amount:transactionAmount,
            transaction:transaction._id,
            type:"CREDIT"
        }],{session})

        transaction.status="COMPLETED";
        await transaction.save({session});

        await session.commitTransaction();
    }
    catch(error){
        await session.abortTransaction();
        
        console.error("Error processing transaction:",error);
        return res.status(500).json({
            message:"An error occurred while processing the transaction. Please try again later."
        })
        //update transaction status to FAILED if transaction is created
    }
    finally{
        session.endSession();
    }

    await sendTransactionSuccessEmail(req.user.email,req.user.name,transactionAmount,toAccount);
    return res.status(201).json({
        message:"Transaction successful",
        transaction
    })

}



const initialFundsTransaction= async(req,res)=>{
    const {toAccount,amount,idempotencyKey}=req.body;
    if(!toAccount || !amount || !idempotencyKey){
        return res.status(400).json({message:"All fields are required oyeahh!!"})
    }
    const transactionAmount=Number(amount);
    const toUserAccount=await Account.findOne({_id:toAccount});

    if(!toUserAccount){
        return res.status(400).json({message:"To account not found"})
    }
    //finding the account of the user who is sending the initial funds, if it does not exist, create it
    const fromUserAccount= await Account.findOneAndUpdate(
        {user:req.user._id},
        {$setOnInsert:{user:req.user._id}},
        {new:true,upsert:true}
    )


    const session=await mongoose.startSession();
    let transaction;

    try{
        session.startTransaction();
        [transaction]= await Transaction.create([{
            fromAccount:fromUserAccount._id,
            toAccount,
            amount:transactionAmount,
            idempotencyKey,
            status:"PENDING"
        }],{session})

        const [creditLedgerEntry]=await Ledger.create([{
            account:toAccount,
            amount:transactionAmount,
            transaction:transaction._id,
            type:"CREDIT"
        }],{session})

        const [debitLedgerEntry]=await Ledger.create([{
            account:fromUserAccount._id,
            amount:transactionAmount,
            transaction:transaction._id,
            type:"DEBIT"
        }],{session})
        transaction.status="COMPLETED";
        await transaction.save({session});

        await session.commitTransaction();
    }
    catch(error){
        await session.abortTransaction();
        console.error("Error processing transaction:",error);
        return res.status(500).json({
            message:"An error occurred while processing the transaction. Please try again later."
        })
    }
    finally{
        session.endSession();
    }

    return res.status(201).json({
        message:"Initial funds transaction successful",
        transaction
    })
}

const fetchBalance= async (req,res)=>{
    const {accountId}=req.body;

    const userAccount= await Account.findOne({_id:accountId,user:req.user._id});
    if(!userAccount){
        return res.status(404).json({
            message:"Account not found"
        })
    }
    const bal=await userAccount.getBalance();
    return res.json({
        account_balance:`your account has ${bal} remaining balance`
    })
}

module.exports={
    createTransaction,
    initialFundsTransaction,
    fetchBalance
}
