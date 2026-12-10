const mongoose=require('mongoose');
const connectdb=async()=>{
    try{
    let data=await mongoose.connect(process.env.MONGO_URI)
    console.log("Connected to Database")
    }
    catch(err){
        console.log(err,"Failed to Connect with mongodb")
    }
}
module.exports=connectdb;