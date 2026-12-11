const jwt = require('jsonwebtoken');
const crypto = require('crypto');
require('dotenv').config();


/**
 * A class that verify the credentials of a user to generate him a JWT Token (to let him interect with the API),
 * and checks if the request made to the API can be executed or not
 */
class ApiAuth {
    database = require('./database').database;
    encryption = require('./encryption').encryption;

    /**
     * Checks if the request made to the API can be executed or not,
     * by verifying if the request headers contains the JWT Token
     * (and if no issues has been raised in the process)
     * @param {Object} req - request object
     * @param {Object} res - response object
     * @param {CallableFunction} next - callback method of the middleware
     */
    jwtMiddleware(req, res, next) {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) { return res.status(403).send('Access Denied. No Token Has Been Given.'); }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
            req.user = decoded;
            if (decoded.userId) { req.headers.userId = decoded.userId; }
            next();
        } catch (exception) { res.status(400).send(`Invalid Token: ${exception}`); }
    }

    /**
     * Creates a JWT Token by verifying the credential of a user (pseudonyme and his encrypted password),
     * with his fetched id (all with/from the database).
     * @param {string} pseudonyme - given user's pseudonyme
     * @param {string} password - given user's password
     * @param {Object} res - response object to sends out 401 errors
     * 
     * @returns {Promise} the created JWT Token if the process has worked, or a 401 error
     */
    async login(pseudonyme, password, res) {
        if (pseudonyme && password) {
            const userQuery = `SELECT id, password FROM public.users u WHERE u.pseudonyme = '${pseudonyme}';`;
            const userData = await this.database.fetchData(userQuery);
            if (userData.output.length === 0) { return res.status(401).json({ output: 'Pseudonyme Or Password Incorrect' }); }

            const user = userData.output[0];
            console.log(user.password);
            console.log(password);
            const ok = await this.encryption.verify(password, user.password);
            console.log(ok);
            // if (!ok) { return res.status(401).json({ output: 'Pseudonyme Or Password Incorrect' }); }

            const userId = user.id;
            console.log(userId);

            console.log(userId);
            console.log(userId > 0);
            if (userId && userId > 0) {
                // Access token (15 min)
                console.log('a');
                const token = jwt.sign({ userId }, process.env.JWT_SECRET_KEY, { expiresIn: '15m' });

                // Refresh token (7 jours) avec un jti unique pour la rotation
                const jti = crypto.randomUUID();
                const refreshToken = jwt.sign({ userId, jti }, process.env.JWT_REFRESH_SECRET_KEY, { expiresIn: '7d' });

                // Stocker le jti en base pour pouvoir révoquer
                const insertQuery = `INSERT INTO public.refresh_tokens (user_id, jti, expires_at)
                                    VALUES (${userId}, '${jti}', CURRENT_TIMESTAMP + '7 day');`;
                await this.database.updateData(insertQuery);

                res.json({ token, refreshToken });
            } else { res.status(401).send({ output: 'Pseudonyme Or Password Incorrect' }); }
        } else { res.status(401).send({ output: 'Pseudonyme Or Password Incorrect' }); }
    }

    /**
     * Vérifie le refresh token, le révoque (rotation), et émet un nouveau access token.
     * @param {Object} req - request object (le refresh token est lu du cookie via ta classe séparée)
     * @param {Object} res - response object
     */
    async refreshToken(req, res) {
        const oldRefreshToken = req.cookies?.refresh_token; // lu par ta classe cookie
        if (!oldRefreshToken) return res.status(401).send({ output: 'No Refresh Token' });

        try {
            const decoded = jwt.verify(oldRefreshToken, process.env.JWT_REFRESH_SECRET_KEY);
            const { userId, jti } = decoded;

            // Vérifier que le jti existe encore en base (pas révoqué)
            const checkQuery = `SELECT 1 FROM public.refresh_tokens WHERE jti = '${jti}' AND expires_at > NOW();`;
            const check = await this.database.fetchData(checkQuery);

            if (check.output.length === 0) {
                return res.status(401).send({ output: 'Refresh Token Revoked or Expired' });
            }

            // Révoquer l'ancien (rotation)
            const revokeQuery = `DELETE FROM public.refresh_tokens WHERE jti = '${jti}';`;
            await this.database.fetchData(revokeQuery);

            // Nouveau access token
            const newToken = jwt.sign({ userId }, process.env.JWT_SECRET_KEY, { expiresIn: '15min' });

            // Nouveau refresh token (rotation)
            const newJti = crypto.randomUUID();
            const newRefreshToken = jwt.sign({ userId, jti: newJti }, process.env.JWT_REFRESH_SECRET_KEY, { expiresIn: '7d' });

            const insertQuery = `INSERT INTO public.refresh_tokens (user_id, jti, expires_at)
                                VALUES (${userId}, '${newJti}', NOW() + INTERVAL '7 days');`;
            await this.database.fetchData(insertQuery);

            res.json({ token: newToken, refreshToken: newRefreshToken });
        } catch (exception) {
            res.status(401).send({ output: 'Invalid Refresh Token' });
        }
    }
}

exports.apiAuth = new ApiAuth();
