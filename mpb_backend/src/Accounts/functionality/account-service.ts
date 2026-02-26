import { pool } from "../../config/database-connect";

export function getAccount(account_id : number){
    
    const searchQuery = pool.query(
        `SELECT * FROM municipal_accounts
        WHERE account_id = $1`,
        [account_id]
    );

    return searchQuery.rows[0];
}