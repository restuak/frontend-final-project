"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  { name: "Overview", path: "/dashboard" },
  { name: "My Properties", path: "/dashboard/myproperties" },
];

export default function DashboardMenu() {
  const pathname = usePathname();

  return (
    <div className="flex flex-wrap gap-2 md:gap-4 border-b border-gray-200 pb-2 mb-6">
      {menuItems.map((item) => {
        const active = pathname === item.path;
        return (
          <Link
            key={item.path}
            href={item.path}
            className={`px-4 py-2 rounded-full font-medium transition ${
              active
                ? "bg-[#FF5841] text-white"
                : "text-gray-600 hover:text-[#FF5841] hover:bg-orange-50"
            }`}
          >
            {item.name}
          </Link>
        );
      })}
    </div>
  );
}
