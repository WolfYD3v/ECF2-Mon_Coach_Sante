const { Pool } = require('pg');
require('dotenv').config();

/**
 * A class to manage the connexion to a PostgreSQL database, and to fetch and update data from it by sending queries.
 */
class Database {
  pool = new Pool({
    user: process.env.PG_DATABASE_USER,
    password: process.env.PG_DATABASE_PASSWORD,
    host: process.env.PG_DATABASE_HOST,
    port: process.env.PG_DATABASE_PORT,
    database: process.env.PG_DATABASE_NAME
  });

  /**
   * Sends a given query to the database, and waits until the database server responded with data.
   * @param {string} query - given query to be executed
   * 
   * @returns {Object|Array} the data the database server send back after the query was executed
   */
  async query(query) {
    return this.pool.query(query);
  }

  /**
   * Sends a given query by calling the query() method to the database server,
   * to parse the data it gave before being returned.\
   * If an error is catched, his message is written to the console.
   * @param {string} query - given query to fetch data to be executed
   * 
   * @returns {Object|Array|Error} if the query succeed the rows of the data are returned,\
   * if an error has been catched an error message is returned instead
   */
  async fetchData(query) {
    console.log(`Fetch Query: ${query}`);
    let output;

    try {
      const result = await this.query(query);
      output = result.rows;
    } catch(err) {
      let errorMessage = `An Error Has Occured While Reading The Database - ${err}`;
      console.error(`${errorMessage}\n`);
      output = `${errorMessage}\n`;
    }

    return { output: output }
  };

  /**
   * Sends a given query by calling the query() method to the database server,
   * to update the data stored on a database.
   * For every updates, a transaction is opened before the given query is executed.
   * After his execution the transaction is automatically committed.\
   * If an error is catched, his message is written to the console.
   * @param {string} query - given query to update data to be executed
   * 
   * @returns {Object|Array|Error} if the query succeed the rows of the data are returned,\
   * if an error has been catched an error message is returned instead
   */
  async updateData(query) {
    query = `BEGIN TRANSACTION; ${query} COMMIT;`;
    console.log(`Update Query: ${query}`);
    
    try {
      let data = await this.query(query);
    } 
    catch(err) {
      let errorMessage = `An Error Has Occured While Updating The Database - ${err}`;
      console.error(`${errorMessage}\n`);
      return { output: errorMessage }
    }

    return { output: 'Data Updated !' }
  }
}

exports.database = new Database();
