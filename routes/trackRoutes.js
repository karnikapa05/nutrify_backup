const express = require('express');
const router = express.Router();

const {
    AddTrack,
    TrackId,
    TrackDate,
    DeleteTrack,
    GetAdminStats
} = require('../controllers/trackControllers');
const { middleware, adminMiddleware } = require('../middlewares/Authmiddleware');

router.get('/stats', middleware, adminMiddleware, GetAdminStats);
router.post('/addtracks', middleware, AddTrack);
router.delete('/:trackId', middleware, DeleteTrack);
router.get('/mytrack/:id', middleware, TrackId);
router.get('/mytrack/:id/:date', middleware, TrackDate);

module.exports = router;
