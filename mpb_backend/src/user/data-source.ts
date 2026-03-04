import { DataSource } from "typeorm";
import dotenv from "dotenv";
import { Account } from "./entity/Account";
import { AccountLinks } from "./entity/AccountLinks";
import { AuditLogs } from "./entity/AuditLogs";
import { AuthOtps } from "./entity/AuthOtps";
import { Permissions } from "./entity/Permissions";
import { PlaceHolderMunicipalAccounts } from "./entity/PlaceHolderMunicipalAccounts";
import { Roles } from "./entity/Roles";
import { Session } from "./entity/Session";
import { Users } from "./entity/Users";
import { Verification } from "./entity/Verification";
import { AuthUser } from "./entity/AuthUser";

dotenv.config({path:"./src/user/.env"});

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT!),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    synchronize: false,
    logging: true,
    entities: [AuthUser, Account, AccountLinks, AuditLogs, AuthOtps,
        Permissions, PlaceHolderMunicipalAccounts, Roles, Session,
        Users, Verification],
    migrationsRun: false,
    // subscribers: [],
    // migrations: [],
});


