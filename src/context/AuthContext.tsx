// src/context/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { registerUser, validateCredentials, findUserByEmail } from "../services/authService";

export interface PublicUser {
  email: string;
  username: string;
}

interface AuthContextType {
  user: PublicUser | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => void;
  checkEmailExists: (email: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const CURRENT_USER_KEY = "current_user";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<PublicUser | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CURRENT_USER_KEY);
      if (raw) {
        setUser(JSON.parse(raw) as PublicUser);
      }
    } catch {
      // ignore
    }
  }, []);

  const login = async (email: string, password: string) => {
    const valid = await validateCredentials(email, password);
    if (!valid) {
      throw new Error("Неправильный email или пароль");
    }
    const publicUser: PublicUser = { email: valid.email, username: valid.username };
    setUser(publicUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(publicUser));
  };

  const register = async (email: string, username: string, password: string) => {
    // registerUser выбросит ошибку, если email уже существует
    const created = await registerUser(email, username, password);
    const publicUser: PublicUser = { email: created.email, username: created.username };
    setUser(publicUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(publicUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
  };

  const checkEmailExists = async (email: string) => {
    const u = await findUserByEmail(email);
    return !!u;
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, checkEmailExists }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
