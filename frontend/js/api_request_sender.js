import { tokenManager } from './token_manager.js';

/**
 * A class that acts like a bridge from the frontend website to the backend API .\
 * It sends a request to the API, and the response is returned
 */
class ApiRequestSender {
    /**
     * Sends a given query to the database, and waits until the database server responded with data.
     * @param {string} url - API URL
     * @param {string} method - request method to interact with the different routes of the API:
     * GET / POST / DELETE
     * @param {null|Object} headers - object that stores headers to send with the request.
     * It can be (and it is) set to null by default, no headers are send in this case
     * 
     * @throws An error if the response wasn't successful
     * 
     * @returns {Object|Array} the API response of the request
     */
    async send(url, method = 'GET', headers = null) {
        let requestInit = { method: method };
        if (headers) { requestInit.headers = headers; }

        let token = tokenManager.tryGetToken();
        if (token) { requestInit.headers = { ...requestInit.headers, Authorization: `Bearer ${token}` }; }

        try {
            const response = await fetch(url, requestInit);
            if (!response.ok) { throw new Error(`Response Status: ${response.status}`); }

            const responseText = await response.text();
            const result = JSON.parse(responseText);
            return result
        } catch (error) {
            console.error(`An Error Has Occured While Sending A Request To The API: ${error}`);
            return null
        }
    }
}

export const apiRequestSender = new ApiRequestSender();