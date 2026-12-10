const express=require('express');
const router=express.Router()
const foodModel=require('../models/foodSchema')

const {Foods,Search,AddNewFood}=require('../controllers/foodControllers');
const {middleware,adminMiddleware}=require('../middlewares/Authmiddleware');

router.get("/foods",middleware,Foods)
router.get("/food/:name",middleware,Search)
router.post("/addnewfoods",middleware,adminMiddleware,AddNewFood)
module.exports=router;