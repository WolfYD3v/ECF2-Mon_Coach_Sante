/**
 * A class that contains various methods to build your queries
 * 
 * @method getTableNameAlias
 * @method buildWhereClause
 * @method buildSetClause
 * @method buildSelectClause
 * @method buildUpdateQuery
 * @method buildSelectQuery
 * @method buildInsertQuery
 * @method buildDeleteQuery
 */
class QueryBuilder {
    /**
     * Returns the alias of a table
     * @param tableName name of the table
     * 
     * @returns the alias of the table
     */
    getTableNameAlias(tableName) { return tableName.charAt(0).toLowerCase(); }

    /**
     * Returns the SQL code for a WHERE clause
     * @param tableNameAlias alias of a table
     * @param whereChecksObject object that stores key(s) and value(s) for the WHERE clause
     * 
     * @returns the SQL code for a WHERE clause
     */
    buildWhereClause(tableNameAlias, whereChecksObject) {
        if (Object.keys(whereChecksObject).length <= 0) { return ''; }

        let whereClause = 'WHERE';
        Object.keys(whereChecksObject).forEach(checkKey => {
            whereClause += ` ${tableNameAlias}.${checkKey} = ${whereChecksObject[checkKey]} AND`;
        });

        return whereClause.slice(0, -4) // -4 to delete the last ' AND' from the whereClause
    }

    /**
     * Returns the SQL code for a SET clause
     * @param queryArguments object that stores key(s) and value(s) for the query SET clause
     * 
     * @returns the SQL code for a SET clause
     */
    buildSetClause(queryArguments) {
        if (Object.keys(queryArguments).length <= 0) { return ''; }

        let setClause = '';
        Object.keys(queryArguments).forEach(argument => {
            let argumentValue = queryArguments[argument];
            if (argumentValue !== null) {setClause += `${argument} = ${argumentValue}, `;}
        });

        return setClause.slice(0, -2) // -2 to delete the last ', ' from the setClause
    }

    /**
     * Returns the SQL code for a SELECT clause
     * @param tableNameAlias alias of a table
     * @param rows list that contains every rows that will be fetched (if it contains '*', all rows from the table targeted will be pulled)
     * 
     * @returns the SQL code for a SELECT clause
     */
    buildSelectClause(tableNameAlias, rows) {
        let selectClause = '';
        if (rows.includes('*')) { selectClause += '*'; }
        else {
            rows.forEach(row => { selectClause += `${tableNameAlias}.${row}, `; });
            selectClause = selectClause.slice(0, -2); // -2 to delete the last ', ' from the selectClause
        }

        return selectClause
    }

    /**
     * Creates a query to update data on a database, based on the query arguments it recieves
     * @param tableName name of the targered table
     * @param queryArguments object that stores key(s) and value(s) for the query SET clause
     * @param whereChecksObject object that stores key(s) and value(s) for the WHERE clause
     * 
     * @returns the updating query dynamically created
     */
    buildUpdateQuery(tableName, queryArguments, whereChecksObject) {
        const tableNameAlias = this.getTableNameAlias(tableName);
        let updateQuery = `UPDATE public.${tableName} ${tableNameAlias} `;
        const setClause = this.buildSetClause(queryArguments);
        if (setClause != '') {
            updateQuery += `SET ${setClause} ${this.buildWhereClause(tableNameAlias, whereChecksObject)};`;
            return updateQuery
        }

        return ''
    }

    /**
     * Creates a query to fetch data from the database, based on the rows listed
     * @param tableName name of the targered table
     * @param rows list that contains every rows that will be fetched (if it contains '*', all rows from the table targeted will be pulled)
     * @param whereChecksObject object that stores key(s) and value(s) for the WHERE clause
     * 
     * @returns the fetching query dynamically created
     */
    buildSelectQuery(tableName, rows, whereChecksObject) {
        const tableNameAlias = this.getTableNameAlias(tableName);
        const selectQuery = `SELECT ${this.buildSelectClause(tableNameAlias, rows)} FROM public.${tableName} ${tableNameAlias} ${this.buildWhereClause(tableNameAlias, whereChecksObject)};`;

        return selectQuery
    }

    /**
     * Creates a query to insert data on the database, based on the rows listed
     * @param tableName name of the targered table
     * @param rows object that contains every rows that will be inserted with their name and values
     * 
     * @returns the inserting query dynamically created
     */
    buildInsertQuery(tableName, rows) {
        if (Object.keys(rows).length <= 0) { return '' }

        let values = '';
        let rowsToInsert = '';
        Object.keys(rows).forEach(row => { rowsToInsert += `${row}, `});
        Object.values(rows).forEach(value => { values += `${value}, `});
        const selectQuery = `INSERT INTO public.${tableName}(${rowsToInsert.slice(0, -2)}) VALUES (${values.slice(0, -2)});`;

        return selectQuery
    }

    /**
     * Creates a query to delete data on the database
     * @param tableName name of the targered table
     * @param whereChecksObject object that stores key(s) and value(s) for the WHERE clause
     * 
     * @returns the deleting query dynamically created
     */
    buildDeleteQuery(tableName, whereChecksObject) {
        const tableNameAlias = this.getTableNameAlias(tableName);
        const deleteQuery = `DELETE FROM public.${tableName} ${tableNameAlias} ${this.buildWhereClause(tableNameAlias, whereChecksObject)};`;

        return deleteQuery
    }
}

exports.queryBuilder = new QueryBuilder();