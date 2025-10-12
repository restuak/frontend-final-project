"use client";

import { DashboardLoadingStateProps } from "@/interface/view/dashboard.types";

export default function DashboardLoadingState({
  isVisible,
}: DashboardLoadingStateProps) {
  if (!isVisible) {
    return null;
  }

  return (
    <div className="flex justify-center items-center min-h-[70vh]">
      <div className="animate-pulse text-center text-gray-500">
        <p className="text-lg">Fetching your dashboard data...</p>
        <p className="text-sm mt-2">Please wait a moment ⏳</p>
      </div>
    </div>
  );
}
