"use client";

import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { UserRole } from "@/interface/auth.types";
import useAuthStore from "@/store/authstore";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: ReactNode;
  loadingMessage?: string;
}

const DEFAULT_LOADING_MESSAGE = "Checking your access...";

export default function RoleGuard({
  allowedRoles,
  children,
  loadingMessage = DEFAULT_LOADING_MESSAGE,
}: RoleGuardProps) {
  const router = useRouter();
  const { token, user, restoreSession } = useAuthStore();
  const [checking, setChecking] = useState(true);
  const redirectedRef = useRef(false);

  const redirectTo404 = useCallback(() => {
    if (redirectedRef.current) return;
    redirectedRef.current = true;
    router.replace("/404");
  }, [router]);

  useEffect(() => {
    let mounted = true;

    const hydrateSession = async () => {
      try {
        if (token && !user) {
          await restoreSession();
        }
      } finally {
        if (mounted) {
          setChecking(false);
        }
      }
    };

    void hydrateSession();

    return () => {
      mounted = false;
    };
  }, [restoreSession, token, user]);

  useEffect(() => {
    if (checking) return;

    if (!token || !user) {
      redirectTo404();
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      redirectTo404();
    }
  }, [allowedRoles, checking, redirectTo404, token, user]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-gray-600">
        {loadingMessage}
      </div>
    );
  }

  if (!token || !user || !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}
