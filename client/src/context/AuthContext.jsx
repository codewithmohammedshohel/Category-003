"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import api from "@/lib/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const saveSession = (token, userData) => {
    localStorage.setItem("token", token);
    setUser(userData);
  };

  const clearSession = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  const fetchMe = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const res = await api.get("/api/auth/me");
      setUser(res.data);
      return res.data;
    } catch (err) {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load session from stored JWT
    fetchMe();
    // Also listen to firebase auth state to keep firebase in sync (optional)
    const unsub = onAuthStateChanged(auth, () => {});
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const register = async ({ name, email, photo, password }) => {
    const res = await api.post("/api/auth/register", { name, email, photo, password });
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const login = async ({ email, password }) => {
    const res = await api.post("/api/auth/login", { email, password });
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const googleLogin = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    const gUser = result.user;
    const res = await api.post("/api/auth/google", {
      name: gUser.displayName,
      email: gUser.email,
      photo: gUser.photoURL,
    });
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      // ignore
    }
    clearSession();
  };

  const refreshUser = async () => {
    try {
      const res = await api.get("/api/auth/me");
      setUser(res.data);
      return res.data;
    } catch {
      return null;
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, register, login, googleLogin, logout, refreshUser, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
