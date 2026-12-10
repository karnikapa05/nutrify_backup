const express=require('express');
const router=express.Router()

const {AddTrack,TrackId,TrackDate}=require('../controllers/trackControllers')
const {middleware,adminMiddleware}=require('../middlewares/Authmiddleware');
const { route } = require('./userRoutes');

router.post("/addtracks",middleware,AddTrack)
router.get("/mytrack/:id",middleware,TrackId)
router.get("/mytrack/:id/:date",middleware,TrackDate)

module.exports=router;