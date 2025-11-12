import { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";

// en caso que se haya encontrado algun error, esta funcion la cacha y arroja el mensaje
export const handleInputErrors = (req: Request, res: Response, next: NextFunction) => {
    let errors = validationResult(req)
    // En caso que se encuentre un error lo arroja
    if (!errors.isEmpty()) {
        res.status(400).json({errors: errors.array()})
        return
    }

    // Esta es necesaria para que avance a la sig función
    next()
}
    
