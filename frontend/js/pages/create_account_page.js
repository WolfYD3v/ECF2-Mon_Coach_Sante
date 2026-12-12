import { login } from '../utils/login.js';
import { formManager } from '../utils/form_manager.js';
import { authRequest } from '../utils/api.js';

let emailInput = document.getElementById('email-input');
let pseudonymeInput = document.getElementById('pseudonyme-input');
let passwordInput = document.getElementById('password-input');
let birthdateInput = document.getElementById('birthdate-input');
let referenceHeightInput = document.getElementById('reference-height-input');
let submitButton = document.getElementById('submit-button');
let error = document.getElementById('error');

document.addEventListener('DOMContentLoaded', async() => {
    formManager.initForm('create-account-form', createAccount);
    initForm();
});

function initForm() {
    toggleLoginForm(true);
    emailInput.value = '';
    pseudonymeInput.value = '';
    passwordInput.value = '';
}

function toggleLoginForm(value = true) {
    emailInput.disabled = !value;
    pseudonymeInput.disabled = !value;
    passwordInput.disabled = !value;
    submitButton.disabled = !value;
}

async function createAccount() {
    toggleLoginForm(false);
    console.log(birthdateInput.value || '');
    console.log(referenceHeightInput.value || '');
    let requestOutput = await authRequest(`/users?email=${emailInput.value}&pseudonyme=${pseudonymeInput.value}&password='${passwordInput.value}'&birth_date=${birthdateInput.value || ''}&reference_size=${referenceHeightInput.value || ''}`, { method: 'POST' });
    console.log(requestOutput);
    if (userCredentialsValid(requestOutput.output)) { await startLogin(); }
}

function userCredentialsValid(data) {
    let valid = true;
    ['email', 'pseudonyme'].forEach(entry => {
        if (data.includes(entry)) {
            error.innerText = `${entry} déjà utilisé`;
            toggleLoginForm(true);
            valid = false;
        }
    });
    
    valid ? error.style.display = 'none' : error.style.display = 'block';
    return valid
}

async function startLogin() {
    const success = await login(pseudonymeInput.value, passwordInput.value);
    if (success.success) { document.location.href = './index.html'; }
    else { loginErrorCallback(success.message); }
}

function loginErrorCallback(error) {
    toggleLoginForm(true);
    console.log(error);
}
