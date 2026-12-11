require('dotenv').config();

const mongoose = require('mongoose');
const app = require('./app');
const connectdb = require('./config/db');

const startServer = async () => {
    try {
        if (!process.env.secret_key) {
            throw new Error('secret_key is not configured in environment variables.');
        }

        await connectdb();

        const PORT = process.env.PORT || 3000;

        const server = app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server is running on http://0.0.0.0:${PORT}`);
        });

        server.on('error', (err) => {
            console.error('HTTP server error:', err.message);
            process.exit(1);
        });

        const shutdown = async (signal) => {
            console.log(`Received ${signal}. Shutting down gracefully...`);
            server.close(async () => {
                await mongoose.connection.close();
                process.exit(0);
            });
        };

        process.on('SIGINT', () => shutdown('SIGINT'));
        process.on('SIGTERM', () => shutdown('SIGTERM'));
    } catch (err) {
        console.error('Server startup failed:', err.message);
        process.exit(1);
    }
};

startServer();
