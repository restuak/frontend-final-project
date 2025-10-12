"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { SearchPropsResult } from "@/interface/property.types";
import {
  Wifi,
  Car,
  Wind,
  Tv,
  Coffee,
  Dumbbell,
  Utensils,
  Droplets,
  BedDouble,
  Leaf,
} from "lucide-react";

const facilityIcons: Record<string, React.ReactNode> = {
  wifi: <Wifi size={14} />,
  parking: <Car size={14} />,
  ac: <Wind size={14} />,
  tv: <Tv size={14} />,
  cafe: <Coffee size={14} />,
  gym: <Dumbbell size={14} />,
  restaurant: <Utensils size={14} />,
  pool: <Droplets size={14} />,
  bed: <BedDouble size={14} />,
  garden: <Leaf size={14} />,
};

export default function SearchResults({
  loading,
  properties,
  category,
  location,
  currentPage,
  setCurrentPage,
  totalPages,
}: SearchPropsResult) {
  return (
    <main className="col-span-3 space-y-6">
      {/* Header */}
      <div className="text-center sm:text-left">
        <h1 className="text-2xl font-bold text-[#25171A]">
          {category === "all" && !location
            ? "Search Results"
            : `Search Results ${category}`}
        </h1>
        <p className="text-gray-600 text-sm">
          {properties.length} properties found
        </p>
      </div>

      {/* Loading / Empty */}
      {loading ? (
        <div className="flex justify-center py-10 text-gray-500">
          Loading...
        </div>
      ) : properties.length === 0 ? (
        <div className="flex justify-center py-10 text-gray-500">
          No properties found.
        </div>
      ) : (
        <>
          {/* Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((p) => (
              <Link
                key={p.id}
                href={`/properties/${p.slug || p.id}`}
                className="block bg-white border border-[#F2E3E7] rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden"
              >
                {/* Image */}
                <div className="relative w-full h-52 sm:h-44 md:h-48">
                  <Image
                    src={p.imageUrl || "/img/default-property.webp"}
                    alt={p.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>

                {/* Info */}
                <div className="p-4 space-y-2">
                  <div>
                    <h2 className="font-semibold text-base sm:text-sm text-[#25171A] line-clamp-1">
                      {p.name}
                    </h2>
                    <p className="text-sm text-gray-500">{p.city}</p>
                    <p className="text-xs text-gray-400 italic">{p.category}</p>
                  </div>

                  {/* Rating & Price */}
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs text-yellow-500">
                      ⭐ {p.rating?.toFixed(1) ?? "0.0"} / 5
                    </p>
                    <p className="font-semibold text-[#FF5841] text-sm sm:text-base">
                      Rp {p.price?.toLocaleString("id-ID") ?? "0"}
                    </p>
                  </div>

                  {/* Facilities */}
                  {(p.facilities?.length ?? 0) > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {p.facilities!.slice(0, 4).map((f) => {
                        const key = f.toLowerCase();
                        return (
                          <span
                            key={f}
                            className="flex items-center gap-1 px-2 py-1 bg-[#FFF5F5] border border-[#FFDCEB] text-[11px] rounded-full text-[#C53678]"
                          >
                            {facilityIcons[key] ?? "•"} {f}
                          </span>
                        );
                      })}
                      {p.facilities!.length > 4 && (
                        <span className="px-2 py-1 text-[11px] bg-gray-100 rounded-full">
                          +{p.facilities!.length - 4}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex justify-center gap-2 mt-8">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="px-3 py-1 border rounded text-sm disabled:opacity-50 hover:bg-gray-100"
            >
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-3 py-1 border rounded text-sm ${
                  currentPage === i + 1
                    ? "bg-[#FF5841] text-white"
                    : "hover:bg-gray-100"
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              disabled={currentPage === totalPages || totalPages === 0}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="px-3 py-1 border rounded text-sm disabled:opacity-50 hover:bg-gray-100"
            >
              Next
            </button>
          </div>
        </>
      )}
    </main>
  );
}
