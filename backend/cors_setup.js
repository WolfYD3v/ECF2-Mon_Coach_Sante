const cors = require('cors');
require('dotenv').config();

const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://website.extension')
    .split(',')
    .map((origin) => origin.trim());

const corsOptions = {
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) { callback(null, true); }
        else { callback(new Error(`Origine non autorisée par CORS : ${origin}`)); }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    optionsSuccessStatus: 204,
};

exports.initAppCORS = (app) => {
    app.use(cors(corsOptions));
    app.use((err, req, res, next) => {
    if (err && err.message && err.message.startsWith('Origine non autorisée par CORS')) {
        return res.status(403).json({ error: err.message });
    }
    return next(err);
    });
}
