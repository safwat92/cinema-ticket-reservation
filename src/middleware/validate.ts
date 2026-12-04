import type {  Request, Response, NextFunction } from "express";
import type { ZodObject } from "zod";

export const validate = (schema: ZodObject) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const result = schema.safeParse(req.body);
    
        if (!result.success) {
            return res.status(400).json({
                success: "false",
                message: result.error.flatten().fieldErrors,
            });
        }

        req.body = result.data;

        next();
    };
}