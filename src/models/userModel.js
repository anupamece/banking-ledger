const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema= new mongoose.Schema({
    email:{
        type:String,
        required:[  true,"Email is required"],
        trim:true,
        unique:[true,"Email already exist try to login"],
        match:[ /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, "Please fill a valid email address" ]
    },
    name:{
        type:String,
        required:[true,"Name is required"],
        trim:true
    },
    password:{
        type:String,
        required:[true,"Password is required"],
        trim:[true,"Password cannot contain leading or trailing spaces"],
        minlength:[6,"Password must be at least 6 characters long"],
        select:false,

    },
    systemUser:{
        type:Boolean,
        default:false,
        immutable:true, //cannot be changed once set
        select:false //do not return systemUser field in queries by default
    }
},{
    timestamps:true
})


userSchema.pre('save',async function(){
    if(!this.isModified('password')){
        return ;
    }
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        
    } catch (error) {
        console.error("Error hashing password", error);
    }
});

userSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
}


module.exports=mongoose.model('User',userSchema);