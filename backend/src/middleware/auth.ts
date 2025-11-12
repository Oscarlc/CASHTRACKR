import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';

declare global {
    namespace Express {
        interface Request {
            user?: User;
        }
    }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    const bearer = req.headers.authorization

    if (!bearer) {
        const error = new Error('No autorizado')
        res.status(401).json({ error: error.message })
        return
    }

    // el berarer viene con el formato "Bearer {token}"
    // por eso se hace el split y se toma solo la segunda parte"
    const token = bearer.split(' ')[1]

    if (!token) {
        const error = new Error('No autorizado')
        res.status(401).json({ error: error.message })
        return
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        // Verifica que la data del token sea correcta
        if (typeof decoded === "object" && decoded.id) {
            req.user = await User.findByPk(decoded.id, {
                attributes: ['id', 'name', 'email']
            });
            next();
        } else {
            res.status(401).json({ error: "Token no valido" });
        }

        return

    } catch (error) {
        res.status(500).json({ error: 'Token no valido' })
        return
    }
}