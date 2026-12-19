"use client";

/**
 * @owner Student 1
 * Authentication Context for managing student session, localStorage persistence,
 * and academic profile preferences.
 */

import React, { createContext, useContext, useEffect, useState } from "react";
import { mockUser } from "../data/dummyData";

const AuthContext = createContext(null);

const USER_STORAGE_KEY = "studyflow_user_v2";
const AUTH_STORAGE_KEY = "studyflow_auth_v2";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(mockUser);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    try {
      const savedAuth = window.localStorage.getItem(AUTH_STORAGE_KEY);
      const savedUser = window.localStorage.getItem(USER_STORAGE_KEY);
      if (savedAuth === "false") {
        setIsAuthenticated(false);
        setUser(null);
      } else if (savedUser) {
        setUser({ ...mockUser, ...JSON.parse(savedUser) });
        setIsAuthenticated(true);
      }
    } catch {
      // Ignore storage parse errors
    } finally {
      setAuthReady(true);
    }
  }, []);

  const persistUser = (nextUser, authed) => {
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, authed ? "true" : "false");
      if (nextUser) {
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        window.localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // Ignore quota errors
    }
  };

  const login = (email, _password, studentName, extras = {}) => {
    const updatedUser = {
      ...mockUser,
      email: email?.trim() || mockUser.email,
      name: studentName?.trim() || mockUser.name,
      major: extras.major?.trim() || mockUser.major,
      semester: extras.semester?.trim() || mockUser.semester,
      dailyTargetHours:
        Number(extras.dailyTargetHours) || mockUser.dailyTargetHours,
    };
    setUser(updatedUser);
    setIsAuthenticated(true);
    persistUser(updatedUser, true);
    return true;
  };

  const updateProfile = (updates) => {
    setUser((prev) => {
      const next = { ...(prev || mockUser), ...updates };
      persistUser(next, true);
      return next;
    });
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    persistUser(null, false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        authReady,
        login,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
