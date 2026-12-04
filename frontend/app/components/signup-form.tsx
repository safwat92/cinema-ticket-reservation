"use client";
import { useState } from "react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "~/components/ui/card";
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { useForm, type SubmitHandler } from "react-hook-form";
import { registerSchema } from "@validators/RegisterValidator";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router";

type formFields = z.infer<typeof registerSchema>;

let defaultValues: formFields;

if (import.meta.env.DEV === true) {
    defaultValues = {
        full_name: "test",
        email: "test@test.com",
        password: "1234",
        confirmPassword: "1234",
    };
}

export function SignupForm({ ...props }: React.ComponentProps<typeof Card>) {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        setError,
    } = useForm<formFields>({
        resolver: zodResolver(registerSchema),
        defaultValues,
    });
    const [passwordVisible, setPasswordVisible] = useState(false);
    const navigate = useNavigate();

    const onSubmit: SubmitHandler<formFields> = async (
        formData: formFields,
    ) => {
        try {
            const response = await fetch(
                import.meta.env.VITE_API_URL + "/register",
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(formData),
                },
            );

            const data = await response.json();

            if (!data.success) {
                setError("root", {
                    type: "manual",
                    message: data.message,
                });
                return;
            }

            return navigate("/", { replace: true });
        } catch (error) {
            setError("root", {
                type: "manual",
                message: "An error occurred. Please try again.",
            });
        }
    };

    return (
        <Card {...props}>
            <CardHeader>
                <CardTitle>Create an account</CardTitle>
                <CardDescription>
                    Enter your information below to create your account
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="name">Full Name</FieldLabel>
                            <Input
                                id="name"
                                type="text"
                                placeholder="John Doe"
                                {...register("full_name")}
                                className={
                                    errors.full_name ? "border-red-500" : ""
                                }
                            />
                            {errors.full_name && (
                                <FieldDescription className="text-red-500">
                                    {errors.full_name.message}
                                </FieldDescription>
                            )}
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="email">Email</FieldLabel>
                            <Input
                                id="email"
                                type="email"
                                placeholder="m@example.com"
                                {...register("email")}
                                className={errors.email ? "border-red-500" : ""}
                            />
                            {errors.email && (
                                <FieldDescription className="text-red-500">
                                    {errors.email.message}
                                </FieldDescription>
                            )}
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="password">Password</FieldLabel>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={passwordVisible ? "text" : "password"}
                                    {...register("password")}
                                    className={
                                        errors.password ? "border-red-500" : ""
                                    }
                                />
                                <button
                                    onClick={() =>
                                        setPasswordVisible(!passwordVisible)
                                    }
                                    type="button"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[12px]"
                                    onMouseDown={(e) => e.preventDefault()}
                                >
                                    {passwordVisible ? "Hide" : "Show"}
                                </button>
                            </div>
                            {errors.password && (
                                <FieldDescription className="text-red-500">
                                    {errors.password.message}
                                </FieldDescription>
                            )}
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="confirm-password">
                                Confirm Password
                            </FieldLabel>
                            <Input
                                id="confirm-password"
                                type={passwordVisible ? "text" : "password"}
                                {...register("confirmPassword")}
                                className={
                                    errors.confirmPassword
                                        ? "border-red-500"
                                        : ""
                                }
                            />
                            {errors.confirmPassword && (
                                <FieldDescription className="text-red-500">
                                    {errors.confirmPassword.message}
                                </FieldDescription>
                            )}
                        </Field>
                        {errors.root && (
                            <FieldDescription className="text-red-500">
                                {errors.root.message}
                            </FieldDescription>
                        )}
                        <FieldGroup>
                            <Field>
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting
                                        ? "Creating Account..."
                                        : "Create Account"}
                                </Button>
                                <Button variant="outline" type="button">
                                    Sign up with Google
                                </Button>
                                <FieldDescription className="px-6 text-center">
                                    Already have an account?{" "}
                                    <Link to="/login">Sign in</Link>
                                </FieldDescription>
                            </Field>
                        </FieldGroup>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    );
}
