"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import {
  ADMIN_EMAIL,
  getFirebaseAuth,
  isFirebaseConfigured,
} from "@/lib/firebase/client";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  configured: boolean;
  isAuthorizedAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  configured: false,
  isAuthorizedAdmin: false,
  login: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const configured = isFirebaseConfigured();

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setUser(fbUser);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const isAuthorizedAdmin = Boolean(
    user &&
      (!ADMIN_EMAIL ||
        (user.email && user.email.toLowerCase() === ADMIN_EMAIL))
  );

  async function login(email: string, password: string) {
    const auth = getFirebaseAuth();
    if (!auth) {
      throw new Error("Firebase is not configured. Add keys to .env.local.");
    }
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    if (ADMIN_EMAIL && cred.user.email?.toLowerCase() !== ADMIN_EMAIL) {
      await signOut(auth);
      throw new Error(
        `Access denied. Only ${ADMIN_EMAIL} can access this admin studio.`
      );
    }
  }

  async function logout() {
    const auth = getFirebaseAuth();
    if (auth) await signOut(auth);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, configured, isAuthorizedAdmin, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
