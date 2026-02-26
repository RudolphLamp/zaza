import { pool } from "../../config/database-connect";

export function makePayment(account_id : number, amount : number, method : string){

    //insert payment functionality
    const finalPayment = pool.query(
        `INSERT INTO payments
        (account_id, amount, payment_method)
        VALUES ($1, $2, $3)
        RETURNING reciept_number`,
        [account_id, amount, method]
    );

    //update payment balance
    pool.query(
        `UPDATE municipal_accounts
        SET balance = balance - $1,
        last_payment_date = CURRENT_DATE
        WHERE account_id = $2`,
        [amount, account_id]
    );

    return finalPayment.rows[0];
}