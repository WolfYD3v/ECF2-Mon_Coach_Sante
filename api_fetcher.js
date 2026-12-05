class ApiFetcher {
    async fetchData(url, method = 'GET', body = null, headers = null) {
        let requestInit = { method: method };
        if (headers) { requestInit.headers = headers; }
        if (body) { requestInit.body = body; }

        try {
            const response = await fetch(url, requestInit);
            if (!response.ok) { throw new Error(`Response Status: ${response.status}`); }

            const responseText = await response.text();
            const result = JSON.parse(responseText);
            return result
        } catch (error) {
            console.error(error);
            return null
        }
    }
}

exports.apiFetcher = new ApiFetcher();
