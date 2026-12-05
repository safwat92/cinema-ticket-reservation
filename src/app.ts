import express, { type Express, type Request, type Response } from "express";
import { sequelize, testConnection } from "./db.ts";
import bodyParser from "body-parser";
import session from "express-session";
import connectSessionSequelize from "connect-session-sequelize";
import sgMail from "@sendgrid/mail"
import rateLimit from "express-rate-limit";
import cors from "cors";
import authRoutes from "./routes/auth.ts";
import globalErrorHandler from "./middleware/error-handler.ts";

export const app: Express = express();

// testConnection();

app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
}))

await sequelize.sync({alter: true});

app.use(bodyParser.json());

const SequelizeStore = connectSessionSequelize(session.Store);

const sessionStore = new SequelizeStore({
    db: sequelize,
});

await sessionStore.sync();

app.use(session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
        secure: process.env.NODE_ENV !== "development",
        sameSite: "lax",
    },
}));

sgMail.setApiKey(process.env.SENDGRID_API_KEY!)

// initialize global rate limiter
const rateLimter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 50,    
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again after 5 minutes.' }
});

app.use(rateLimter);

app.use(authRoutes);
app.use(globalErrorHandler);
app.use((req: Request, res: Response) => {
    return res.status(404).json({
        success: false,
        message: "not found!"
    });
})