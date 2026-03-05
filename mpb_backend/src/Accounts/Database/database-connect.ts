import { Pool } from "pg";

export const pool = new Pool({
    user : "username",
    host : "localhost",
    database : "database",
    password : "password",
    port : 51212
});
