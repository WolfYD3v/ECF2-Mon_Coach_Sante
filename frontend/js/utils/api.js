import { tokenManager } from './token_manager.js';

const API_BASE = 'http://localhost:3000';

export async function authRequest(url, options = {}, noTokenRequire = true) {
    options.headers = options.headers || {};
    const token = tokenManager.tryGetToken();
    if (token || noTokenRequire) {
        options.headers.Authorization = `Bearer ${token}`;

        let res = await fetch(`${API_BASE}${url}`, options);

        if (res.status === 400 || res.status === 401) {
            console.log('nope.');
            const refreshed = await tokenManager.refreshAccessToken(API_BASE);
            if (refreshed) {
                options.headers.Authorization = `Bearer ${refreshed.token}`;
                res = await fetch(`${API_BASE}${url}`, options);
            }
            else { window.location.href = '/login_page.html'; }
        }
        return await res.json();
    }
    else { window.location.href = '/login_page.html'; }
}
