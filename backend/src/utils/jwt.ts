import jwt from "jsonwebtoken"
import dotenv from 'dotenv'
dotenv.config()

export const generateJWT = (id: string) => {
        const token = jwt.sign(
        { id }, // payload
        process.env.JWT_SECRET, // clave secreta
        { expiresIn: '30d' } // tiempo de expiración
    );
    return token;
    
}