import { Request, Response, NextFunction } from "express"
import { body, param, validationResult } from "express-validator"
import Expense from "../models/Expense"

declare global {
    namespace Express {
        interface Request {
            expense?: Expense;
        }
    }
}

export const validateExpenseInput = async (req: Request, res: Response, next: NextFunction) => {

    // En el middleware no se permite la validacion body.notempty.etc
    // Es por eso que se agrega el .run(req)
    await body('name')
        .notEmpty().withMessage('El nombre del gasto no puede ir vacio')
        .run(req)
    await body('amount')
        .notEmpty().withMessage('El monto es requerido')
        .isNumeric().withMessage('Ingresa un monto valido')
        .isFloat({gt: 0}).withMessage('El gasto debe ser mayor a 0')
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

export const validateExpenseId = async (req: Request, res: Response, next: NextFunction) => {
    await param('expenseId')
        .isInt({gt: 0}).withMessage('ID no valido')
        .run(req)

    let errors = validationResult(req)
        // En caso que se encuentre un error lo arroja
        if (!errors.isEmpty()) {
            res.status(400).json({errors: errors.array()})
            return
        }

    next()
}

export const validateExpenseExists = async (req: Request, res: Response, next: NextFunction) => {

    try {
        const {expenseId} = req.params
        const expense = await Expense.findByPk(expenseId)
        if (!expense) {
            const error = new Error('Gasto no encontrado')
            res.status(404).json({error: error.message})
            return
        }
        req.expense = expense
        next()

    } catch (error) {
        // console.log(error);
        res.send(500).json({error: "Hubo un error"})
    }
}