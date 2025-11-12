import { Request, Response } from "express";
import Budget from "../models/Budget";
import Expense from "../models/Expense";

export class BudgetController {
    static getAll = async (req: Request, res: Response) => {
        try {
            // Dentro de los corchetes se pueden usar todo lo de sql
            // DOC -> https://sequelize.org/docs/v6/core-concepts/model-querying-basics/
            const budgets = await Budget.findAll({
                order: [
                    ['createdAt', 'DESC']
                ],
                where: {
                    userId: req.user.id // Filtrar por el ID del usuario autenticado
                }
            })
            res.json(budgets)
        } catch (error) {
            // console.log(error);
            res.send(500).json({error: "Hubo un error"})
        }
    }
    
    static create = async (req: Request, res: Response) => {
        try {
            const budget = await Budget.create(req.body)
            //            git remote -vif (req.body.name && req.body.amount > 0) {}

            budget.userId = req.user.id; // Asignar el ID del usuario autenticado al presupuesto

            await budget.save();
            res.status(201).json("Presupuesto creado correctamente")
        } catch (error) {
            // console.log(error);
            res.send(500).json({error: "Hubo un error"})
        }
    }

    static getById = async (req: Request, res: Response) => {
        // Con req.params se obtiene el parametro de la URL
        // En el router se definio que esta funcion tiene un parametro dinamico llamado "id"
        // Para obtener el valor de ese parametro se escribe: req.params.id
        // console.log(req.params.id);
        const budget = await Budget.findByPk(req.budget.id, {
            include: [Expense]
        })

        res.json(budget)
        
    }
    
    static updateById = async (req: Request, res: Response) => {

            // Actualiza en la BD
            await req.budget.update(req.body)
            res.json('Presupuesto actualizado correctamente')
    }

    static deleteById = async (req: Request, res: Response) => {

            // Actualiza en la BD
            await req.budget.destroy()
            res.json('Presupuesto eliminado correctamente')
            
    }
}