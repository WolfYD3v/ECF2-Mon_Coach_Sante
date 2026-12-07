class TestUser {
    constructor(id) {
        this.id = id;
        this.pseudonyme = `test_user${id}`;
        this.email = `${this.pseudonyme}@email.com`;
        this.password = `${this.pseudonyme}_password`;
    }
}

const { apiRequestSender } = require('../api_request_sender');

const BASE_URL = 'http://localhost:3000';
const TEST_USERS = {
    newUser: new TestUser(10),
    nonExistent: new TestUser(999),
};

function buildUrl(path, queryParams = {}) {
    const params = new URLSearchParams(queryParams);
    const queryString = params.toString();
    return queryString ? `${BASE_URL}${path}?${queryString}` : `${BASE_URL}${path}`;
}

async function loginUser(user) {
    const url = buildUrl('/user/login', {
        pseudonyme: user.pseudonyme,
        password: user.password,
    });

    const response = await apiRequestSender.fetchData(url);
    return response?.token ?? null;
}

async function registerUser(user) {
    const url = buildUrl('/users', {
        email: user.email,
        pseudonyme: user.pseudonyme,
        password: user.password,
    });

    return await apiRequestSender.fetchData(url, 'POST', null, null);
}

async function fetchCurrentUser(token = null) {
    const headers = token ? { Authorization: `Bearer ${token}` } : null;
    return await apiRequestSender.fetchData(buildUrl('/user'), 'GET', null, headers);
}

async function testTokenAttribution(user) {
    console.log('\n--- TESTING TOKEN ATTRIBUTION ---');

    const token = await loginUser(user);
    console.log(`User (id=${user.id}) -> Token:\n`, token);

    return token ? token : null;
}

async function testDataFetching(token) {
    console.log('\n--- TESTING USER DATA FETCHING ---');

    const dataWithToken = await fetchCurrentUser(token);
    console.log('With A Valid Token:\n', dataWithToken, '\n');

    const dataWithoutToken = await fetchCurrentUser();
    console.log('Without A Valid Token:\n', dataWithoutToken);
}

async function testNewUserCreation(user) {
    console.log(`\n--- TESTING NEW USER CREATION (id=${user.id}) ---`);

    const creationResponse = await registerUser(user);
    console.log('Creation Response :\n', creationResponse?.output ?? creationResponse);

    if (!creationResponse) {
        const token = await loginUser(user);
        console.log(`New User Token (id=${user.id}):\n`, token);
    }
}

async function getObjecives(token) {
    console.log('\n--- GETTING USER OBJECTIVES ---');
    const url = buildUrl('/user/objectives');
    const objectives = await apiRequestSender.fetchData(url, 'GET', null, {
        Authorization: `Bearer ${token}`
    })
    objectives.elementsCount = objectives.output.length;

    console.log(objectives);
    return objectives.output.at(-1)
}

async function createObjecive(token) {
    console.log('\n--- TESTING USER DATA CREATION (AN OBJECTIVE) ---');
    const url = buildUrl('/objective', {
        type_id: 1,
        duration: '1 year',
        match_value: 50.0,
        status_id: 1,
    });

    const output = await apiRequestSender.fetchData(url, 'POST', null, {
        Authorization: `Bearer ${token}`
    });
    console.log(output);
}

async function deleteObjecive(token, objectiveId) {
    console.log('\n--- TESTING USER DATA DELETION (AN OBJECTIVE) ---');
    const url = buildUrl('/objective', {
        objective_id: objectiveId,
    });

    const output = await apiRequestSender.fetchData(url, 'DELETE', null, {
        Authorization: `Bearer ${token}`
    });
    console.log(output);
}

async function runTests() {
    try {
        console.log('Tesing API...');
        // Testing user creation (without a token, because a new user does not have a token yet)
        await testNewUserCreation(TEST_USERS.newUser);
        await testNewUserCreation(TEST_USERS.newUser);

        // Testing token attribution
        const token = await testTokenAttribution(TEST_USERS.newUser);
        await testTokenAttribution(TEST_USERS.nonExistent);

        // Testing data fetching (with a token, a token is asked by the API to do this kind of action)
        await testDataFetching(token);
        await getObjecives(token);

        // Testing data creation (with a token, a token is asked by the API to do this kind of action)
        await createObjecive(token);
        const lastObjective = await getObjecives(token);

        // Testing data deletion (with a token, a token is asked by the API to do this kind of action)
        await deleteObjecive(token, lastObjective.id);
        await getObjecives(token);

        console.log('\nAll Tests Are Passed Successfully !');
    } catch (error) { console.error('An Error Have Occured While Running Tests:\n', error); }
}

runTests();
