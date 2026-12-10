const bcrypt = require('bcrypt');
const jwt=require('jsonwebtoken');
const userModel= require('../models/userSchema')


const Register=(req,res)=>{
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
    
}

const Login = async(req,res)=>{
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
}

module.exports={Login,Register};