const foodModel=require('../models/foodSchema')


const Foods=async(req,res)=>{
    try{
        let data=await foodModel.find()
        res.send(data)
    }
    catch(err){
        console.log(err)
    }
}

const Search=async(req,res)=>{
    let userFood=req.params.name
    try{
        let data= await foodModel.find({name:{$regex:userFood,$options:'i'}})
    if(!data){
        res.status(404).send({"message":"Food item is not found"})
    }
    else{
        res.status(200).send(data)
    }
    }
    catch(err){
        res.status(500).send({"message":"Server failed to load"})
        console.log(err)
    }
}

const AddNewFood=async(req,res)=>{
    let userData=req.body
    try{
        let data=await foodModel.create(userData)
        res.status(200).send({"message":"Food item is added successfully"})
    }
    catch(err){
         res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }
}

module.exports={Foods,Search,AddNewFood};