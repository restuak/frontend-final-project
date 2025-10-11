"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import axios, { AxiosError } from "axios";
import {
  ILoginParam,
  IRegisterParam,
  IJwtPayload,
} from "@/interface/auth.types";
import { BE_URL } from "@/configs/config";

const setAxiosAuthHeader = (token?: string | null): void => {
  if (token) axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  else delete axios.defaults.headers.common["Authorization"];
};

interface AuthState {
  user: IJwtPayload | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  signIn: (payload: ILoginParam) => Promise<void>;
  signUp: (payload: IRegisterParam) => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  restoreSession: () => Promise<void>;
  signOut: () => void;
}

const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      loading: false,
      error: null,

      signIn: async ({ role, email, password }) => {
        set({ loading: true, error: null });
        try {
          const path =
            role === "TENANT" ? "api/auth/tenant-login" : "api/auth/user-login";
          const res = await axios.post(`${BE_URL}${path}`, { email, password });

          const { token, userPayload, tenantPayload } = res.data?.data || {};
          const payload: IJwtPayload | undefined = userPayload || tenantPayload;
          if (!token || !payload) throw new Error("Invalid login response");

          set({ user: payload, token });
          setAxiosAuthHeader(token);
        } catch (error) {
          const err = error as AxiosError<{ message?: string }>;
          set({
            error: err.response?.data?.message || err.message || "Login failed",
          });
          setAxiosAuthHeader(null);
          throw error;
        } finally {
          set({ loading: false });
        }
      },

      signUp: async (payload) => {
        set({ loading: true, error: null });
        try {
          await axios.post(`${BE_URL}api/auth/register`, payload);
        } catch (error) {
          const err = error as AxiosError<{ message?: string }>;
          set({
            error:
              err.response?.data?.message ||
              err.message ||
              "Registration failed",
          });
          throw error;
        } finally {
          set({ loading: false });
        }
      },

      verifyEmail: async (verifyToken) => {
        set({ loading: true, error: null });
        try {
          await axios.get(`${BE_URL}api/user/verify-email/confirm`, {
            params: { token: verifyToken },
          });

          const token = get().token;
          if (token) {
            setAxiosAuthHeader(token);
            const me = await axios.get(`${BE_URL}api/user/profile`);
            set({ user: me.data?.data || null });
          }
        } catch (error) {
          const err = error as AxiosError<{ message?: string }>;
          set({
            error:
              err.response?.data?.message ||
              err.message ||
              "Email verification failed",
          });
          throw error;
        } finally {
          set({ loading: false });
        }
      },

      restoreSession: async () => {
        const token = get().token;
        if (!token) return;
        try {
          setAxiosAuthHeader(token);
          const res = await axios.get(`${BE_URL}api/user/profile`);
          set({ user: res.data?.data || null });
        } catch {
          set({ user: null, token: null });
          setAxiosAuthHeader(null);
        }
      },

      signOut: () => {
        set({ user: null, token: null, error: null });
        setAxiosAuthHeader(null);
        localStorage.removeItem("tokenrestify");
      },
    }),
    {
      name: "tokenrestify",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
      onRehydrateStorage: () => (state) => {
        const token = state?.token;
        if (token) setAxiosAuthHeader(token);
      },
    }
  )
);

export default useAuthStore;
