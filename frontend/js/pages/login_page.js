import { login } from '../login.js';
import { formManager } from '../form_manager.js';

let pseudonymeInput = document.getElementById('pseudonyme-input');
let passwordInput = document.getElementById('password-input');
let submitButton = document.getElementById('submit-button');

document.addEventListener('DOMContentLoaded', () => {
    formManager.initForm('login-form', startLogin);
    initForm();
});

function initForm() {
    toggleLoginForm(true);
    pseudonymeInput.value = '';
    passwordInput.value = '';
}

function toggleLoginForm(value = true) {
    pseudonymeInput.disabled = !value;
    passwordInput.disabled = !value;
    submitButton.disabled = !value;
}

async function startLogin() {
    toggleLoginForm(false);
    const success = await login(pseudonymeInput.value, passwordInput.value);
    if (success.success) { document.location.href = './index.html'; }
    else { loginErrorCallback(success.message); }
}

function loginErrorCallback(error) {
    toggleLoginForm(true);
    console.log(error);
}
