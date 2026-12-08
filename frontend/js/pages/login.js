import { apiRequestSender } from '../api_request_sender.js';
import { tokenManager } from '../token_manager.js';

let pseudonymeInput = document.getElementById('pseudonyme-input');
let passwordInput = document.getElementById('password-input');
let submitButton = document.getElementById('submit-button');

submitButton.addEventListener('click', login);

async function login() {
    toggleLoginForm(false);
    const pseudonyme = pseudonymeInput.value;
    const password = passwordInput.value;

    const data = await apiRequestSender.send(`http://127.0.0.1:3000/user/login?pseudonyme=${pseudonyme}&password=${password}`);
    if (data && data.token) { tokenManager.storeToken(data.token); }

    window.location.href = "./index.html";
}

function toggleLoginForm(value = true) {
    pseudonymeInput.disabled = !value;
    passwordInput.disabled = !value;
    submitButton.disabled = !value;
}
toggleLoginForm(true);
