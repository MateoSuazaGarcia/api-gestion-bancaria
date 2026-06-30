import { config } from "dotenv";

config()

export default {
    dbUser : process.env.DB_USER,
    dbPassword : process.env.DB_PASSWORD,
    dbName : process.env.DB_NAME,
    dbport : process.env.DB_PORT,
    dbhost : process.env.DB_HOST

}

export {config};