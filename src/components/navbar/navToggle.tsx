"use client";

import { User } from "lucide-react";

import { NavbarToggleProps } from "@/interface/components/navbar.types";

export const NavToggle = ({ onOpen }: NavbarToggleProps) => (
  <button
    onClick={onOpen}
    className="p-2 rounded-full bg-[#C53678] text-white hover:bg-white hover:text-[#C53678] border-2 border-[#C53678] transition"
  >
    <User size={20} />
  </button>
);
