const express=require('express');
const mongoose=require('mongoose');
const bcrypt = require('bcrypt');
const jwt=require('jsonwebtoken');
const userModel= require('./models/userSchema')
const foodModel=require('./models/foodSchema')
const trackModel=require('./models/trackSchema')
require('dotenv').config();
const helmet=require('helmet')
const limiter=require('express-rate-limit')
const cors=require('cors')

const app=express()
app.use(express.json())
app.use(helmet())
app.use(cors())

const rateLimit=limiter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"Please Try After 5 min"
})
app.use("/login",rateLimit)
app.use("/register",rateLimit)


//middleware
function middleware(req,res,next){
    let auth=req.headers.authorization
    if(!auth){
        res.status(401).send({"message":"Unauthorized User"})
    }
    else{
        let token=auth.split(" ")[1];
        if(!token){
            res.status(401).send({"message":"Unauthorized User"})
        }
        else{
            jwt.verify(token,process.env.secret_key,(err,success)=>{
                if(success){
                    req.user=success;
                    console.log(success)
                    next()
                }
                else{
                    res.status(401).send({"Message":"Invalid Token"})
                }
            })
        }
    }
}
//Auth Middleware
function AuthMiddleware(req,res,next){
    if(req.user.role!="admin"){
        res.status(401).send("Only Admins are allowed")
    }
    else{
        next()
    }
}

app.post('/register',(req,res)=>{
    let userData=req.body;
    try{
        bcrypt.hash(userData.password,10,async(err,hpass)=>{
            if(hpass){
                userData.password=hpass;
                let data= await userModel.create(userData)
                res.status(201).send({"message":"User registered successfully"})
            }
        })
    }
    catch(err){
        console.log(err)
    }
    
})

app.post("/login",async(req,res)=>{
    let userData=req.body;
    try{
        let data=await userModel.findOne({email:userData.email})
        if(!data){
            res.send({"message":"User Not Found"})
        }
        else{
            bcrypt.compare(userData.password,data.password,(err,success)=>{
                if(success){
                    jwt.sign({id:data._id,role:data.role,email:data.email},process.env.secret_key,(err,token)=>{
                        if(token){
                            res.send({"message":"User Login Successful",
                            "Token":token})
                        }
                        else{
                            res.send({"message":"Incorrect password"})
                        }
                    })
                }
            })
        }
    }
    catch(err){
        console.log(err)
    }
})
app.get("/foods",middleware,async(req,res)=>{
    try{
        let data=await foodModel.find()
        res.send(data)
    }
    catch(err){
        console.log(err)
    }
})

app.get("/foods/:name",middleware,async(req,res)=>{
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
})

app.post("/addtracks",middleware,async(req,res)=>{
    let userData=req.body;
    try{
        let data= await trackModel.create(userData)
        res.status(201).send({"message":"Food Item Added to Your Track"})
    }
    catch(err){
        res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }
})

app.get("/mytrack/:id",middleware,async(req,res)=>{
    let id=req.params.id;
    try{
        let data=await trackModel.findOne({userId:id})
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }
})

app.get("/mytrack/:id/:date",middleware,async(req,res)=>{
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
})

//Users Endpoint
app.get("/users",middleware,AuthMiddleware,async(req,res)=>{
    try{
        let data=await userModel.find()
        res.status(200).send(data)
        }
        catch(err){
            res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
        }
})

app.post("/addnewfoods",middleware,AuthMiddleware,async(req,res)=>{
    let userData=req.body
    try{
        let data=await foodModel.create(userData)
        res.status(200).send({"message":"Food item is added successfully"})
    }
    catch(err){
         res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }
})


mongoose.connect(process.env.MONGO_URI)
.then(()=>console.log("Connected to Database"))
.catch((err)=>console.log(err))

app.listen(process.env.port,()=>{
    console.log("Server is running on port 3000");
})
