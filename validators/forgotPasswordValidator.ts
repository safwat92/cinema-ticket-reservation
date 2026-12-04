import {z} from "zod"

export const forgetPasswordShceme = z.object({
    email: z.string("Enter email").email("Email must be valid"),
})