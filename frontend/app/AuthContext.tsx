import { createContext, useContext, useState, useEffect } from "react";
import { type formFields } from "./components/login-form";

export type User = {
    id: string;
    name: string;
    email: string;
};

type AuthContextType = {
    user: User | null;
    isLoading: boolean;
    logout: () => Promise<void>;
    login: (formData: formFields) => Promise<void>;
    register: (formData: formFields) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            const res = await fetch(import.meta.env.VITE_API_URL + "/me", {
                credentials: "include",
            });

            if (res.ok) {
                setUser(await res.json());
                setIsLoading(false);
            } else {
                setUser(null);
                setIsLoading(false);
            }
        };

        fetchUser();
    }, []);

    const login = async (formData: formFields) => {
        const response = await fetch(import.meta.env.VITE_API_URL + "/login", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(formData),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        setUser(data);
    };

    const register = async (formData: formFields) => {
        const response = await fetch(import.meta.env.VITE_API_URL + "/register", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(formData),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Register failed");
        }

        setUser(data); 
    }

    const logout = async () => {
        setIsLoading(true);
        await fetch(import.meta.env.VITE_API_URL + "/logout", {
            method: "POST",
            credentials: "include",
        });
        setUser(null);
        setIsLoading(false);
    };

    return (
        <AuthContext.Provider value={{ user, isLoading, logout, login, register }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }

    return context;
};
