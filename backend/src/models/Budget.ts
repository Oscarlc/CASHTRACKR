// BD
import { Table, Column, DataType, HasMany, BelongsTo, ForeignKey, Model, AllowNull } from "sequelize-typescript";
import Expense from "./Expense";
import User from "./User";

// Decorador, añade el nombre de la tabla
@Table({
    tableName: 'budgets'
})

// Todo decordador necesita su clase
class Budget extends Model {
    // Esto es sequalize
    @AllowNull(false)
    @Column({
        type: DataType.STRING(100)
    })
    // esto es TS, es el nombre de la columna
    declare name: string

    // Esto es sequalize
    @AllowNull(false)
    @Column({
        type: DataType.DECIMAL(100)
    })
    // esto es TS, es el nombre de la columna
    declare amount: number

    @HasMany(() => Expense, {
        // CASCADA hace que si se elimina un presupuesto, se eliminan tambien sus gastos
        // Existe tambien restrict, set null, set default, no action
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
    })
    // Expense se declara como arreglo porque un presupuesto puede tener multiples gastos
    // Pero un gasto no puede tener multiples presupuestos
    declare expenses: Expense[]

    @ForeignKey(() => User)
    declare userId: Number

    @BelongsTo(() => User)
    declare user: User
}

export default Budget