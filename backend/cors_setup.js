const cors = require('cors');
require('dotenv').config();

// Origines autorisées (à piloter idéalement via une variable d'environnement)
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'https://mon-site.fr')
    .split(',')
    .map((origin) => origin.trim());

const corsOptions = {
    origin(origin, callback) {
        // Autorise les requêtes sans origine (ex. curl, healthchecks serveur-à-serveur)
        // et vérifie que l'origine du navigateur est dans la liste blanche
        if (!origin || allowedOrigins.includes(origin)) { callback(null, true); }
        else { callback(new Error(`Origine non autorisée par CORS : ${origin}`)); }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true, // À mettre à true uniquement si tu utilises des cookies ou credentials côté front
    optionsSuccessStatus: 204,
};

exports.initAppCORS = (app) => {
    // Indispensable si l'API est derrière un reverse proxy (Nginx, Render, Railway, Cloudflare...)
    // pour que Express reconnaisse bien la connexion HTTPS (req.secure)
    // app.set('trust proxy', 1);

    app.use(cors(corsOptions));
    app.use((err, req, res, next) => {
    if (err && err.message && err.message.startsWith('Origine non autorisée par CORS')) {
        return res.status(403).json({ error: err.message });
    }
    return next(err);
    });
}
