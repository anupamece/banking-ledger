const mongoose=require('mongoose');

const transactionSchema= new mongoose.Schema({
    fromAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Account',
        required:true,
        index:true
    },

    toAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Account',
        required:true,
        index:true
    },
    status:{
        type:String,
        enum:{
            values:["PENDING","COMPLETED","FAILED","REVOKED"],
            message:"Status can be either PENDING, COMPLETED, FAILED or REVOKED"
        }
    },


    amount:{
        type:Number,
        required:true,
        min:0
    },

    //generated in client side and sent to server to ensure that the same transaction is not processed multiple times
    idempotencyKey:{
        //to identify unique transactions and prevent duplicate processing
        type:String,
        required:true,
        index:true,
        unique:true
    }
},{
    timestamps:true
}
)


module.exports=mongoose.model('Transaction',transactionSchema);