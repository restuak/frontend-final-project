"use client";

import { Suspense } from "react";
import CompleteRegistrationView from "@/view/auth/complete-registration/page";

export default function CompleteRegistrationPage() {
  return (
    <Suspense fallback={<p className="text-center pt-32">Loading...</p>}>
      <CompleteRegistrationView />
    </Suspense>
  );
}
