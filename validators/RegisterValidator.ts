import { z } from "zod";

const errorMessages = {
    short: "Input too short",
    long: "Input too long",
    email: "Email must be valid",
    password: "Password must be 8 chars long",
    confirm: "Please confirm password",
};

export const registerSchema = z
    .object({
        full_name: z
            .string()
            .min(3, errorMessages.short)
            .max(20, errorMessages.long),
        email: z.string().email(errorMessages.email),
        password: z
            .string()
            .min(
                process.env.NODE_ENV === "development" ? 4 : 8,
                errorMessages.password,
            ),
        confirmPassword: z.string(errorMessages.confirm),
    })
    .refine((data) => data.password === data.confirmPassword, {
        error: "Passwords don't match!",
        path: ["confirmPassword"],
    });
