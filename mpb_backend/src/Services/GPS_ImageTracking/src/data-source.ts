import "reflect-metadata"
import { DataSource } from "typeorm"
import { Fault } from "./entity/Faults"
import { FaultCategory } from "./entity/FaultCategory"
import { FaultImage } from "./entity/FaultImage"
import { GpsLocation } from "./entity/GpsLocation"
import "dotenv/config";

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.HOST,
    port: Number(process.env.PORT),
    username: process.env.USRNAME,
    password: process.env.DBPASSWORD,
    database: process.env.DATABASE,
    synchronize: false,
    logging: true,
    entities: [Fault, FaultCategory, FaultImage, GpsLocation], // Explicit entity list
    migrations: [],
    subscribers: [],
})