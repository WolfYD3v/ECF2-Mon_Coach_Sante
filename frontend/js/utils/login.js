import { tokenManager } from './token_manager.js';
import { authRequest } from './api.js';


function createLoginResponse(success, message = '') {
    return { success: success, message: message };
}

export async function login(pseudonyme, password) {
    try {
        console.log(pseudonyme);
        console.log(password);
        const data = await authRequest(`/user/login?pseudonyme=${pseudonyme}&password=${password}`);
        if (data && data.token) {
            tokenManager.storeToken(data.token);
            return createLoginResponse(true)
        }
        else { return createLoginResponse(false, data.message || 'error') }
    }
    catch(err) {
        console.error(err);
        return createLoginResponse(false, err)
    }
}