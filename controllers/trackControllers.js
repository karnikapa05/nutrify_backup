const mongoose = require('mongoose');
const trackModel = require('../models/trackSchema');
const userModel = require('../models/userSchema');
const foodModel = require('../models/foodSchema');

function normalizeTrackDate(rawDate) {
    const trimmed = String(rawDate || '').trim();
    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (isoMatch) {
        return `${Number(isoMatch[3])}/${Number(isoMatch[2])}/${Number(isoMatch[1])}`;
    }

    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) {
        return null;
    }
    return `${parsed.getDate()}/${parsed.getMonth() + 1}/${parsed.getFullYear()}`;
}

const AddTrack = async (req, res) => {
    try {
        const body = req.body || {};
        const requestedUserId = body.userId;

        if (
            requestedUserId &&
            req.user?.role !== 'admin' &&
            String(requestedUserId) !== String(req.user?.id)
        ) {
            return res.status(403).json({ message: 'Forbidden: cannot log tracks for another user' });
        }

        const userId = req.user?.role === 'admin' && requestedUserId ? requestedUserId : req.user.id;
        const quantity = Number(body.quantity);

        if (!body.foodId || !mongoose.Types.ObjectId.isValid(body.foodId)) {
            return res.status(400).json({ message: 'Valid foodId is required' });
        }

        if (Number.isNaN(quantity) || quantity <= 0) {
            return res.status(400).json({ message: 'Quantity must be greater than 0' });
        }

        const data = await trackModel.create({
            userId,
            foodId: body.foodId,
            quantity,
            ...(body.date ? { date: body.date } : {})
        });

        return res.status(201).json({
            message: 'Food Item Added to Your Track',
            track: data
        });
    } catch (err) {
        console.error('AddTrack error:', err.message);
        return res.status(500).json({ message: 'Server failed to Load' });
    }
};

const TrackId = async (req, res) => {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid user ID' });
    }
    if (req.user?.role !== 'admin' && String(id) !== String(req.user?.id)) {
        return res.status(403).json({ message: 'Forbidden: cannot access another user tracks' });
    }

    try {
        const data = await trackModel.findOne({ userId: id });
        return res.status(200).json(data);
    } catch (err) {
        console.error('TrackId error:', err.message);
        return res.status(500).json({ message: 'Server failed to Load' });
    }
};

const TrackDate = async (req, res) => {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid user ID' });
    }
    if (req.user?.role !== 'admin' && String(id) !== String(req.user?.id)) {
        return res.status(403).json({ message: 'Forbidden: cannot access another user tracks' });
    }

    const stringDate = normalizeTrackDate(req.params.date);
    if (!stringDate) {
        return res.status(400).json({ message: 'Invalid date parameter' });
    }

    try {
        const data = await trackModel
            .find({ userId: id, date: stringDate })
            .populate('userId', '-password')
            .populate('foodId');
        return res.status(200).json(data);
    } catch (err) {
        console.error('TrackDate error:', err.message);
        return res.status(500).json({ message: 'Server failed to Load' });
    }
};

const DeleteTrack = async (req, res) => {
    const { trackId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(trackId)) {
        return res.status(400).json({ message: 'Invalid track ID' });
    }

    try {
        const existing = await trackModel.findById(trackId);
        if (!existing) {
            return res.status(404).json({ message: 'Track entry not found' });
        }

        if (
            req.user?.role !== 'admin' &&
            String(existing.userId) !== String(req.user?.id)
        ) {
            return res.status(403).json({ message: 'Forbidden: cannot delete another user track' });
        }

        await trackModel.findByIdAndDelete(trackId);
        return res.status(200).json({ message: 'Track entry removed' });
    } catch (err) {
        console.error('DeleteTrack error:', err.message);
        return res.status(500).json({ message: 'Failed to delete track entry' });
    }
};

const GetAdminStats = async (req, res) => {
    try {
        const [totalUsers, totalAdmins, totalFoods, totalTracks] = await Promise.all([
            userModel.countDocuments(),
            userModel.countDocuments({ role: 'admin' }),
            foodModel.countDocuments(),
            trackModel.countDocuments()
        ]);

        return res.status(200).json({
            totalUsers,
            totalAdmins,
            totalRegularUsers: Math.max(0, totalUsers - totalAdmins),
            totalFoods,
            totalTracks
        });
    } catch (err) {
        console.error('GetAdminStats error:', err.message);
        return res.status(500).json({ message: 'Failed to load dashboard statistics' });
    }
};

module.exports = { AddTrack, TrackId, TrackDate, DeleteTrack, GetAdminStats };
