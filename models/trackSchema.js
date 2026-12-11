const mongoose = require('mongoose');

function formatTodayDate() {
    const d = new Date();
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}

const trackSchema = mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'users',
            required: [true, 'UserId is mandatory']
        },
        foodId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'foods',
            required: [true, 'FoodId is mandatory']
        },
        date: {
            type: String,
            default: formatTodayDate
        },
        quantity: {
            type: Number,
            required: [true, 'Quantity is mandatory'],
            min: [0.01, 'Quantity must be greater than 0']
        }
    },
    { timestamps: true }
);

const trackModel = mongoose.model('tracks', trackSchema);
module.exports = trackModel;
