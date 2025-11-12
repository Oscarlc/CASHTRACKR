import { Router } from "express";
// Con express validator se hacen las validaciones de los campos
import { body, param } from "express-validator";
import { BudgetController } from "../controllers/BudgetController";
import { handleInputErrors } from "../middleware/validation";
import { hasAccess, validateBudgetExists, validateBudgetId, validateBudgetInput } from "../middleware/budget";
import { ExpensesController } from "../controllers/ExpenseController";
import { validateExpenseExists, validateExpenseId, validateExpenseInput } from "../middleware/expense";
import { authenticate } from "../middleware/auth";

const router = Router();

// para que todas las rutas pasen por la autenticacion
router.use(authenticate)


/*------------- Routes for Budget -------------*/


// Esto hace la validacion para aquellos que busque por su ID (En este caso todos menos el post para crear presupuestos)
// Revisa que el ID es valido
router.param('budgetId', validateBudgetId)
// Revisa que el presupuesto exista
router.param('budgetId', validateBudgetExists)
// Revisa que el usuario tenga acceso a ese presupuesto
router.param('budgetId', hasAccess)

// Revisa que el ID del gasto es valido
router.param('expenseId', validateExpenseId)
// Revisa que el gasto exista
router.param('expenseId', validateExpenseExists)

// Todos los presupuestos
router.get('/', BudgetController.getAll)

router.post('/', 
    
    validateBudgetInput,
    handleInputErrors,

    BudgetController.create)


// Por su ID
router.get('/:budgetId', BudgetController.getById)

router.put('/:budgetId', 

    validateBudgetInput,
    // handleInputErrors,
    BudgetController.updateById)

router.delete('/:budgetId', BudgetController.deleteById)

/*------------- Routes for Expenses -------------*/

router.post('/:budgetId/expenses', 
    validateExpenseInput, 
    handleInputErrors,
    ExpensesController.create)

router.get('/:budgetId/expenses/:expenseId', 
    validateExpenseInput,
    ExpensesController.getById)

router.put('/:budgetId/expenses/:expenseId', 
    validateExpenseInput,
    ExpensesController.updateById)

router.delete('/:budgetId/expenses/:expenseId', 
    ExpensesController.deleteById)

export default router;