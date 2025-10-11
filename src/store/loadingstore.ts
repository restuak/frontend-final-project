"use client";

import { create } from "zustand";

interface LoadingState {
  isLoading: boolean;
  message?: string;
  showLoading: (msg?: string) => void;
  hideLoading: () => void;
}

const useLoadingStore = create<LoadingState>((set) => ({
  isLoading: false,
  message: "",
  showLoading: (msg) => set({ isLoading: true, message: msg || "Loading..." }),
  hideLoading: () => set({ isLoading: false, message: "" }),
}));

export default useLoadingStore;
