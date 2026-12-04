import type { Request, Response, NextFunction } from "express";

const isAuth = (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.userId) {
        return res.status(400).json({
            success: false,
            reason: "not authenticated!",
        })
    }
    next();
}

export default isAuth;