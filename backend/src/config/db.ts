// Sequelize es la base de datos
import { Sequelize } from 'sequelize-typescript'
// Dotenv hace disponibles las variables de entorno
import dotenv from "dotenv";

dotenv.config()

export const db = new Sequelize(process.env.DATABASE_URL,{
    models: [__dirname + '/../models/**/*'],
    logging: false,
    dialectOptions: {
        ssl: {
            require: false
        }
    }
})