import { createRequest, createResponse } from "node-mocks-http";
import { ExpensesController } from "../../../controllers/ExpenseController";
import Expense from "../../../models/Expense";
import { expenses } from "../../mocks/expenses";

jest.mock("../../../models/Expense", () => ({
    create: jest.fn().mockResolvedValue({ id: 1, name: 'Test Expense', amount: 100, budgetId: 1 })
}));

describe('ExpensesController.create', () => {
    it('should create an expense and return 201 status', async () => {

        const expenseMock = {
            save: jest.fn().mockResolvedValue(true)
        };

        // Cuando se llama a Expense.create y llega a save, se usa el mock
        (Expense.create as jest.Mock).mockResolvedValue(expenseMock);

        const req = createRequest({
            method: 'POST',
            url: 'api/budgets/:budgetId/expenses',
            body: {
                name: 'Test Expense',
                amount: 100,
            },
            budget: { id: 1 } // Mock budget attached to request
        });
        const res = createResponse();
        await ExpensesController.create(req, res);

        expect(res.statusCode).toBe(201);
        expect(res._getJSONData()).toBe('Gasto agregado correctamente');
        expect(expenseMock.save).toHaveBeenCalled();
        expect(expenseMock.save).toHaveBeenCalledTimes(1);
        expect(Expense.create).toHaveBeenCalledWith(req.body);
    });

    it('should handle errors and return 500 status', async () => {

        const expenseMock = {
            save: jest.fn()
        };

        (Expense.create as jest.Mock).mockRejectedValue(new Error);
        const req = createRequest({
            method: 'POST',
            url: 'api/budgets/:budgetId/expenses',
            body: {
                name: 'Test Expense',
                amount: 100,
            },
            budget: { id: 1 } // Mock budget attached to request
        });
        const res = createResponse();
        await ExpensesController.create(req, res);
        expect(res.statusCode).toBe(500);
        expect(expenseMock.save).not.toHaveBeenCalled();
        expect(res._getJSONData()).toEqual({ error: 'Hubo un error' });
    });
});

describe('ExpensesController.getById', () => {
    it('should return the expense attached to the request', async () => {
        const req = createRequest({
            method: 'GET',
            url: 'api/budgets/:budgetId/expenses/:expenseId',
            expense: expenses[0] // Mock expense attached to request
        });
        const res = createResponse();

        await ExpensesController.getById(req, res);
        expect(res.statusCode).toBe(200);
        expect(res._getJSONData()).toEqual(req.expense);
    });
});

describe('ExpensesController.updateById', () => {
    it('should update the expense and return a success message', async () => {
        const expenseMock = {
            ...expenses[0],
            update: jest.fn().mockResolvedValue(true)
        }
        const req = createRequest({
            method: 'PUT',
            url: 'api/budgets/:budgetId/expenses/:expenseId',
            body: {
                name: 'Updated Expense',
                amount: 150,
            },
            expense: expenseMock // Mock expense with update method attached to request
        });
        const res = createResponse();

        await ExpensesController.updateById(req, res);
        expect(res.statusCode).toBe(200);
        expect(res._getJSONData()).toBe('Gasto actualizado correctamente');
        expect(expenseMock.update).toHaveBeenCalled();
        expect(expenseMock.update).toHaveBeenCalledTimes(1);
        expect(expenseMock.update).toHaveBeenCalledWith(req.body);
    });
});

describe('ExpensesController.deleteById', () => {
    it('should delete the expense and return a success message', async () => {
        const expenseMock = {
            ...expenses[0],
            destroy: jest.fn().mockResolvedValue(true)
        }
        const req = createRequest({
            method: 'DELETE',
            url: 'api/budgets/:budgetId/expenses/:expenseId',
            expense: expenseMock // Mock expense with destroy method attached to request
        });
        const res = createResponse();
        await ExpensesController.deleteById(req, res);
        expect(res.statusCode).toBe(200);
        expect(res._getJSONData()).toBe('Gasto eliminado correctamente');
        expect(expenseMock.destroy).toHaveBeenCalled();
        expect(expenseMock.destroy).toHaveBeenCalledTimes(1);
    });
});