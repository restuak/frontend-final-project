"use client";

import Image from "next/image";
import Link from "next/link";

interface PropertyCardProps {
  property: {
    slug: string;
    name: string;
    city?: string;
    category?: string;
    header_photo?: string | null;
    totalRooms?: number;
  };
}

export default function PropertyCard({ property }: PropertyCardProps) {
  return (
    <div className="border rounded-xl shadow-sm hover:shadow-md transition bg-white overflow-hidden">
      <Image
        src={property.header_photo || "/img/default-property.jpg"}
        alt={property.name}
        width={600}
        height={400}
        className="w-full h-40 object-cover"
      />
      <div className="p-4 space-y-2">
        <h2 className="text-lg font-semibold text-[#25171A] truncate">
          {property.name}
        </h2>
        <p className="text-sm text-gray-500">
          {property.city} • {property.category}
        </p>
        <p className="text-sm text-gray-500">
          {property.totalRooms ?? 0} rooms available
        </p>
        <Link
          href={`/dashboard/myproperties/${property.slug}/edit`}
          className="inline-block mt-3 text-sm text-[#FF5841] hover:underline"
        >
          Manage →
        </Link>
      </div>
    </div>
  );
}
