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
    tryGetToken() { return localStorage.getItem('jwt_token') || null }

    // ─── Refresh Token (cookie) ────────────────────────────────────────────────

    /**
     * Stores the refresh token in a cookie.
     * @param {string} refreshToken - JWT refresh token
     * @param {number} maxAge - lifetime in seconds (default: 7 days)
     */
    storeRefreshToken(refreshToken, maxAge = 7 * 24 * 60 * 60) {
        document.cookie = `refresh_token=${encodeURIComponent(refreshToken)}; path=/; max-age=${maxAge}; SameSite=Strict`;
    }

    /**
     * Returns the stored refresh token from the cookie.
     * @returns {string|null}
     */
    tryGetRefreshToken() {
        const match = document.cookie.match(/(?:^|;\s*)refresh_token=([^;]*)/);
        return match ? decodeURIComponent(match[1]) : null;
    }

    /**
     * Clears the refresh token from the cookie (sets expiry in the past).
     */
    clearRefreshToken() { document.cookie = 'refresh_token=; path=/; max-age=0; SameSite=Strict'; }

    // ─── Refresh Flow ──────────────────────────────────────────────────────────

    /**
     * Calls the /refresh endpoint to get a new access token.
     * The refresh token is read from the cookie and sent in the request.
     * On success, both tokens are updated.
     *
     * @param {string} apiBase - base URL of the API (e.g. 'http://localhost:3000')
     * @returns {Promise<{token: string, refreshToken: string}|null>}
     */
    async refreshAccessToken(apiBase) {
        const refreshToken = this.tryGetRefreshToken();
        if (!refreshToken) return null;

        try {
            const res = await fetch(`${apiBase}/user/refresh_login`, {
                method: 'POST',
                credentials: 'include', // envoie le cookie
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken })
            });

            if (!res.ok) {
                this.clearAllTokens();
                return null;
            }

            const data = await res.json();
            this.storeToken(data.token);
            this.storeRefreshToken(data.refreshToken);
            return data;
        } catch {
            return null;
        }
    }

    // ─── Cleanup ───────────────────────────────────────────────────────────────

    /**
     * Clears both the access token and the refresh token.
     */
    clearAllTokens() {
        localStorage.removeItem('jwt_token');
        this.clearRefreshToken();
    }
}

export const tokenManager = new TokenManager();