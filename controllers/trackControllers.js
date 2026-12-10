const trackModel=require('../models/trackSchema');

const AddTrack=async(req,res)=>{
    let userData=req.body;
    try{
        let data= await trackModel.create(userData)
        res.status(201).send({"message":"Food Item Added to Your Track"})
    }
    catch(err){
        res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }
}

const TrackId=async(req,res)=>{
    let id=req.params.id;
    try{
        let data=await trackModel.findOne({userId:id})
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }
}

const TrackDate=async(req,res)=>{
    let id=req.params.id;
    let date=new Date(req.params.date);
    let stringDate=date.getDate()+"/"+(date.getMonth()+1)+"/"+ date.getFullYear()
    try{
        let data=await trackModel.find({userId:id,date:stringDate}).populate("userId").populate("foodId");
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }
}

module.exports={AddTrack,TrackId,TrackDate};