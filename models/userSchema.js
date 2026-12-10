const mongoose=require('mongoose');
let userSchema= mongoose.Schema({
    name:{
        type:String,
        required:[true,"Name is required"],
        minlength:[3,"Atleast 3 characters needed In Name"]
    },
    age:{
        type:Number,
        required:[true,"Age is required"],
        min:[16,"Age should be atleast 16"]
    },
    email:{
        type:String,
        unique:[true,"Email Already registered"],
        required:[true,"Email is required"]
    },
    password:{
        type:String,
        required:[true,"Password is required"],
        minlength:[8,"Minimum 8 characters is required"]
    },
    height:{
        type:Number,
        required:[true,"Height Field is mandatory"]
    },
    weight:{
        type:Number,
        required:[true,"Weight field is required"]
    },
    role:{
        type:String,
        required:[true,"Role field is required"],
        enum:["user","admin"]
    }
},{timestamps:true})


let userModel=mongoose.model("users",userSchema);
module.exports=userModel;