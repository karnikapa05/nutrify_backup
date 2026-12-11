const mongoose = require('mongoose');
const foodModel = require('../models/foodSchema');

function escapeRegex(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function handleFoodError(err, res, fallbackMessage) {
    if (err?.name === 'ValidationError') {
        const firstError = Object.values(err.errors || {})[0]?.message;
        return res.status(400).json({ message: firstError || 'Invalid food data' });
    }
    return res.status(500).json({ message: fallbackMessage });
}

const Foods = async (req, res) => {
    try {
        const data = await foodModel.find().sort({ _id: -1 });
        return res.status(200).json(data);
    } catch (err) {
        console.error('Foods error:', err.message);
        return res.status(500).json({ message: 'Server failed to load foods' });
    }
};

const Search = async (req, res) => {
    const userFood = req.params.name || '';
    try {
        const safePattern = escapeRegex(userFood.trim());
        const data = await foodModel.find({
            name: { $regex: safePattern, $options: 'i' }
        });
        return res.status(200).json(data);
    } catch (err) {
        console.error('Search error:', err.message);
        return res.status(500).json({ message: 'Server failed to load' });
    }
};

const AddNewFood = async (req, res) => {
    const userData = req.body || {};
    try {
        const data = await foodModel.create(userData);
        return res.status(201).json({
            message: 'Food item is added successfully',
            food: data
        });
    } catch (err) {
        console.error('AddNewFood error:', err.message);
        return handleFoodError(err, res, 'Server failed to Load');
    }
};

const UpdateFood = async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid food ID' });
    }

    try {
        const updated = await foodModel.findByIdAndUpdate(id, req.body || {}, {
            new: true,
            runValidators: true
        });
        if (!updated) {
            return res.status(404).json({ message: 'Food item not found' });
        }
        return res.status(200).json({
            message: 'Food item updated successfully',
            food: updated
        });
    } catch (err) {
        console.error('UpdateFood error:', err.message);
        return handleFoodError(err, res, 'Failed to update food item');
    }
};

const DeleteFood = async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid food ID' });
    }

    try {
        const deleted = await foodModel.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(404).json({ message: 'Food item not found' });
        }
        return res.status(200).json({ message: 'Food item deleted successfully' });
    } catch (err) {
        console.error('DeleteFood error:', err.message);
        return res.status(500).json({ message: 'Failed to delete food item' });
    }
};

module.exports = { Foods, Search, AddNewFood, UpdateFood, DeleteFood };
