const mongoose=require('mongoose');

const ledgerSchema=new mongoose.Schema({
    account:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Account',
        required:true,
        index:true,
        immutable:true //cannot be changed once set
    },
    amount:{
        type:Number,
        required:true,
        immutable:true //cannot be changed once set
    },
    transaction:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Transaction',
        required:true,
        index:true,
        immutable:true //cannot be changed once set
    },
    type:{
        type:String,
        enum:{
            values:["CREDIT","DEBIT"],
            message:"Type can be either CREDIT or DEBIT"
        },
        required:true,
        immutable:true //cannot be changed once set
    }
})

const preventModification=()=>{
    throw new Error("Ledger entries cannot be modified once created");
}

ledgerSchema.pre('updateOne',preventModification);
ledgerSchema.pre('findOneAndUpdate',preventModification);
ledgerSchema.pre('findOneAndDelete',preventModification);
ledgerSchema.pre('deleteOne',preventModification);
ledgerSchema.pre('remove',preventModification);


module.exports=mongoose.model('Ledger',ledgerSchema);