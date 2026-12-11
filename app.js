const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoose = require('mongoose');

const userRoutes = require('./routes/userRoutes');
const foodRoutes = require('./routes/foodRoutes');
const trackRoutes = require('./routes/trackRoutes');

const app = express();

app.use(express.json());
app.use(helmet());
app.use(
    cors({
        origin: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization']
    })
);

app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        dbReadyState: mongoose.connection.readyState
    });
});

app.use('/api/users', userRoutes);
app.use('/api/tracks', trackRoutes);
app.use('/api/foods', foodRoutes);

app.use((req, res) => {
    res.status(404).json({ message: 'API route not found' });
});

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ message: 'Invalid JSON payload' });
    }
    console.error('Unhandled API error:', err.message);
    return res.status(err.status || 500).json({ message: 'Internal server error' });
});

module.exports = app;
