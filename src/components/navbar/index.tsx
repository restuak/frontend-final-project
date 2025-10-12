"use client";

import { useEffect, useMemo, useState } from "react";

import { NavbarUserInfo } from "@/interface/components/navbar.types";
import useAuthStore from "@/store/authstore";

import { NavBrand } from "./navBrand";
import { NavDesktop } from "./navDesktop";
import { MobileMenu } from "./mobileMenu";
import { NavToggle } from "./navToggle";

const SCROLL_THRESHOLD = 50;

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState(false);

  const { user, token, signOut } = useAuthStore();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const displayName = useMemo(() => {
    if (user?.first_name?.trim()) return user.first_name.trim();
    if (user?.email) return user.email.split("@")[0];
    return "Guest";
  }, [user?.first_name, user?.email]);

  const userInfo = useMemo<NavbarUserInfo>(
    () => ({ displayName, role: user?.role ?? null }),
    [displayName, user?.role]
  );

  const isAuthenticated = Boolean(token);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-5000 transition-all duration-300 ${
          scrolled ? "bg-rose-50 shadow-md" : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <NavBrand scrolled={scrolled} />
          <NavDesktop
            isAuthenticated={isAuthenticated}
            userInfo={userInfo}
            onSignOut={signOut}
          />
          <div className="md:hidden flex items-center">
            <NavToggle onOpen={() => setOpenMenu(true)} />
          </div>
        </div>
      </nav>

      <MobileMenu
        isOpen={openMenu}
        onClose={() => setOpenMenu(false)}
        isAuthenticated={isAuthenticated}
        userInfo={userInfo}
        onSignOut={signOut}
      />
    </>
  );
}
