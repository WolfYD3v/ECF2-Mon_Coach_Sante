class TestUser {
    constructor(id) {
        this.id = id;
        this.pseudonyme = `test_user${id}`;
        this.email = `${this.pseudonyme}@email.com`;
        this.password = `${this.pseudonyme}_password`;
    }
}

const BASE_URL = 'http://localhost:3000';
const TEST_USERS = {
    newUser: new TestUser(5000),
    nonExistent: new TestUser(9999),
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

    const response = await fetch(url);
    const j = await response.json()
    return j?.token ?? null;
}

async function registerUser(user) {
    const url = buildUrl('/users', {
        email: user.email,
        pseudonyme: user.pseudonyme,
        password: user.password,
    });

    return await fetch(url, { method: 'POST' });
}

async function fetchCurrentUser(token = null) {
    let res;
    if (token) {
        res = await fetch(buildUrl('/user'), {
            headers: { Authorization: `Bearer ${token}` }
        });
    }
    else { res = await fetch(buildUrl('/user')); }
    
    if (res.status != 200) { return 'Can\'t get data' }
    let data = await res.json();
    return data.output;
}

async function testTokenAttribution(user) {
    console.log('\n--- TESTING TOKEN ATTRIBUTION ---');

    const token = await loginUser(user);
    console.log(`User (id=${user.id}) -> Token:\n`, token);

    return token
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

async function getRecords(token) {
    console.log('\n--- GETTING USER RECORDS ---');
    const url = buildUrl('/user/records');
    const records = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
    });
    
    let data = await records.json();
    console.log(data.output);
    records.elementsCount = data.output.length;
    return data.output.at(-1)
}

async function createRecord(token) {
    console.log('\n--- TESTING USER DATA CREATION (A RECORD) ---');
    const url = buildUrl('/record', {
        user_id: 3,
        recording_date: 'CURRENT_TIMESTAMP',
        weight: 45.3,
        height: 1.76,
        imc: 10.0,
        comment: 'comment',
    });

    const output = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
    });
    console.log(await output.json());
}

async function deleteRecord(token, id) {
    console.log('\n--- TESTING USER DATA DELETION (A RECORD) ---');
    const url = buildUrl('/record', {
        record_id: id,
    });

    const output = await fetch(url, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
    });
    console.log(await output.json());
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
        await getRecords(token);

        // Testing data creation (with a token, a token is asked by the API to do this kind of action)
        await createRecord(token);
        const lastRecord = await getRecords(token);

        // Testing data deletion (with a token, a token is asked by the API to do this kind of action)
        await deleteRecord(token, lastRecord.id);
        await getRecords(token);

        console.log('\nAll Tests Are Passed Successfully !');
    }
    catch(error) { console.error('An Error Have Occured While Running Tests:\n', error); }
}

runTests();
