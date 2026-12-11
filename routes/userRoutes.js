const express = require('express');
const router = express.Router();
const {
    Login,
    Register,
    GetProfile,
    UpdateProfile,
    GetAllUsers,
    CreateUserByAdmin,
    UpdateUserByAdmin,
    DeleteUserByAdmin
} = require('../controllers/userControllers');
const rateLimit = require('../middlewares/rateLimiter');
const { middleware, adminMiddleware } = require('../middlewares/Authmiddleware');

router.post('/login', rateLimit, Login);
router.post('/register', rateLimit, Register);

router.get('/me', middleware, GetProfile);
router.put('/me', middleware, UpdateProfile);

router.get('/', middleware, adminMiddleware, GetAllUsers);
router.post('/', middleware, adminMiddleware, CreateUserByAdmin);
router.put('/:id', middleware, adminMiddleware, UpdateUserByAdmin);
router.delete('/:id', middleware, adminMiddleware, DeleteUserByAdmin);

module.exports = router;
