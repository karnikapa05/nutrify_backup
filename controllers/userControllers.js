const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const userModel = require('../models/userSchema');

function formatUserResponse(userDoc) {
    return {
        id: userDoc._id,
        _id: userDoc._id,
        name: userDoc.name,
        age: userDoc.age,
        email: userDoc.email,
        height: userDoc.height,
        weight: userDoc.weight,
        role: userDoc.role,
        createdAt: userDoc.createdAt,
        updatedAt: userDoc.updatedAt
    };
}

function handleUserDbError(err, res) {
    if (err?.code === 11000) {
        return res.status(409).json({ message: 'Email is already registered' });
    }
    if (err?.name === 'ValidationError') {
        const firstError = Object.values(err.errors || {})[0]?.message;
        return res.status(400).json({ message: firstError || 'Invalid user data' });
    }
    return res.status(500).json({ message: 'Server failed to process user request' });
}

const Register = async (req, res) => {
    try {
        const { name, age, email, password, height, weight, role } = req.body || {};

        if (!password || typeof password !== 'string' || password.length < 8) {
            return res.status(400).json({ message: 'Password must be at least 8 characters' });
        }

        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
        if (!normalizedEmail) {
            return res.status(400).json({ message: 'Email is required' });
        }

        const existing = await userModel.findOne({ email: normalizedEmail });
        if (existing) {
            return res.status(409).json({ message: 'Email is already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const created = await userModel.create({
            name: typeof name === 'string' ? name.trim() : name,
            age: Number(age),
            email: normalizedEmail,
            password: hashedPassword,
            height: Number(height),
            weight: Number(weight),
            role: role === 'admin' ? 'admin' : 'user'
        });

        return res.status(201).json({
            message: 'User registered successfully',
            user: formatUserResponse(created)
        });
    } catch (err) {
        console.error('Register error:', err.message);
        return handleUserDbError(err, res);
    }
};

const Login = async (req, res) => {
    try {
        const { email, password } = req.body || {};
        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

        if (!normalizedEmail || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const user = await userModel.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(401).json({ message: 'User Not Found' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Incorrect password' });
        }

        const token = jwt.sign(
            { id: user._id.toString(), role: user.role, email: user.email },
            process.env.secret_key,
            { expiresIn: '7d' }
        );

        return res.status(200).json({
            message: 'User Login Successful',
            Token: token,
            user: formatUserResponse(user)
        });
    } catch (err) {
        console.error('Login error:', err.message);
        return res.status(500).json({ message: 'Server failed during login' });
    }
};

const GetProfile = async (req, res) => {
    try {
        const user = await userModel.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(200).json(formatUserResponse(user));
    } catch (err) {
        console.error('GetProfile error:', err.message);
        return res.status(500).json({ message: 'Failed to load user profile' });
    }
};

const UpdateProfile = async (req, res) => {
    try {
        const { name, age, height, weight } = req.body || {};
        const updates = {};

        if (name !== undefined) updates.name = String(name).trim();
        if (age !== undefined) updates.age = Number(age);
        if (height !== undefined) updates.height = Number(height);
        if (weight !== undefined) updates.weight = Number(weight);

        const updated = await userModel
            .findByIdAndUpdate(req.user.id, updates, {
                new: true,
                runValidators: true
            })
            .select('-password');

        if (!updated) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.status(200).json({
            message: 'Profile updated successfully',
            user: formatUserResponse(updated)
        });
    } catch (err) {
        console.error('UpdateProfile error:', err.message);
        return handleUserDbError(err, res);
    }
};

const GetAllUsers = async (req, res) => {
    try {
        const users = await userModel.find().select('-password').sort({ createdAt: -1 });
        return res.status(200).json(users.map(formatUserResponse));
    } catch (err) {
        console.error('GetAllUsers error:', err.message);
        return res.status(500).json({ message: 'Failed to load users' });
    }
};

const CreateUserByAdmin = async (req, res) => {
    return Register(req, res);
};

const UpdateUserByAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid user ID' });
        }

        const { name, age, email, height, weight, role, password } = req.body || {};
        const updates = {};

        if (name !== undefined) updates.name = String(name).trim();
        if (age !== undefined) updates.age = Number(age);
        if (email !== undefined) updates.email = String(email).trim().toLowerCase();
        if (height !== undefined) updates.height = Number(height);
        if (weight !== undefined) updates.weight = Number(weight);
        if (role !== undefined) updates.role = role;

        if (password !== undefined && String(password).length > 0) {
            if (String(password).length < 8) {
                return res.status(400).json({ message: 'Password must be at least 8 characters' });
            }
            updates.password = await bcrypt.hash(String(password), 10);
        }

        const updated = await userModel
            .findByIdAndUpdate(id, updates, {
                new: true,
                runValidators: true
            })
            .select('-password');

        if (!updated) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.status(200).json({
            message: 'User updated successfully',
            user: formatUserResponse(updated)
        });
    } catch (err) {
        console.error('UpdateUserByAdmin error:', err.message);
        return handleUserDbError(err, res);
    }
};

const DeleteUserByAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid user ID' });
        }

        if (req.user?.id === id) {
            return res.status(400).json({ message: 'You cannot delete your own active admin account' });
        }

        const deleted = await userModel.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.status(200).json({ message: 'User deleted successfully' });
    } catch (err) {
        console.error('DeleteUserByAdmin error:', err.message);
        return res.status(500).json({ message: 'Failed to delete user' });
    }
};

module.exports = {
    Login,
    Register,
    GetProfile,
    UpdateProfile,
    GetAllUsers,
    CreateUserByAdmin,
    UpdateUserByAdmin,
    DeleteUserByAdmin
};
