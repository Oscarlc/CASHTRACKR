import { Table, Column, Model, DataType, ForeignKey, BelongsTo, AllowNull } from "sequelize-typescript";
import Budget from "./Budget";

@Table({
    tableName: 'expenses'
})

class Expense extends Model {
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

    // Esta llave foranea hace que pueda identificar de que budget es el que se esta trabajando
    @ForeignKey(() => Budget)
    declare budgetId: Number

    @BelongsTo(() => Budget)
    declare budget: Budget
}

export default Expense