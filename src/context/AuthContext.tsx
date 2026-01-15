"use client";
import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { taskStore, User } from "@/lib/store";

export type { User, UserRole } from "@/lib/store";

interface AuthContextType {
    user: User | null;
    login: (email: string, password: string) => Promise<boolean>;
    logout: () => void;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // Check session storage for persisted session
        const storedUser = sessionStorage.getItem("daily_report_session");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (email: string, password: string) => {
        const validUser = taskStore.validateUser(email, password);

        if (validUser) {
            // Don't store password in session
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { password: _, ...safeUser } = validUser;

            setUser(safeUser as User);
            sessionStorage.setItem("daily_report_session", JSON.stringify(safeUser));

            // Redirect based on role
            if (safeUser.role === 'admin') router.push('/admin');
            else if (safeUser.role === 'manager') router.push('/manager');
            else if (safeUser.role === 'employee') router.push('/employee');

            return true;
        }

        return false;
    };

    const logout = () => {
        setUser(null);
        sessionStorage.removeItem("daily_report_session");
        router.push("/");
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
