const { database } = require('./database');
const { apiAuth } = require('./api_auth');
const { queryBuilder } = require('./query_builder');
const { encryption } = require('./encryption');
const express = require('express');

const app = express();
const port = 3000;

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



// ------------------------------------------------------------------
// API ROOT ROUTE
//
// nothing is send back from this route
// ------------------------------------------------------------------
app.get('/', async(req, res) => { res.send(''); });



// ------------------------------------------------------------------
// API USERS ROUTES
//
//   - fetch all informations about all the users
//   - create a new user
//   - delete an existing user (with his id in the request header)
// ------------------------------------------------------------------
app.route('/users')
    /* .get(apiAuth.jwtMiddleware, async(req, res) => {
        const query = queryBuilder.buildSelectQuery('users', ['*'], {});
        const data = await database.fetchData(query);
        res.send(data);
    }) */
    .post(apiAuth.jwtMiddleware, async(req, res) => {
        const query = queryBuilder.buildInsertQuery('users', {
            email     : `'${req.query.email}'`,
            pseudonyme: `'${req.query.pseudonyme}'`,
            password  : `'${await encryption.encrypt(req.query.password)}'`,
        });
        const answer = await database.updateData(query);
        res.send(answer);
    })
    .delete(apiAuth.jwtMiddleware, async(req, res) => {
        const query = queryBuilder.buildDeleteQuery('users', { id: getUserIDFromRequestHeaders(req) });
        const answer = await database.updateData(query);
        res.send(answer);
    });

// ------------------------------------------------------------------
// API USER ROUTES
//
//   - allow the user to get his JWT token (with his credentials)
//   - fetch user informations (with his id in the request header)
//   - fetch user records (with his id in the request header)
//   - fetch user objectives (with his id in the request header)
// ------------------------------------------------------------------
app.route('/user')
    .get(apiAuth.jwtMiddleware, async(req, res) => {
        const query = queryBuilder.buildSelectQuery('users', ['*'], { id: getUserIDFromRequestHeaders(req) });
        const data = await database.fetchData(query);
        res.send(data);
    })
    app.route('/user/login').get(async(req, res) => {
        const token = await apiAuth.login(req.query.pseudonyme, req.query.password, res);
        res.send(token);
    })
    app.route('/user/records').get(apiAuth.jwtMiddleware, async(req, res) => {
        const query = queryBuilder.buildSelectQuery('records', ['*'], { user_id: getUserIDFromRequestHeaders(req) });
        const data = await database.fetchData(query);
        res.send(data);
    })
    app.route('/user/objectives').get(apiAuth.jwtMiddleware, async(req, res) => {
        const query = queryBuilder.buildSelectQuery('objectives', ['*'], { user_id: getUserIDFromRequestHeaders(req) });
        const data = await database.fetchData(query);
        res.send(data);
    });



// ------------------------------------------------------------------
// API RECORDS ROUTE
//
//   - fetch every records that exists in the database
// ------------------------------------------------------------------
/* app.route('/records')
    .get(apiAuth.jwtMiddleware, async(req, res) => {
        const query = queryBuilder.buildSelectQuery('records', ['*'], {});
        const data = await database.fetchData(query);
        res.send(data);
    }); */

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
        const query = queryBuilder.buildSelectQuery('records', ['*'], {
                user_id: getUserIDFromRequestHeaders(req),
                id     : req.query.record_id,
            }
        );
        const data = await database.fetchData(query);
        res.send(data);
    })
    .post(apiAuth.jwtMiddleware, async(req, res) => {
        const queryArguments = {
            user_id: validateQueryArgument(getUserIDFromRequestHeaders(req), null),
            weight : validateQueryArgument(req.query.weight, null),
            height : validateQueryArgument(req.query.height, null),
            imc    : validateQueryArgument(req.query.imc, null),
            comment: validateQueryArgument(req.query.comment, null),
        };
        if (queryArguments.comment !== null) { queryArguments.comment = `'${queryArguments.comment}'`; }

        let query = '';
        const updatingRecord = req.query.update_flag > 0;

        if (updatingRecord) {
            query = queryBuilder.buildUpdateQuery('records', queryArguments, {
                user_id: getUserIDFromRequestHeaders(req),
                id     : req.query.id
            });
        }
        else {
            queryArguments.recording_date = 'CURRENT_TIMESTAMP';
            query = queryBuilder.buildInsertQuery('records', queryArguments);
        }
            
        const answer = await database.updateData(query);
        res.send(answer);
    })
    .delete(apiAuth.jwtMiddleware, async(req, res) => {
        let query = queryBuilder.buildDeleteQuery('records', {
            user_id: getUserIDFromRequestHeaders(req),
            id     : req.query.record_id,
        });
        const answer = await database.updateData(query);
        res.send(answer);
    });



// ------------------------------------------------------------------
// API OBJECTIVES ROUTE
//
//   - fetch every objectives that exists in the database
// ------------------------------------------------------------------
/* app.route('/objectives')
    .get(apiAuth.jwtMiddleware, async(req, res) => {
        const query = queryBuilder.buildSelectQuery('objectives', ['*'], {});
        const data = await database.fetchData(query);
        res.send(data);
    }); */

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
        const query = queryBuilder.buildSelectQuery('records', ['*'], { user_id: getUserIDFromRequestHeaders(req) });
        const data = await database.fetchData(query);
        res.send(data[0]);
    })
    .post(apiAuth.jwtMiddleware, async(req, res) => {
        const query = queryBuilder.buildInsertQuery(
            'objectives', {
                user_id: getUserIDFromRequestHeaders(req),
                type_id: req.query.type_id,
                begin_date: 'CURRENT_TIMESTAMP',
                end_date: `CURRENT_TIMESTAMP + '${req.query.duration}' `,
                match_value: req.query.match_value,
                status_id: req.query.status_id,
            }
        );
        const data = await database.updateData(query);
        res.send(data);
    })
    .delete(apiAuth.jwtMiddleware, async(req, res) => {
        const query = queryBuilder.buildDeleteQuery(
            'objectives', {
                user_id: getUserIDFromRequestHeaders(req),
                id     : req.query.objective_id
            }
        );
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
    const query = queryBuilder.buildUpdateQuery('objectives', {status_id: 4}, {
        user_id: getUserIDFromRequestHeaders(req),
        id     : req.query.objective_id
    });
    const data = await database.updateData(query);
    res.send(data);
})
