"use client";

import { create } from "zustand";
import { LoadingState } from "@/interface/store/loadingStore.types";

const useLoadingStore = create<LoadingState>((set) => ({
  isLoading: false,
  message: "",
  showLoading: (msg) => set({ isLoading: true, message: msg || "Loading..." }),
  hideLoading: () => set({ isLoading: false, message: "" }),
}));

export default useLoadingStore;
