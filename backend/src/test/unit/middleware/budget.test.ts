import { createRequest, createResponse } from "node-mocks-http";
import { hasAccess, validateBudgetExists } from "../../../middleware/budget";
import Budget from "../../../models/Budget";
import { budgets } from "../../mocks/budget";

jest.mock('../../../models/Budget', () => ({
    findByPk: jest.fn()
}));


describe('budget - validateBudgetExists', () => {
    it('should handle non existent budget', async () => {
        (Budget.findByPk as jest.Mock).mockResolvedValue(null);
        const req = createRequest({
            params: { budgetId: 1 }
        });
        const res = createResponse();
        const next = jest.fn();

        await validateBudgetExists(req, res, next);
        expect(res.statusCode).toBe(404);
        expect(res._getJSONData()).toEqual({ error: 'Presupuesto no encontrado' });
        expect(next).not.toHaveBeenCalled();
    });

    it('should proceed to next middleware if budget exists', async () => {
        (Budget.findByPk as jest.Mock).mockResolvedValue(budgets[0]);
        const req = createRequest({
            params: { budgetId: 1 }
        });
        const res = createResponse();
        const next = jest.fn();

        await validateBudgetExists(req, res, next);
        expect(res.statusCode).toBe(200);
        expect(next).toHaveBeenCalled();
        expect(req.budget).toEqual(budgets[0]);
    });

    it('should handle errors gracefully', async () => {
        (Budget.findByPk as jest.Mock).mockRejectedValue(new Error);
        const req = createRequest({
            params: { budgetId: 1 }
        });
        const res = createResponse();

        const next = jest.fn();
        await validateBudgetExists(req, res, next);

        expect(res.statusCode).toBe(500);
        expect(res._getJSONData()).toEqual({ error: 'Hubo un error' });
        expect(next).not.toHaveBeenCalled();
    });
});

describe('budget - hasAccess', () => {
    it('should proceed to next middleware if user has access', () => {
        const req = createRequest({
            budget: budgets[0], // userId: 1
            user: { id: 1 }
        });
        const res = createResponse();
        const next = jest.fn();
        hasAccess(req, res, next);
        expect(next).toHaveBeenCalled();
        expect(next).toHaveBeenCalledTimes(1);
    });

    it('should block access if user IDs do not match', () => {
        const req = createRequest({
            budget: budgets[0], // userId: 1
            user: { id: 2 }
        });
        const res = createResponse();
        const next = jest.fn();
        hasAccess(req, res, next);
        expect(next).not.toHaveBeenCalled();
        expect(res.statusCode).toBe(403);
        expect(res._getJSONData()).toEqual({ error: 'No tienes permiso para acceder a este presupuesto'});

    });
});
