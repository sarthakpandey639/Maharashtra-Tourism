"use client";

import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

const API_ROOT = "http://localhost/vizitorz-api/api";
const API_URL = `${API_ROOT}/auth`;

const DEFAULT_PREFS = {
  avatar: "/images/avatar.gif",
  banner: "",
  homeCity: "mumbai",
  preferredTransport: "roadways",
  phone: "",
  language: "en",
  bookmarks: [],
};

function formatUser(data) {
  const profileImage = data.profile_image || DEFAULT_PREFS.avatar;
  return {
    ...DEFAULT_PREFS,
    id: data.id,
    name: data.name,
    email: data.email,
    phone: data.phone || "",
    avatar: profileImage.startsWith("/vizitorz-api/")
      ? `http://localhost${profileImage}`
      : profileImage,

    banner: data.banner_image || "",
    bio: data.bio || "",
    homeCity: data.home_city || "mumbai",
    preferredTransport: data.preferred_transport || "roadways",
    language: data.language || "en",
    bookmarks: data.bookmarks || [],
    joinedAt: data.created_at
      ? new Date(data.created_at).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      })
      : "",
  };
}

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_URL}/${endpoint}.php`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result;
}

async function apiFormRequest(endpoint, formData) {
  const response = await fetch(`${API_ROOT}/${endpoint}.php`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result;
}

async function getFavoriteBookmarks() {
  const response = await fetch(`${API_ROOT}/favorites/list.php`, {
    method: "GET",
    credentials: "include",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to load favorites.");
  }

  return result.data.bookmarks || [];
}


export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the PHP session when the application opens.
  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const result = await apiRequest("me");

        if (active) {
          const bookmarks = await getFavoriteBookmarks();

          setUser(
            formatUser({
              ...result.data,
              bookmarks,
            })
          );
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  // Registration
  const register = async ({ name, email, password }) => {
    try {
      const result = await apiRequest("register", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const bookmarks = await getFavoriteBookmarks();

      setUser(
        formatUser({
          ...result.data,
          bookmarks,
        })
      );

      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: error.message,
      };
    }
  };

  // Login
  const login = async ({ email, password }) => {
    try {
      const result = await apiRequest("login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const bookmarks = await getFavoriteBookmarks();

      setUser(
        formatUser({
          ...result.data,
          bookmarks,
        })
      );

      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: error.message,
      };
    }
  };

  // Logout
  const logout = async () => {
    try {
      await apiRequest("logout", {
        method: "POST",
      });
    } catch (error) {
      console.error("Logout error:", error.message);
    } finally {
      setUser(null);
    }
  };

  // Temporary profile state until the profile API is connected.
  const updateProfile = async (updates) => {
    if (!user) {
      return { ok: false, error: "Please log in first." };
    }

    try {
      const formData = new FormData();

      formData.append("name", updates.name || "");
      formData.append("bio", updates.bio || "");
      formData.append("phone", updates.phone || "");
      formData.append("home_city", updates.homeCity || "mumbai");
      formData.append(
        "preferred_transport",
        updates.preferredTransport || "roadways"
      );
      formData.append("language", updates.language || "en");
      formData.append("banner_image", updates.banner || "");

      if (updates.avatarFile) {
        formData.append("avatar", updates.avatarFile);
      } else if (updates.avatar === "/images/avatar.gif") {
        formData.append("avatar", "/images/avatar.gif");
      }

      const result = await apiFormRequest("users/update-profile", formData);

      setUser((previous) => ({
        ...previous,
        ...formatUser({
          ...previous,
          ...result.data,
        }),
      }));

      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  };

  // Temporary bookmark state until the favorites API is connected.
  const toggleBookmark = async (slug) => {
    if (!user) return false;

    try {
      const response = await fetch(`${API_ROOT}/favorites/toggle.php`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          destination_slug: slug,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update favorites.");
      }

      setUser((previous) => {
        if (!previous) return previous;

        const current = previous.bookmarks || [];

        const next = result.data.is_favorite
          ? [...new Set([...current, slug])]
          : current.filter((item) => item !== slug);

        return {
          ...previous,
          bookmarks: next,
        };
      });

      return true;
    } catch (error) {
      console.error("Favorite update failed:", error.message);
      return false;
    }
  };

  // These features will be connected to dedicated PHP APIs later.
  const changePassword = async ({ currentPassword, newPassword }) => {
    try {
      const response = await fetch(
        `${API_ROOT}/users/change-password.php`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            current_password: currentPassword,
            new_password: newPassword,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to change password.");
      }

      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: error.message || "Unable to change password.",
      };
    }
  };

  const deleteAccount = async (currentPassword) => {
    try {
      const response = await fetch(
        `${API_ROOT}/users/delete-account.php`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            current_password: currentPassword,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to delete account."
        );
      }

      // Clear the deleted user from React state.
      setUser(null);

      return { ok: true };

    } catch (error) {
      return {
        ok: false,
        error: error.message || "Account deletion failed.",
      };
    }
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

  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return ctx;
}