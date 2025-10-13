"use client";

import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Users,
  BedDouble,
  Trash2,
  Edit2,
  Eye,
  DoorOpen,
  CalendarRange,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BE_URL } from "@/configs/config";
import { PropertyCardProps } from "@/interface/view/myProperties.types";

const FALLBACK_IMAGE_URL =
  "https://res.cloudinary.com/dhunj7sj0/image/upload/v1699734380/noimage-restify.jpg";

export default function PropertyCard({ property, onDelete }: PropertyCardProps) {
  const resolveImageUrl = (value?: string | null) => {
    if (!value) return null;
    if (/^https?:\/\//i.test(value)) return value;
    const base = BE_URL.replace(/\/$/, "");
    const path = value.replace(/^\//, "");
    return `${base}/${path}`;
  };

  const firstPicture = property.pictures?.[0];
  const firstPictureUrl =
    typeof firstPicture === "string" ? firstPicture : firstPicture?.url;

  const candidateUrl =
    resolveImageUrl(firstPictureUrl) ||
    resolveImageUrl(property.header_photo) ||
    FALLBACK_IMAGE_URL;

  const isAllowedRemote = /^https?:\/\/(res\.cloudinary\.com|images\.unsplash\.com|source\.unsplash\.com|localhost)/i.test(
    candidateUrl
  );

  const coverImage = isAllowedRemote ? candidateUrl : FALLBACK_IMAGE_URL;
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
          <Link href={`/dashboard/myproperties/${property.slug}/peak-season`}>
            <Button
              variant="outline"
              size="sm"
              className="flex gap-1 text-[#7C3AED] border-[#7C3AED] hover:bg-[#F4F0FF]"
            >
              <CalendarRange size={14} /> Peak Season
            </Button>
          </Link>
          <Link href={`/dashboard/myproperties/${property.slug}/room`}>
            <Button
              variant="outline"
              size="sm"
              className="flex gap-1 text-[#C53678] border-[#C53678] hover:bg-[#FFF3F8]"
            >
              <DoorOpen size={14} /> Room Management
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
