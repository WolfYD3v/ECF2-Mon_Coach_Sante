import { login } from '../utils/login.js';
import { formManager } from '../utils/form_manager.js';
import { authRequest } from '../utils/api.js';

let emailInput = document.getElementById('email-input');
let pseudonymeInput = document.getElementById('pseudonyme-input');
let passwordInput = document.getElementById('password-input');
let submitButton = document.getElementById('submit-button');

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
    let e = await authRequest(`/users?email=${emailInput.value}&pseudonyme=${pseudonymeInput.value}&password='${passwordInput.value}'`, {
        method: 'POST',
    });
    console.log(e);
    await startLogin();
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