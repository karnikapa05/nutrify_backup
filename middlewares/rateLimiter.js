const limiter = require('express-rate-limit');

const rateLimit = limiter.rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 25,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many attempts. Please try again after 5 minutes.' }
});

module.exports = rateLimit;
