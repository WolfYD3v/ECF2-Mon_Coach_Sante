/**
 * A class to encrypt String data, or verify if a hash contains some data in it.
 */
class Encryption {
    bcrypt = require('bcryptjs');
    salt = 12;

    /**
     * Encrypts String data
     * @param {string} dataToEncrypt - string data (like a password) to encrypt
     * 
     * @throws an error if no dataToEncrypt is given, or if it is not a String
     * 
     * @returns {Promise} the encrypted data given
     */
    async encrypt(dataToEncrypt) {
        console.log(dataToEncrypt);
        console.log(this.salt);
        if (!dataToEncrypt || typeof(dataToEncrypt) !== 'string') { throw new Error('Actual Data To Encrypt Must Be Sent As A String'); }
        const hash = await this.bcrypt.hash(dataToEncrypt, this.salt);
        return hash
    }

    /**
     * Verify if a given hash contains some data in it
     * @param {string} dataToCompare - string data to find in a hash
     * @param {string} hash - encrypted data to compare
     * 
     * @throws an error if no dataToCompare is given, or if it is not a String
     * @throws an error if no hash is given, or if it is not a String
     * 
     * @returns {Promise} if a given hash contains some data in it
     */
    async verify(dataToCompare, hash) {
        if (!dataToCompare || typeof(dataToCompare) !== 'string') { throw new Error('Actual Data To Compare Must Be Sent As A String'); }
        if (!hash || typeof(hash) !== 'string') { throw new Error('Actual Hash Must Be Sent As A String'); }
        const ok = await this.bcrypt.compare(dataToCompare, hash);
        console.log(ok);
        return ok
    }
}

exports.encryption = new Encryption();



async function test() {
    const encryption = new Encryption();
    const dataToHash = 'hash';
    const hash = await encryption.encrypt(dataToHash);
    const verifyA = await encryption.verify(dataToHash, hash);
    const verifyB = await encryption.verify(`${dataToHash}_bis`, hash);
    console.log(`Data To Hash: '${dataToHash}' | Hash: ${hash} | Data To Verify: '${dataToHash}' | Verify: ${verifyA}`);
    console.log(`Data To Hash: '${dataToHash}' | Hash: ${hash} | Data To Verify: '${dataToHash}_bis' | Verify: ${verifyB}`);
}
// test();