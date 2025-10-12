"use client";

import Link from "next/link";

import { UserRole } from "@/interface/auth.types";
import { NavbarDesktopProps } from "@/interface/components/navbar.types";

const AuthenticatedTenantLinks = () => (
  <>
    <Link href="/dashboard" className="text-[#C53678] hover:underline">
      MY DASHBOARD
    </Link>
    <Link href="/properties/create" className="text-[#C53678] hover:underline">
      CREATE PROPERTIES
    </Link>
  </>
);

const AuthenticatedCustomerLink = () => (
  <Link href="/properties" className="text-[#C53678] hover:underline">
    GET ROOM
  </Link>
);

export const NavDesktop = ({
  isAuthenticated,
  userInfo,
  onSignOut,
}: NavbarDesktopProps) => {
  if (!isAuthenticated) {
    return (
      <div className="hidden md:flex space-x-4">
        <Link
          href="/auth/signin"
          className="px-4 py-2 rounded-2xl border-2 border-[#C53678] text-[#C53678] hover:bg-white transition"
        >
          SIGN IN
        </Link>
        <Link
          href="/auth/signup"
          className="px-4 py-2 rounded-2xl bg-[#C53678] text-white hover:bg-white hover:text-[#C53678] border-2 border-[#C53678] transition"
        >
          SIGN UP
        </Link>
      </div>
    );
  }

  return (
    <div className="hidden md:flex items-center space-x-6">
      <span className="font-semibold text-[#25171a]">Hi, {userInfo.displayName}</span>

      {userInfo.role === UserRole.TENANT ? (
        <AuthenticatedTenantLinks />
      ) : (
        <AuthenticatedCustomerLink />
      )}

      <Link href="/profile" className="text-[#C53678] hover:underline">
        PROFILE
      </Link>

      <button
        onClick={onSignOut}
        className="px-4 py-2 rounded-2xl bg-red-500 text-white hover:bg-red-600 transition"
      >
        LOGOUT
      </button>
    </div>
  );
};
