"use client";

import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

const USERS_KEY = "vizitorz_users";
const SESSION_KEY = "vizitorz_current_user";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on page reload
  useEffect(() => {
    try {
      const savedSession = localStorage.getItem(SESSION_KEY);
      if (savedSession) {
        setUser(JSON.parse(savedSession));
      }
    } catch {
      localStorage.removeItem(SESSION_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const getStoredUsers = () => {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    } catch {
      return [];
    }
  };

  const register = ({ name, email, password }) => {
    const cleanEmail = email.trim().toLowerCase();
    const users = getStoredUsers();

    const exists = users.some((u) => u.email === cleanEmail);
    if (exists) {
      return { ok: false, error: "An account with this email already exists." };
    }

    const newUser = {
      id: Date.now().toString(),
      name: name.trim(),
      email: cleanEmail,
      password, // For learning/prototype only; hash on a real backend
      bio: "Exploring the beauty of Maharashtra.",
      joinedAt: new Date().toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      }),
    };

    const updatedUsers = [...users, newUser];
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

    const { password: _, ...safeUser } = newUser;
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    setUser(safeUser);

    return { ok: true };
  };

  const login = ({ email, password }) => {
    const cleanEmail = email.trim().toLowerCase();
    const users = getStoredUsers();

    const matched = users.find(
      (u) => u.email === cleanEmail && u.password === password
    );

    if (!matched) {
      return { ok: false, error: "Invalid email or password." };
    }

    const { password: _, ...safeUser } = matched;
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    setUser(safeUser);

    return { ok: true };
  };

  const updateProfile = ({ name, bio }) => {
    if (!user) return;

    const users = getStoredUsers().map((u) =>
      u.id === user.id ? { ...u, name: name.trim(), bio: bio.trim() } : u
    );
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    const updatedSession = { ...user, name: name.trim(), bio: bio.trim() };
    localStorage.setItem(SESSION_KEY, JSON.stringify(updatedSession));
    setUser(updatedSession);
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, register, login, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}