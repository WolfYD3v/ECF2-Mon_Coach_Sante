/**
 * A class that manages the avaibality of the user's JWT Token all around the website in one system
 */
class TokenManager {
    /**
     * Stores the given token in the LocalStorage, in a dedicated location .\
     * If a token is already stored in this location, it will be overriden or not based on if it can or not
     * @param {string} token - JWT token to store
     * @param {boolean} allowOverride - allows or not the token override
     */
    storeToken(token, allowOverride = true) {
        if (!this.tryGetToken() || allowOverride) { localStorage.setItem('jwt_token', token); }
    }

    /**
     * Try to returns the stored token from it's location
     * 
     * @returns the token as a string if it is stored, or null if it isn't
     */
    tryGetToken() {
        const token = localStorage.getItem('jwt_token');
        return token ? token : null
    }
}

export const tokenManager = new TokenManager();