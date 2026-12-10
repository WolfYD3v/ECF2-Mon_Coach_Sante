import { apiRequestSender } from './api_request_sender.js';
import { tokenManager } from './token_manager.js';

function createLoginResponse(success, message = '') {
    return { success: success, message: message };
}

export async function login(pseudonyme, password) {
    try {
        const data = await apiRequestSender.send(`http://127.0.0.1:3000/user/login?pseudonyme=${pseudonyme}&password=${password}`);
        if (data && data.token) {
            tokenManager.storeToken(data.token);
            return createLoginResponse(true)
        }
        else { return createLoginResponse(false, 'Pseudonyme Or Password Incorrect') }
    }
    catch(err) {
        console.error(err);
        return createLoginResponse(false, err)
    }
}