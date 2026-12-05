import express, {
    type Request,
    type Response,
    type NextFunction,
} from "express";
import { registerSchema } from "../../validators/RegisterValidator.ts";
import { validate } from "../middleware/validate.ts";
import { register, login, forgotPassword, verifyPassword, resetPassword, logout, authCheck } from "../controllers/auth.ts";
import { loginSchema } from "../../validators/loginValidator.ts";
import { forgetPasswordShceme } from "../../validators/forgotPasswordValidator.ts";
import { verifyPasswordScheme } from "../../validators/verifyPasswordValidator.ts";
import { resetPasswordScheme } from "../../validators/resetPasswordValidator.ts";
import rateLimit from "express-rate-limit";
import isAuth from "../middleware/auth.ts";

const router = express.Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login)

const otpLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 5,
  message: {success: false, message: "too many otp requests, try again after 5 minuts"}
});

router.post("/forgot-password", otpLimiter, validate(forgetPasswordShceme), forgotPassword);
router.post("/verify-password", validate(verifyPasswordScheme), verifyPassword);
router.post("/reset-password", validate(resetPasswordScheme), resetPassword);

router.post("/logout", isAuth, logout);

router.get("/me", isAuth, authCheck);

export default router;
