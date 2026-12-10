const { database } = require('./database');
const { apiAuth } = require('./api_auth');
const { encryption } = require('./encryption');
const express = require('express');
const { initAppCORS } = require('./cors_setup');

const app = express();
const port = 3000;

initAppCORS(app);
app.use(express.json());
app.listen(port, async() => {
    console.log(`StartAPP HR API - Express Server Ready At : localhost:${port}/`);
});



/**
 * Validates if a given query argument is null or not.
 * @param {any} argument - query argument
 * @param {any|null} falseCaseArgument - can be defined by the user, but has a value set on null by default
 * 
 * @returns {any} the query argument if it is not null, or the falseCaseArgument version if the argument is null
 */
function validateQueryArgument(argument, falseCaseArgument = null) {
    if (!argument) { return falseCaseArgument }
    return argument
};

/**
 * Try to get the userId from the headers of a request
 * @param {Request} req request object of the request
 * 
 * @returns {Number} the userId stored in the headers of the request object if it is set, or null if not
 */
function getUserIDFromRequestHeaders(req) { return validateQueryArgument(req.headers.userId, null) };

function formatTableName(initialName) {
    let formatedName = '';
    for (char of initialName.toString()) {
        console.log(initialName);
        if (char !== char.toLowerCase()) { formatedName += `_${char.toLowerCase()}`; }
        else { formatedName += char; }
    }
    
    return formatedName
}



// ------------------------------------------------------------------
// API ROOT ROUTE
//
// nothing is send back from this route
// ------------------------------------------------------------------
app.get('/', async(req, res) => { res.send(''); });



// ------------------------------------------------------------------
// API USERS ROUTES
//
//   - create a new user
//   - delete an existing user (with his id in the request header)
// ------------------------------------------------------------------
app.route('/users')
    .post(async(req, res) => {
        const password = await encryption.encrypt(req.query.password);
        const query = `INSERT INTO public.users(email, pseudonyme, password) VALUES ('${req.query.email}', '${req.query.pseudonyme}', '${password}');`;
        const answer = await database.updateData(query);
        res.send(answer);
    })
    .delete(apiAuth.jwtMiddleware, async(req, res) => {
        
        const query = `DELETE FROM public.users u WHERE u.id = ${getUserIDFromRequestHeaders(req)};`;
        const answer = await database.updateData(query);
        res.send(answer);
    });

// ------------------------------------------------------------------
// API USER ROUTES
//
//   - fetch user informations (with his id in the request header)
//   - allow the user to get his JWT token (with his credentials)
//   - fetch user records (with his id in the request header)
//   - fetch user objectives (with his id in the request header)
// ------------------------------------------------------------------
app.route('/user')
    .get(apiAuth.jwtMiddleware, async(req, res) => {
        const query = `SELECT u.email, u.pseudonyme, u.password, u.birth_date, u.reference_size FROM public.users u WHERE u.id = ${getUserIDFromRequestHeaders(req)};`;
        const data = await database.fetchData(query);
        res.send(data);
    })
    app.route('/user/login').get(async(req, res) => {
        const token = await apiAuth.login(req.query.pseudonyme, req.query.password, res);
        res.send(token);
    })
    app.route('/user/refresh_login').post(async (req, res) => {
        const token = req.cookies?.refresh_token;
        if (!token) { return res.status(401).json({ message: 'No refresh token' }); }
        try {
            const decoded = jwt.verify(token, REFRESH_SECRET);
            // Vérifier en base que le token n'est pas révoqué, puis émettre un nouvel access token
            const newAccessToken = jwt.sign({ userId: decoded.userId }, ACCESS_SECRET, { expiresIn: '15m' });
            return res.json({ accessToken: newAccessToken });
        } catch { return res.status(401).json({ message: 'Invalid refresh token' }); }
    })
    app.route('/user/records').get(apiAuth.jwtMiddleware, async(req, res) => {
        const query = `SELECT r.id, r.recording_date, r.weight, r.height, r.imc, r.comment FROM public.records r WHERE r.user_id = ${getUserIDFromRequestHeaders(req)} ORDER BY r.recording_date DESC;`;
        const data = await database.fetchData(query);
        res.send(data);
    })
    app.route('/user/objectives').get(apiAuth.jwtMiddleware, async(req, res) => {
        const query = `SELECT o.id, ot.name AS type_name, ot.description AS type_description, o.begin_date, o.end_date, o.match_value, os.name AS status FROM public.objectives o JOIN objective_status os ON os.id = o.status_id JOIN objective_types ot ON ot.id = o.type_id WHERE o.user_id = ${getUserIDFromRequestHeaders(req)};`;
        const data = await database.fetchData(query);
        res.send(data);
    });



// ------------------------------------------------------------------
// API RECORD ROUTE
//
//   - fetch every records created by a user (with his id in the
//          request header)
//   - create a new record, associated to a user (with his id in the
//          request header)
//   - update existing user record data (with the id of a user in
//          the request header, and the id of the record)
//   - delete a user record from the database (with the id of a user
//          in the request header, and the id of the record)
// ------------------------------------------------------------------
app.route('/record')
    .get(apiAuth.jwtMiddleware, async(req, res) => {
        const query = `SELECT r.id, r.recording_date, r.weight, r.height, r.imc, r.comment FROM public.records r WHERE r.user_id = ${getUserIDFromRequestHeaders(req)} AND r.id = ${req.query.record_id};`;
        const data = await database.fetchData(query);
        res.send({ output: data.output[0] });
    })
    .post(apiAuth.jwtMiddleware, async(req, res) => {
        const queryArguments = {
            userId : validateQueryArgument(getUserIDFromRequestHeaders(req), null),
            weight : validateQueryArgument(req.query.weight, null),
            height : validateQueryArgument(req.query.height, null),
            imc    : validateQueryArgument(req.query.imc, null),
            comment: validateQueryArgument(req.query.comment, null),
        };
        if (queryArguments.comment !== null) { queryArguments.comment = `'${queryArguments.comment}'`; }

        let query = '';
        const updatingRecord = req.query.update_flag > 0;

        if (updatingRecord) {
            let rowsToUpdate = ''
            let rowId = 0;
            const rows = Object.keys(queryArguments);
            rows.forEach(row => {
                let rowValue = queryArguments[row];
                console.log(row);
                if (rowValue !== null) {rowsToUpdate += `${formatTableName(rows[rowId])} = ${rowValue}, `;}
                id++;
            });
            if (rowsToUpdate != '') { rowsToUpdate = rowsToUpdate.slice(0, -2); }

            query = `UPDATE public.records r SET ${r} WHERE r.user_id = ${getUserIDFromRequestHeaders(req)} AND r.id = ${req.query.record_id};`;
        }
        else {
            queryArguments.recordingDate = 'CURRENT_TIMESTAMP';
            query = `INSERT INTO public.records(user_id, weight, height, imc, comment, recording_date) VALUES (${queryArguments.userId}, ${queryArguments.weight}, ${queryArguments.height}, ${queryArguments.imc}, ${queryArguments.comment}, ${queryArguments.recordingDate});`;
        }
            
        const answer = await database.updateData(query);
        res.send(answer);
    })
    .delete(apiAuth.jwtMiddleware, async(req, res) => {
        const query = `DELETE FROM public.records r WHERE r.user_id = ${getUserIDFromRequestHeaders(req)} AND r.id = ${req.query.record_id};`;
        const answer = await database.updateData(query);
        res.send(answer);
    });



// ------------------------------------------------------------------
// API OBJECTIVE ROUTE
//
//   - fetch every objectives created by a user (with his id in the
//          request header)
//   - create a new objective, associated to a user (with his id in
//          the request header)
//   - delete a user record from the database (with the id of a user
//          in the request header, and the id of the objective)
// ------------------------------------------------------------------
app.route('/objective')
    .get(apiAuth.jwtMiddleware, async(req, res) => {
        const query = `SELECT o.id, ot.name AS type_name, ot.description AS type_description, o.begin_date, o.end_date, o.match_value, os.name AS status FROM public.objectives o JOIN objective_status os ON os.id = o.status_id JOIN objective_types ot ON ot.id = o.type_id WHERE o.user_id = ${getUserIDFromRequestHeaders(req)} AND o.id = ${req.query.objective_id};`;
        const data = await database.fetchData(query);
        res.send({ output: data.output[0] });
    })
    .post(apiAuth.jwtMiddleware, async(req, res) => {
        const query = `INSERT INTO public.objectives(user_id, type_id, begin_date, end_date, match_value, status_id) VALUES (${getUserIDFromRequestHeaders(req)}, ${req.query.type_id}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + '${req.query.duration}', ${req.query.match_value}, ${req.query.status_id});`;
        const data = await database.updateData(query);
        res.send(data);
    })
    .delete(apiAuth.jwtMiddleware, async(req, res) => {
        const query = `DELETE FROM public.objectives o WHERE o.user_id = ${getUserIDFromRequestHeaders(req)} AND o.id = ${req.query.objective_id};`;
        const data = await database.updateData(query);
        res.send(data);
    });

// ------------------------------------------------------------------
// API GIVE UP OBJECTIVE ROUTE
//
//   - update the value of public.objective_status 'status_id'
//          to the id of an entry of public.objective_status
//          (where the name is 'abandonné') of an objective 
//          (with the id of a user in the request header, and the
//           id of the objective)
// ------------------------------------------------------------------
app.route('/objective/giveup').post(apiAuth.jwtMiddleware, async(req, res) => {
    const query = `UPDATE public.objectives SET status_id = 4 WHERE user_id = ${getUserIDFromRequestHeaders(req)} AND id = ${req.query.objective_id};`;
    const data = await database.updateData(query);
    res.send(data);
});
