import mysql from "mysql2/promise"
import config from "../config.js"

const connection = mysql.createConnection({
    host: config.dbhost,
    user: config.dbUser,
    password: config.dbPassword,
    database: config.dbName,
    port: config.dbport,
})

const getConnection = () =>{
    return connection;

}

export {getConnection};