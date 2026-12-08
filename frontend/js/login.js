import { apiRequestSender } from './api_request_sender.js';
import { tokenManager } from './token_manager.js';

export async function login(pseudonyme, password) {
    try {
        const data = await apiRequestSender.send(`http://127.0.0.1:3000/user/login?pseudonyme=${pseudonyme}&password=${password}`);
        if (data && data.token) {
            tokenManager.storeToken(data.token);
            return true
        }
        else { return false }
    }
    catch(err) {
        console.error(err);
        return false
    }
}