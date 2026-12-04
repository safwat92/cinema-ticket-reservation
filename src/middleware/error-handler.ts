import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import AppError from "../error/AppError.ts";

const globalErrorHandler = (
    error: unknown,
    req: Request,
    res: Response,
    next: NextFunction,
) => {

    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
    }

    return res.status(500).json({
        success: false,
        message: "Internal server error!",
    });
};

export default globalErrorHandler;