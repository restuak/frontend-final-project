"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, Users, BedDouble, Trash2, Edit2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PropertyCardProps } from "@/interface/view/myProperties.types";

const FALLBACK_IMAGE_URL =
  "https://res.cloudinary.com/dhunj7sj0/image/upload/v1699734380/noimage-restify.jpg";

export default function PropertyCard({ property, onDelete }: PropertyCardProps) {
  const coverImage =
    property.pictures?.[0]?.url || property.header_photo || FALLBACK_IMAGE_URL;
  return (
    <div className="border rounded-2xl bg-white shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group">
      <div className="relative">
        <Image
          src={coverImage}
          alt={property.name}
          width={600}
          height={400}
          className="w-full h-56 object-cover group-hover:scale-[1.02] transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          {property.category?.name && (
            <span className="bg-[#FF5841] text-white text-xs px-3 py-1 rounded-full shadow">
              {property.category.name}
            </span>
          )}
          {property.city?.name && (
            <span className="bg-[#C53678] text-white text-xs px-3 py-1 rounded-full shadow">
              {property.city.name}
            </span>
          )}
        </div>
      </div>

      <div className="p-5 space-y-2">
        <h3 className="text-lg font-semibold truncate text-[#25171A]">
          {property.name}
        </h3>
        <p className="text-sm text-gray-600 flex items-center gap-1">
          <MapPin size={14} />
          {property.city?.name ?? "Unknown City"}
          {property.city?.province?.name ? `, ${property.city.province.name}` : ""}
        </p>
        <p className="text-sm text-gray-500 line-clamp-2">
          {property.description || "No description available."}
        </p>

        <div className="flex items-center justify-between text-xs text-gray-500 pt-2">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <BedDouble size={14} /> 1 Room
            </div>
            <div className="flex items-center gap-1">
              <Users size={14} /> Max 1 Guest
            </div>
          </div>
          <span>
            Created {" "}
            {new Date(property.created_at || Date.now()).toLocaleDateString(
              "en-GB"
            )}
          </span>
        </div>

        <div className="border-t mt-3 pt-3 flex flex-wrap gap-2">
          <Link href={`/properties/${property.slug}`}>
            <Button variant="outline" size="sm" className="flex gap-1">
              <Eye size={14} /> View
            </Button>
          </Link>
          <Link href={`/dashboard/myproperties/${property.slug}/edit`}>
            <Button
              variant="outline"
              size="sm"
              className="flex gap-1 text-[#FF5841] border-[#FF5841] hover:bg-[#FFF3F1]"
            >
              <Edit2 size={14} /> Edit
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            className="flex gap-1 text-red-600 border-red-400 hover:bg-red-50"
            onClick={() => onDelete(property.slug)}
          >
            <Trash2 size={14} /> Delete
          </Button>
        </div>
      </div>
    </div>
  );
}
