import { createRequest, createResponse } from "node-mocks-http";
import { validateExpenseExists } from "../../../middleware/expense";
import Expense from "../../../models/Expense";
import { expenses } from "../../mocks/expenses";
import { hasAccess } from "../../../middleware/budget";
import { budgets } from "../../mocks/budget";


jest.mock("../../../models/Expense", () => ({
    findByPk: jest.fn()
}));

describe("Expenses Middleware - validateExpenseExists", () => {

    beforeEach(() => {
        // Mock the implementation of findByPk to use the mock expenses data
        (Expense.findByPk as jest.Mock).mockImplementation((id) => {
            // revisa si el id existe en los datos mockeados
            // si existe retorna el objeto, si no retorna null
            // El id se ingresa como string en los params
            const expense = expenses.filter(exp => exp.id === id)[0] ?? null;
            // de esta manera simula la promesa que retorna findByPk
            return Promise.resolve(expense);
        });
    });

    it("should handle a non existen budget", async () => {
        const req = createRequest({
            params: { expenseId: 4 }
        });
        
        const res = createResponse();
        const next = jest.fn();

        await validateExpenseExists(req, res, next);
        expect(res.statusCode).toBe(404);
        expect(res._getJSONData()).toEqual({ error: 'Gasto no encontrado' });
        expect(next).not.toHaveBeenCalled();
    })

    it("should handle an existing budget", async () => {
        const req = createRequest({
            params: { expenseId: 1 }
        });
        const res = createResponse();
        const next = jest.fn();
        await validateExpenseExists(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(next).toHaveBeenCalledTimes(1);
        expect(req.expense).toEqual(expenses[0]);
    })

    it("should hanle internal server error", async () => {
        // Simula un error en la base de datos
        (Expense.findByPk as jest.Mock).mockRejectedValue(new Error);

        const req = createRequest({
            params: { expenseId: 1 }
        });
        const res = createResponse();
        const next = jest.fn();
        
        await validateExpenseExists(req, res, next);
        expect(res.statusCode).toBe(500);
        expect(res._getJSONData()).toEqual({ error: "Hubo un error" });
        expect(next).not.toHaveBeenCalled();
    })

    it(" should prevent unauthorized access", async () => {
        const req = createRequest({
            method: "POST",
            url: "/api/budgets/:budgetId/expenses",
            budget: budgets[0], // presupuesto con id 2
            user: { id: 999 }, // usuario que no es owner del presupuesto
            body: { name: "Expense Test", amount: 3000 }
        });
        const res = createResponse();
        const next = jest.fn();

        hasAccess(req, res, next);
        expect(res.statusCode).toBe(403);
        expect(res._getJSONData()).toEqual({ error: "No tienes permiso para acceder a este presupuesto" });
        expect(next).not.toHaveBeenCalled();
    })
})