import {
    Model,
    DataTypes,
    type InferAttributes,
    type InferCreationAttributes,
    type CreationOptional,
} from "sequelize";

import { sequelize } from "../db.ts";

class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
    // declare in typescript means this property is valid only in type check, don't generate it at compile time
    declare id: CreationOptional<string>;
    declare full_name: string;
    declare email: string;
    declare password: string;
    declare passwordVerfication: string | null;
    declare passwordVerficationExpirationDate: Date | null;
}

User.init(
    {
        id: {
            type: DataTypes.UUID,
            primaryKey: true,
            defaultValue: DataTypes.UUIDV4,
        },
        full_name: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        email: {
            type: DataTypes.TEXT,
            allowNull: false,
            unique: true,
        },
        password: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        passwordVerfication: {
           type: DataTypes.TEXT,
            allowNull: true,
        },
        passwordVerficationExpirationDate: {
            type: DataTypes.DATE,
            allowNull: true,
        }
    },
    {
        sequelize,
        modelName: "user",
    },
);

export default User;
