const mongoose=require('mongoose');
const bcrypt=require('bcryptjs');
const Ledger=require('./ledgerModel');

const accountSchema=new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true,
        index:true
    },
    status:{
        type:String,
        enum:{
            values:["ACTIVE","FROZEN","INACTIVE"],
            message:"Status must be either ACTIVE, FROZEN or INACTIVE"
        },
        default:"ACTIVE"
    },
    currency:{
        type:String,
        required:true,
        trim:true,
        default:"INR"
    },
    //balance is not stored in db directly
},{
    timestamps:true,
})

accountSchema.index({user:1,status:1})//compound index to optimize queries that filter by user and status
accountSchema.methods.getBalance= async function(){

    const balance=await Ledger.aggregate([
        {$match:{account:this._id}},
        //calculate total credit and debit then credit-debit is balance
        {$group:{_id:null,totaldebit:{$sum:{$cond:[{$eq:["$type","DEBIT"]},"$amount",0]}},
        totalcredit:{$sum:{$cond:[{$eq:["$type","CREDIT"]},"$amount",0]}}}},
        {$project:{_id:0,balance:{$subtract:["$totalcredit","$totaldebit"]}}}
    ])

    if(balance.length===0){
        return 0;
    }
    return balance[0].balance;
}

const accountModel=mongoose.model('Account',accountSchema);

module.exports=accountModel;
