const jwt = require('jsonwebtoken');

const middleware = (req, res, next) => {
    const auth = req.headers.authorization;
    if (!auth || typeof auth !== 'string') {
        return res.status(401).json({ message: 'Unauthorized User' });
    }

    const parts = auth.trim().split(/\s+/);
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer' || !parts[1]) {
        return res.status(401).json({ message: 'Unauthorized User' });
    }

    const token = parts[1];
    jwt.verify(token, process.env.secret_key, (err, decoded) => {
        if (err || !decoded) {
            return res.status(401).json({ message: 'Invalid Token' });
        }

        req.user = decoded;
        return next();
    });
};

const adminMiddleware = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Only Admins are allowed' });
    }
    return next();
};

module.exports = { middleware, adminMiddleware };
