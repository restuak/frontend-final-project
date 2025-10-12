"use client";

import Image from "next/image";
import Link from "next/link";

import { NavbarBrandProps } from "@/interface/components/navbar.types";

export const NavBrand = ({ scrolled }: NavbarBrandProps) => (
  <Link href="/" className="flex items-center space-x-2">
    <Image src="/restify_logo.png" alt="Restify Logo" width={45} height={45} />
    <span
      className={`text-2xl font-bold ${
        scrolled ? "text-[#25171a]" : "text-[#C53678]"
      }`}
    >
      RESTIFY
    </span>
  </Link>
);
