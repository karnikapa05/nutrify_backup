const express = require('express');
const router = express.Router();

const {
    Foods,
    Search,
    AddNewFood,
    UpdateFood,
    DeleteFood
} = require('../controllers/foodControllers');
const { middleware, adminMiddleware } = require('../middlewares/Authmiddleware');

router.get('/foods', middleware, Foods);
router.get('/food/:name', middleware, Search);
router.post('/addnewfoods', middleware, adminMiddleware, AddNewFood);
router.put('/:id', middleware, adminMiddleware, UpdateFood);
router.delete('/:id', middleware, adminMiddleware, DeleteFood);

module.exports = router;
