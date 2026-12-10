
require('dotenv').config();

const app = require('./app');
const connectdb = require('./config/db');

const startServer = async () => {
    try {
        // Connect to MongoDB first
        await connectdb();

        // Render provides PORT automatically
        const PORT = process.env.PORT || 3000;

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
