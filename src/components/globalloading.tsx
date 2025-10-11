"use client";

import { Loader2 } from "lucide-react";
import useLoadingStore from "@/store/loadingstore";

export default function GlobalLoading() {
  const { isLoading, message } = useLoadingStore();

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="flex flex-col items-center bg-white px-6 py-5 rounded-2xl shadow-md">
        <Loader2 className="h-6 w-6 text-[#C53678] animate-spin mb-2" />
        <p className="text-sm text-[#25171A] font-medium">{message}</p>
      </div>
    </div>
  );
}
