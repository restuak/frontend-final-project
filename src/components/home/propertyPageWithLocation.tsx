"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";

import { usePropertyShowcase } from "./hooks/usePropertyShowcase";

const LOCATION_BUTTON_CLASSES =
  "flex items-center gap-2 px-5 py-3 text-sm rounded-lg border hover:bg-gray-50 transition";
const CAROUSEL_BUTTON_CLASSES =
  "absolute top-1/2 -translate-y-1/2 z-10 bg-black/30 hover:bg-black/50 text-white p-2 rounded-full";
const PROPERTY_CARD_CLASSES =
  "rounded-2xl overflow-hidden shadow border hover:shadow-lg transition bg-white";

const formatCategoryLabel = (value: string) =>
  value === "all" ? "All" : value.charAt(0).toUpperCase() + value.slice(1);

export default function PropertiesShowcase() {
  const {
    categories,
    category,
    city,
    currentItems,
    errorMsg,
    hasProperties,
    handleCategoryChange,
    handleEnableLocation,
    handleNext,
    handlePrev,
  } = usePropertyShowcase();

  if (!hasProperties)
    return (
      <p className="text-center my-10 text-gray-500">
        {errorMsg ?? "No properties found."}
      </p>
    );

  return (
    <section className="max-w-7xl mx-auto px-6 py-10">
      <h2 className="text-2xl font-bold text-center mb-6">Recommended For You</h2>

      {errorMsg && <p className="text-center text-red-500 mb-4">{errorMsg}</p>}

      <div className="flex justify-center mt-8">
        <button onClick={handleEnableLocation} className={LOCATION_BUTTON_CLASSES}>
          <MapPin className="w-4 h-4" />
          {city ? `Location: ${city}` : "Use My Location"}
        </button>
      </div>

      <div className="flex justify-center gap-3 mb-6 mt-6 flex-wrap">
        {categories.map((value) => (
          <button
            key={value}
            onClick={() => handleCategoryChange(value || "all")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              category === value
                ? "bg-[#FF5841] text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {formatCategoryLabel(value)}
          </button>
        ))}
      </div>

      <div className="relative">
        <button onClick={handlePrev} className={`${CAROUSEL_BUTTON_CLASSES} -left-6`}>
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {currentItems.map((property, index) => (
            <Link
              key={`${property.id}-${index}`}
              href={`/properties/${property.slug || property.id}`}
              className={PROPERTY_CARD_CLASSES}
            >
              <div className="relative w-full h-40 sm:h-48 lg:h-56">
                <Image
                  src={property.imageUrl || "/img/default-property.jpg"}
                  alt={property.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 50vw, 20vw"
                  priority={index < 2}
                />
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-base lg:text-lg line-clamp-1">
                  {property.name}
                </h3>
                <p className="text-sm text-gray-600 line-clamp-1">
                  {property.city || "-"}
                </p>
                <p className="text-sm text-[#FF5841] font-semibold">
                  Rp {Number(property.price ?? 0).toLocaleString("id-ID")}
                </p>
                <p className="text-xs text-yellow-500 mt-1">
                  ⭐ {Number(property.rating ?? 0).toFixed(1)} / 5
                </p>
              </div>
            </Link>
          ))}
        </div>

        <button onClick={handleNext} className={`${CAROUSEL_BUTTON_CLASSES} -right-6`}>
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
}
