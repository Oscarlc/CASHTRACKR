import { Request, Response, NextFunction } from "express";
import { body, ExpressValidator, param, validationResult } from "express-validator";
import Budget from "../models/Budget";

declare global {
    namespace Express {
        interface Request {
            budget?: Budget
        }
    }
}

export const validateBudgetId = async (req: Request, res: Response, next: NextFunction) => {

    await param('budgetId')
        .isInt({gt: 0})
        .withMessage('ID no valido')
        .run(req)

    let errors = validationResult(req)
    // En caso que se encuentre un error lo arroja
    if (!errors.isEmpty()) {
        res.status(400).json({errors: errors.array()})
        return
    }

    // Esta es necesaria para que avance a la sig función
    next()
}

export const validateBudgetExists = async (req: Request, res: Response, next: NextFunction) => {

        try {
            const {budgetId} = req.params
            const budget = await Budget.findByPk(budgetId)
            if (!budget) {
                const error = new Error('Presupuesto no encontrado')
                res.status(404).json({error: error.message})
                return
            }
            req.budget = budget
            next()

        } catch (error) {
            // console.log(error);
            res.send(500).json({error: "Hubo un error"})
        }
        
}

export const validateBudgetInput = async (req: Request, res: Response, next: NextFunction) => {

    await body('name')
        .notEmpty().withMessage('El nombre del presupuesto no puede ir vacio')
        .run(req)
    await body('amount')
        .notEmpty().withMessage('El monto es requerido')
        .isNumeric().withMessage('Ingresa un monto valido')
        .isFloat({gt: 0}).withMessage('El presupuesto debe ser mayor a 0')
        .run(req)

    // Esta es necesaria para que avance a la sig función
    next()

}

export function hasAccess(req: Request, res: Response, next: NextFunction) {
    if (req.budget.userId !== req.user.id) {
        const error = new Error("No tienes permiso para acceder a este presupuesto");
        return res.status(403).json({ error: error.message });
    }
    next();
}