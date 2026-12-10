
const mongoose = require('mongoose');

const connectdb = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 15000
        });

        console.log("MongoDB Atlas Connected Successfully");

    } catch (err) {
        console.error("MongoDB Connection Failed:", err.message);
        throw err;
    }
};

module.exports = connectdb;
