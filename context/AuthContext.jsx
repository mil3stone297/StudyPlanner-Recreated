"use client";

/**
 * Authentication Context backed by Clerk real user accounts and persisted profile settings.
 */

import React, { createContext, useContext, useMemo, useState } from "react";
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

  const updateProfile = (updates) => {
    setProfileOverrides((prev) => ({ ...prev, ...updates }));
  };

  const logout = async () => {
    setProfileOverrides({});
    await signOut({ redirectUrl: "/" });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(isSignedIn),
        authReady: isLoaded,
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
