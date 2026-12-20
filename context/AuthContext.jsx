"use client";

/**
 * Authentication Context backed by Clerk real user accounts and persisted profile settings.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { useClerk, useUser } from "@clerk/nextjs";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { user: clerkUser, isLoaded, isSignedIn } = useUser();
  const { signOut } = useClerk();
  const [profileOverrides, setProfileOverrides] = useState({});

  const user = useMemo(() => {
    if (!isSignedIn || !clerkUser) return null;
    const email =
      clerkUser.primaryEmailAddress?.emailAddress ||
      clerkUser.emailAddresses?.[0]?.emailAddress ||
      "";
    const fallbackName = email ? email.split("@")[0] : "Student";

    return {
      id: clerkUser.id,
      name: clerkUser.fullName || clerkUser.firstName || fallbackName,
      email,
      avatarUrl: clerkUser.imageUrl || null,
      semester: profileOverrides.semester || "Current Semester",
      major: profileOverrides.major || "Computer Science & Engineering",
      dailyTargetHours: Number(profileOverrides.dailyTargetHours || 4),
      studyStreakDays: Number(profileOverrides.studyStreakDays || 0),
    };
  }, [clerkUser, isSignedIn, profileOverrides]);

  const updateProfile = useCallback((updates) => {
    if (!updates || typeof updates !== "object") return;
    setProfileOverrides((prev) => {
      let changed = false;
      for (const [k, v] of Object.entries(updates)) {
        if (prev[k] !== v) {
          changed = true;
          break;
        }
      }
      return changed ? { ...prev, ...updates } : prev;
    });
  }, []);

  const logout = useCallback(async () => {
    setProfileOverrides({});
    await signOut({ redirectUrl: "/" });
  }, [signOut]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(isSignedIn),
      authReady: isLoaded,
      updateProfile,
      logout,
    }),
    [user, isSignedIn, isLoaded, updateProfile, logout]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
