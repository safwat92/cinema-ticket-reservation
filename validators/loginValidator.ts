import {z} from "zod"

export const loginSchema = z.object({
    email: z.string("Enter email").email("Email must be valid"),
    password: z.string("Enter password").min(1, "Password is required"),
})