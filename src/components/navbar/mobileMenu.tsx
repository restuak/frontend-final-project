"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";

import { UserRole } from "@/interface/auth.types";
import { NavbarMobileProps } from "@/interface/components/navbar.types";

const MenuLink = ({ href, label, onClick }: { href: string; label: string; onClick: () => void }) => (
  <Link href={href} onClick={onClick} className="text-[#C53678] font-medium hover:underline">
    {label}
  </Link>
);

export const MobileMenu = ({
  isOpen,
  onClose,
  isAuthenticated,
  userInfo,
  onSignOut,
}: NavbarMobileProps) => (
  <AnimatePresence>
    {isOpen && (
      <>
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-40 z-40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        <motion.div
          className="fixed top-0 right-0 h-full w-72 bg-white shadow-lg z-50 flex flex-col p-6"
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          <div className="flex justify-between items-center mb-6">
            <span className="text-lg font-bold text-[#C53678]">
              {isAuthenticated ? `Hi, ${userInfo.displayName}` : "Welcome to Restify"}
            </span>
            <button onClick={onClose} className="text-gray-600">
              ✕
            </button>
          </div>

          <div className="flex flex-col space-y-4">
            {!isAuthenticated ? (
              <>
                <Link
                  href="/auth/signin"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border-2 border-[#C53678] text-[#C53678] hover:bg-[#C53678] hover:text-white transition"
                >
                  SIGN IN
                </Link>
                <Link
                  href="/auth/signup"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-[#C53678] text-white hover:bg-white hover:text-[#C53678] border-2 border-[#C53678] transition"
                >
                  SIGN UP
                </Link>
              </>
            ) : (
              <>
                {userInfo.role === UserRole.TENANT ? (
                  <>
                    <MenuLink href="/dashboard" label="MY DASHBOARD" onClick={onClose} />
                    <MenuLink href="/properties/create" label="CREATE PROPERTIES" onClick={onClose} />
                  </>
                ) : (
                  <MenuLink href="/properties" label="GET ROOM" onClick={onClose} />
                )}
                <MenuLink href="/profile" label="PROFILE" onClick={onClose} />
                <button
                  onClick={() => {
                    onSignOut();
                    onClose();
                  }}
                  className="mt-4 px-4 py-2 rounded-xl bg-red-500 text-white hover:bg-red-600 transition"
                >
                  LOGOUT
                </button>
              </>
            )}
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);
