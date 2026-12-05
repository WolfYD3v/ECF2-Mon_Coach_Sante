const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * A class that verify the credentials of a user to generate him a JWT Token (to let him interect with the API),
 * and checks if the request made to the API can be executed or not
 */
class ApiAuth {
    database = require('./database').database;
    queryBuilder = require('./query_builder').queryBuilder;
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
        if (!token) return res.status(403).send('Access Denied. No Token Has Been Given.');

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
            req.user = decoded;
            if (decoded.userId) { req.headers.userId = decoded.userId; }
            next();
        } catch (exception) {
            res.status(400).send(`Invalid Token: ${exception}`);
        }
    };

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
            // Get every passwords of all users
            const usersPasswordsQuery = this.queryBuilder.buildSelectQuery('users', ['password'], {});
            const usersPasswords = await this.database.fetchData(usersPasswordsQuery);
            console.log(usersPasswords.output);

            // Verify if the given password match with the encrypted password.
            // When it mached, the encrypted password to use to get the user_id is found, and the verification is stopped.
            let passwordToUse = '';
            for (const currentPassword of usersPasswords.output) {
                if (await this.encryption.verify(password, currentPassword.password)) {
                    passwordToUse = currentPassword.password;
                    console.log(password);
                    break
                }
            }

            // Get the user_id from the database, with his credentials
            const query = this.queryBuilder.buildSelectQuery('users', ['id'], {
                pseudonyme: `'${pseudonyme}'`,
                password  : `'${passwordToUse}'`,
            });
            const data = await this.database.fetchData(query);
            if (data.output.length > 0) {
                let userId = data.output[0].id;
                const token = jwt.sign({ userId }, process.env.JWT_SECRET_KEY, { expiresIn: '24h' });
                res.json({ token });
            }
            else { res.status(401).send({output: 'Pseudonyme Or Password Incorrect'}); }
        } else { res.status(401).send({output: 'Pseudonyme Or Password Incorrect'}); }
    }
}

exports.apiAuth = new ApiAuth();
