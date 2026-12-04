import { Sequelize } from "sequelize";
import "dotenv/config";

export const sequelize = new Sequelize(process.env.DATABASE_URL!, {
    dialect: "postgres",
    dialectOptions: {
        ssl: {
            require: true,
            rejectUnauthorized: false,
        },
    },
    logging: false,
});

export async function testConnection() {
    try {
        await sequelize.authenticate();
        console.log("Connection to Neon has been established successfully.");
    } catch (error) {
        console.error("Unable to connect to Neon:", error);
    }
}
