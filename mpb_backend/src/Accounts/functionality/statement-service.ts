import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";
import { pool } from "../../config/database-connect";

export function generateAccountStatement(account_id : number) {
    const accountQuery = pool.query(
        `SELECT * FROM municipal_accounts WHERE account_id = $1`,
        [account_id]
    );
    const account = accountQuery.rows[0];

    const paymentQuery = pool.query(
        `SELECT * FROM payments WHERE account_id = $1`,
        [account_id]
    );
    const payment = paymentQuery.rows;

    const filepath = path.join(process.cwd(), `statement_${account_id}.pdf`);
    const document = new PDFDocument();
    const detail = fs.createWriteStream(filepath);

    document.pipe(detail);

    document.text("Municipal Account Statement");
    document.text(`Account: ${account.account_number}`);
    document.text(`Balance: R${account.balance}`);
    document.moveDown();
    document.text("Payments:");

    payment.forEach((p: { amount: any; payment_date: any; }) => {
        document.text(`R${p.amount} - ${p.payment_date}`);
    });

    document.end();
}