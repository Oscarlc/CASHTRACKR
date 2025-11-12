import { createRequest, createResponse } from "node-mocks-http";
import { BudgetController } from "../../../controllers/BudgetController";
import { budgets } from "../../mocks/budget";
import Budget from "../../../models/Budget";
import Expense from "../../../models/Expense";

// Mockear el modelo Budget
jest.mock('../../../models/Budget', () => ({
    findAll: jest.fn(),
    create: jest.fn(),
    findByPk: jest.fn()
}))



describe('BudgetController.getAll', () => {

    beforeEach(() => {
        // Reiniciar los mocks antes de cada test
        (Budget.findAll as jest.Mock).mockReset();
        // Mockear la implementacion de Budget.findAll para que filtre por userId en cada test
        (Budget.findAll as jest.Mock).mockImplementation((options) => {
            const updatedBudgets = budgets.filter(budget => budget.userId === options.where.userId);
            return Promise.resolve(updatedBudgets);
        })
    });

    it('should return 2 budgets for user with ID 1', async () => {
        /* 
        Esto se utiliza para mockear la respuesta de la BD
        Es decir, cuando se llame a Budget.findAll, en lugar de ir a la BD, va a devolver este array de budgets
        */

        // Crear una solicitud simulada
        const req = createRequest({
            method: 'GET',
            url: '/api/budgets',
            user: { id: 1 } // Simular un usuario autenticado con ID 1
        });
        // Respuiesta simulada
        const res = createResponse();

/*         // Filtrar los presupuestos para que solo devuelva los del usuario con ID 1
        // Crea un nuevo array con los presupuestos del usuario autenticado
        const updatedBudgets = budgets.filter(budget => budget.userId === req.user.id);

        // Mockear Budget.findAll para que devuelva los presupuestos de prueba
        (Budget.findAll as jest.Mock).mockResolvedValue(updatedBudgets); */
        await BudgetController.getAll(req, res);

        const data = res._getJSONData();
        expect(data.length).toBe(2);
        expect(res.statusCode).toBe(200);
        expect(data).not.toBe(404)
    })

    it('should return 1 budgets for user with ID 2', async () => {
        /* 
        Esto se utiliza para mockear la respuesta de la BD
        Es decir, cuando se llame a Budget.findAll, en lugar de ir a la BD, va a devolver este array de budgets
        */

        // Crear una solicitud simulada
        const req = createRequest({
            method: 'GET',
            url: '/api/budgets',
            user: { id: 2 } // Simular un usuario autenticado con ID 2
        });
        // Respuiesta simulada
        const res = createResponse();

/*         // Filtrar los presupuestos para que solo devuelva los del usuario con ID 2
        // Crea un nuevo array con los presupuestos del usuario autenticado
        const updatedBudgets = budgets.filter(budget => budget.userId === req.user.id);

        // Mockear Budget.findAll para que devuelva los presupuestos de prueba
        (Budget.findAll as jest.Mock).mockResolvedValue(updatedBudgets); */
        await BudgetController.getAll(req, res);

        const data = res._getJSONData();
        expect(data.length).toBe(1);
        expect(res.statusCode).toBe(200);
        expect(data).not.toBe(404)
    })

    it('should return 0 budgets for user with ID 3', async () => {
        /* 
        Esto se utiliza para mockear la respuesta de la BD
        Es decir, cuando se llame a Budget.findAll, en lugar de ir a la BD, va a devolver este array de budgets
        */

        // Crear una solicitud simulada
        const req = createRequest({
            method: 'GET',
            url: '/api/budgets',
            user: { id: 3 } // Simular un usuario autenticado con ID 3
        });
        // Respuiesta simulada
        const res = createResponse();

/*         // Filtrar los presupuestos para que solo devuelva los del usuario con ID 3
        // Crea un nuevo array con los presupuestos del usuario autenticado
        const updatedBudgets = budgets.filter(budget => budget.userId === req.user.id);

        // Mockear Budget.findAll para que devuelva los presupuestos de prueba
        (Budget.findAll as jest.Mock).mockResolvedValue(updatedBudgets); */
        await BudgetController.getAll(req, res);

        const data = res._getJSONData();
        expect(data.length).toBe(0);
        expect(res.statusCode).toBe(200);
        expect(data).not.toBe(404)
    })

    it('should handle errors in getAll budgets', async () => {
        // Crear una solicitud simulada
        const req = createRequest({
            method: 'GET',
            url: '/api/budgets',
            user: { id: 100 } // Simular un usuario autenticado con ID 100
        });
        // Respuiesta simulada
        const res = createResponse();
        // Mockear Budget.findAll para que lance un error
        (Budget.findAll as jest.Mock).mockRejectedValue(new Error);
        await BudgetController.getAll(req, res);

        const data = res._getJSONData();
        expect(res.statusCode).toBe(500);
        expect(data).toEqual({ error: "Hubo un error" });
    })
});

describe('BudgetController.create', () => {
    it('should create a new budget', async () => {

    const mockBudget = {
        save: jest.fn().mockResolvedValue(true)
    };
    (Budget.create as jest.Mock).mockResolvedValue(mockBudget);

        // Crear una solicitud simulada
        const req = createRequest({
            method: 'POST',
            url: '/api/budgets',
            user: { id: 1 }, // Simular un usuario autenticado con ID 1
            body: { name: 'Nuevo Presupuesto', amount: 1000 }
        });
        // Respuiesta simulada
        const res = createResponse();
        await BudgetController.create(req, res);

        const data = res._getJSONData();
            expect(res.statusCode).toBe(201);
            expect(data).toBe("Presupuesto creado correctamente")
            expect(mockBudget.save).toHaveBeenCalled();
            expect(mockBudget.save).toHaveBeenCalledTimes(1);
            expect(Budget.create).toHaveBeenCalledWith(req.body);
        });

    it('should handle errors in create budget', async () => {

    const mockBudget = {
        save: jest.fn()
    };
    (Budget.create as jest.Mock).mockRejectedValue(new Error);

        // Crear una solicitud simulada
        const req = createRequest({
            method: 'POST',
            url: '/api/budgets',
            user: { id: 1 }, // Simular un usuario autenticado con ID 1
            body: { name: 'Nuevo Presupuesto', amount: 1000 }
        });
        // Respuiesta simulada
        const res = createResponse();

        // Mockear Budget.create para que lance un error
        (Budget.create as jest.Mock).mockRejectedValue(new Error);
        await BudgetController.create(req, res);
        const data = res._getJSONData();
            expect(res.statusCode).toBe(500);
            expect(data).toEqual({ error: "Hubo un error" });
            expect(mockBudget.save).not.toHaveBeenCalled();
            expect(Budget.create).toHaveBeenCalledWith(req.body);
        })
});

describe('BudgetController.getById', () => {

    beforeEach(() => {
        (Budget.findByPk as jest.Mock).mockImplementation((id) => {
            const budget = budgets.filter(budget => budget.id === id)[0];
            return Promise.resolve(budget);
        });
    });

    it('should return a budget by ID 1 and 3 expenses', async () => {
        
        const req = createRequest({
            method: 'GET',
            url: '/api/budgets/:budgetId',
            budget: { id: 1 }
        });
        const res = createResponse();

        await BudgetController.getById(req, res);

        const data = res._getJSONData();
        
        expect(res.statusCode).toBe(200);
        expect(data.expenses.length).toBe(3);
        expect(Budget.findByPk).toHaveBeenCalled()
        expect(Budget.findByPk).toHaveBeenCalledTimes(1)
        expect(Budget.findByPk).toHaveBeenCalledWith(req.budget.id, { include: [Expense]})
    });

    it('should return a budget by ID 2 and 2 expenses', async () => {
        
        const req = createRequest({
            method: 'GET',
            url: '/api/budgets/:budgetId',
            budget: { id: 2 }
        });
        const res = createResponse();

        await BudgetController.getById(req, res);

        const data = res._getJSONData();

        expect(res.statusCode).toBe(200);
        expect(data.expenses.length).toBe(2);
    });

    it('should return a budget by ID 3 and 0 expenses', async () => {
        
        const req = createRequest({
            method: 'GET',
            url: '/api/budgets/:budgetId',
            budget: { id: 3 }
        });

        const res = createResponse();

        await BudgetController.getById(req, res);
        
        const data = res._getJSONData();
        expect(res.statusCode).toBe(200);
        expect(data.expenses.length).toBe(0);

    });
});

describe('BudgetController.updateById', () => {

    it('should update a budget by ID', async () => {
        const mockBudget = {
            update: jest.fn().mockResolvedValue(true)
        };

        const req = createRequest({
            method: 'PUT',
            url: '/api/budgets/:budgetId',
            budget: mockBudget, // Simula lo que haría el middleware
            body: { name: 'Presupuesto Actualizado', amount: 2000 }
        });
        const res = createResponse();

        await BudgetController.updateById(req, res);
        const data = res._getJSONData();

        expect(res.statusCode).toBe(200);
        expect(data).toBe('Presupuesto actualizado correctamente');
        expect(mockBudget.update).toHaveBeenCalled();
        expect(mockBudget.update).toHaveBeenCalledTimes(1);
        expect(mockBudget.update).toHaveBeenCalledWith(req.body);
    });
});

describe('BudgetController.deleteById', () => {

    it('should delete a budget by ID', async () => {
        const mockBudget = {
            destroy: jest.fn().mockResolvedValue(true)
        };
        const req = createRequest({
            method: 'DELETE',
            url: '/api/budgets/:budgetId',
            budget: mockBudget // Simula lo que haría el middleware
        });
        const res = createResponse();
        await BudgetController.deleteById(req, res);
        const data = res._getJSONData();
        expect(res.statusCode).toBe(200);
        expect(data).toBe('Presupuesto eliminado correctamente');
        expect(mockBudget.destroy).toHaveBeenCalled();
        expect(mockBudget.destroy).toHaveBeenCalledTimes(1);
    });
});
