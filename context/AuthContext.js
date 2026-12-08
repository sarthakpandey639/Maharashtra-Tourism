"use client";

import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

const USERS_KEY = "vizitorz_users";
const SESSION_KEY = "vizitorz_current_user";
const BOOKINGS_KEY = "vizitorz_bookings";

const DEFAULT_PREFS = {
  avatar: "/images/avatar.gif",
  banner: "",
  homeCity: "mumbai",
  preferredTransport: "roadways",
  phone: "",
  language: "en",
  bookmarks: [],
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedSession = localStorage.getItem(SESSION_KEY);
      if (savedSession) {
        setUser({ ...DEFAULT_PREFS, ...JSON.parse(savedSession) });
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

    if (users.some((u) => u.email === cleanEmail)) {
      return { ok: false, error: "An account with this email already exists." };
    }

    const newUser = {
      id: Date.now().toString(),
      name: name.trim(),
      email: cleanEmail,
      password,
      bio: "Exploring the beauty of Maharashtra.",
      joinedAt: new Date().toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      }),
      ...DEFAULT_PREFS,
    };

    localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));

    const { password: _, ...safeUser } = newUser;
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    setUser(safeUser);

    return { ok: true };
  };

  const login = ({ email, password }) => {
    const cleanEmail = email.trim().toLowerCase();
    const matched = getStoredUsers().find(
      (u) => u.email === cleanEmail && u.password === password
    );

    if (!matched) {
      return { ok: false, error: "Invalid email or password." };
    }

    const { password: _, ...safeUser } = { ...DEFAULT_PREFS, ...matched };
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    setUser(safeUser);

    return { ok: true };
  };

  const updateProfile = (updates) => {
    if (!user) return;

    const cleanUpdates = {
      ...updates,
      ...(typeof updates.name === "string" ? { name: updates.name.trim() } : {}),
      ...(typeof updates.bio === "string" ? { bio: updates.bio.trim() } : {}),
      ...(typeof updates.phone === "string" ? { phone: updates.phone.trim() } : {}),
    };

    const users = getStoredUsers().map((u) =>
      u.id === user.id ? { ...DEFAULT_PREFS, ...u, ...cleanUpdates } : u
    );
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    const updatedSession = { ...DEFAULT_PREFS, ...user, ...cleanUpdates };
    localStorage.setItem(SESSION_KEY, JSON.stringify(updatedSession));
    setUser(updatedSession);
  };

  const toggleBookmark = (slug) => {
    if (!user) return false;
    const current = user.bookmarks || [];
    const next = current.includes(slug)
      ? current.filter((s) => s !== slug)
      : [...current, slug];
    updateProfile({ bookmarks: next });
    return true;
  };

  const changePassword = ({ currentPassword, newPassword }) => {
    if (!user) return { ok: false, error: "Not signed in." };
    if (newPassword.length < 6) {
      return { ok: false, error: "New password must be at least 6 characters." };
    }

    const users = getStoredUsers();
    const record = users.find((u) => u.id === user.id);
    if (!record || record.password !== currentPassword) {
      return { ok: false, error: "Current password is incorrect." };
    }

    const updatedUsers = users.map((u) =>
      u.id === user.id ? { ...u, password: newPassword } : u
    );
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
    return { ok: true };
  };

  const deleteAccount = (confirmPassword) => {
    if (!user) return { ok: false, error: "Not signed in." };

    const users = getStoredUsers();
    const record = users.find((u) => u.id === user.id);
    if (!record || record.password !== confirmPassword) {
      return { ok: false, error: "Password is incorrect." };
    }

    const remainingUsers = users.filter((u) => u.id !== user.id);
    localStorage.setItem(USERS_KEY, JSON.stringify(remainingUsers));

    // Clean up this user's saved bookings
    try {
      const bookings = JSON.parse(localStorage.getItem(BOOKINGS_KEY) || "[]");
      const remainingBookings = bookings.filter((b) => b.userEmail !== user.email);
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(remainingBookings));
    } catch {
      // ignore storage parse errors
    }

    localStorage.removeItem(SESSION_KEY);
    setUser(null);
    return { ok: true };
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
        updateProfile,
        toggleBookmark,
        changePassword,
        deleteAccount,
      }}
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