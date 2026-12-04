import { z } from "zod";

export const resetPasswordScheme = z.object({
    email: z.string("Enter email").email("Email must be valid"),
    confirmationPassword: z
        .string("Enter confirmation password")
        .min(5, "confirmation password must be 5 digits long!"),
    password: z.string("Enter password"),
});
