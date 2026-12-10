const mongoose=require('mongoose')
let trackSchema=mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        require:[true,"UserId is mandatory"]
    },
    foodId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"foods",
        require:[true,"FoodId is mandatory"]
    },
    date:{
        type:String,
        default:new Date().toLocaleDateString()
    },
    quantity:{
        type:Number,
        required:[true,"Quantity is mandatory"]
    }
},{timestamps:true})

let trackModel=mongoose.model("tracks",trackSchema)
module.exports=trackModel;