"use client";

import Image from "next/image";
import Link from "next/link";

export default function MyPropertiesEmptyState() {
  return (
    <div className="text-center py-16 border rounded-2xl bg-[#fff9f9]">
      <Image
        src="https://res.cloudinary.com/dhunj7sj0/image/upload/v1699734380/noimage-restify.jpg"
        alt="Empty"
        width={160}
        height={120}
        className="mx-auto mb-4 opacity-70"
      />
      <p className="text-gray-600 mb-4 text-sm">
        You don’t have any properties yet. Start by creating one!
      </p>
      <Link
        href="/properties/create"
        className="bg-[#FF5841] text-white px-5 py-2 rounded-md hover:bg-[#C53678] transition"
      >
        Create Your First Property
      </Link>
    </div>
  );
}
