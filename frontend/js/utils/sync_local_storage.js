import { authRequest } from './api.js';

export async function uploadRecordsFromLocalStorage() {
    let canDeleteData = true;
    
    Object.keys(localStorage).forEach(async(key, idx) => {
        let validKey = parseInt(key, 10);
        if (validKey >= 0) {
            canDeleteData = true;
            console.log(validKey);
            let data = await JSON.parse(localStorage.getItem(key));
            for (let entry of data) {
                let res = await authRequest(`/record?weight=0&height=0&imc=${entry.calculatedIMC}&comment=${entry.comment}`, { method: 'POST' });
                if (res.output.includes('Error')) {
                    canDeleteData = false;
                    console.error(res.output);
                    break
                }
            }
            if (canDeleteData) { localStorage.removeItem(`${key}`); }
        }
    });
}
