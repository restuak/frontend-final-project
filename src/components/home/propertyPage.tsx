"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import axios from "axios";
import { MapPin, ChevronLeft, ChevronRight } from "lucide-react";
import { PropertyParams } from "@/interface/property.types";
import { BE_URL } from "@/configs/config";
import useLoadingStore from "@/store/loadingstore";

const TAKE = 50;
const VISIBLE_COUNT = 10;

export default function PropertiesShowcase() {
  const [properties, setProperties] = useState<PropertyParams[]>([]);
  const [allCategories, setAllCategories] = useState<string[]>(["all"]);
  const [category, setCategory] = useState("all");
  const [city, setCity] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  const { showLoading, hideLoading } = useLoadingStore();

  const fetchProperties = useCallback(
    async (opts?: { city?: string; category?: string }) => {
      showLoading();
      try {
        const params: Record<string, string | number> = {
          take: TAKE,
          sort: "rating_desc",
        };

        if (opts?.city) params.city = opts.city;
        if (opts?.category && opts.category !== "all")
          params.category = opts.category;

        const { data } = await axios.get(`${BE_URL}api/properties`, {
          params,
          headers: { "Cache-Control": "no-store" },
        });

        let results: PropertyParams[] = Array.isArray(data?.items)
          ? data.items
          : Array.isArray(data?.data)
          ? data.data
          : [];

        results = results.filter(
          (p) =>
            typeof p.imageUrl === "string" && p.imageUrl.trim() !== "" && p.name
        );

        // fallback kalau tidak ada hasil untuk kota terdeteksi
        if (results.length === 0 && opts?.city) {
          console.warn(`No results for ${opts.city}, fallback to all`);
          const { data: allData } = await axios.get(`${BE_URL}api/properties`, {
            params: { take: TAKE },
          });
          results = Array.isArray(allData?.items)
            ? allData.items
            : Array.isArray(allData?.data)
            ? allData.data
            : [];
        }

        setProperties(results);
        setPage(0);

        // Kategori unik
        const uniqueCats = Array.from(
          new Set(
            results
              .map((p) => p.category?.toLowerCase())
              .filter((c): c is string => Boolean(c))
          )
        );
        setAllCategories(["all", ...uniqueCats]);
      } catch (err) {
        console.error("Failed to fetch properties:", err);
        setProperties([]);
        setAllCategories(["all"]);
      } finally {
        hideLoading();
      }
    },
    [showLoading, hideLoading]
  );

  useEffect(() => {
    fetchProperties({ category, city: city ?? undefined });
  }, [category, city, fetchProperties]);

  useEffect(() => {
    if (!properties.length) return;
    const interval = setInterval(() => {
      setPage((prev) =>
        (prev + 1) * VISIBLE_COUNT >= properties.length ? 0 : prev + 1
      );
    }, 6000);
    return () => clearInterval(interval);
  }, [properties]);

  const handleEnableLocation = async () => {
    showLoading();
    try {
      if (!navigator.geolocation) {
        fetchProperties({ category });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;

          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const geoData = await geoRes.json();

          let detectedCity =
            geoData.address.city ||
            geoData.address.town ||
            geoData.address.village ||
            null;

          if (detectedCity) {
            detectedCity = detectedCity
              .replace(/kota\s+/i, "")
              .replace(/kabupaten\s+/i, "")
              .trim();
          }

          setCity(detectedCity);
          await fetchProperties({ city: detectedCity ?? undefined, category });
        },
        () => {
          fetchProperties({ category });
        }
      );
    } catch (err) {
      console.error("Geolocation failed:", err);
      fetchProperties({ category });
    } finally {
      hideLoading();
    }
  };

  if (!properties.length)
    return (
      <p className="text-center my-10 text-gray-500">No properties found.</p>
    );

  const start = page * VISIBLE_COUNT;
  const currentItems = properties.slice(start, start + VISIBLE_COUNT);

  return (
    <section className="max-w-7xl mx-auto px-6 py-10">
      <h2 className="text-2xl font-bold text-center mb-6">
        Recommended For You
      </h2>

      <div className="flex justify-center mt-8">
        <button
          onClick={handleEnableLocation}
          className="flex items-center gap-2 px-5 py-3 text-sm rounded-lg border hover:bg-gray-50 transition"
        >
          <MapPin className="w-4 h-4" />
          {city ? `Location: ${city}` : "Use My Location"}
        </button>
      </div>

      <div className="flex justify-center gap-3 mb-6 mt-6 flex-wrap">
        {allCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              category === cat
                ? "bg-[#FF5841] text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {cat === "all" ? "All" : cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      <div className="relative">
        <button
          onClick={() =>
            setPage((prev) =>
              prev === 0
                ? Math.floor(properties.length / VISIBLE_COUNT)
                : prev - 1
            )
          }
          className="absolute -left-6 top-1/2 -translate-y-1/2 z-10 bg-black/30 hover:bg-black/50 text-white p-2 rounded-full"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {currentItems.map((p, i) => (
            <Link
              key={`${p.id}-${i}`}
              href={`/properties/${p.slug || p.id}`}
              className="rounded-2xl overflow-hidden shadow border hover:shadow-lg transition bg-white"
            >
              <div className="relative w-full h-40 sm:h-48 lg:h-56">
                <Image
                  src={
                    p.imageUrl || p.header_photo || "/img/default-property.jpg"
                  }
                  alt={p.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 50vw, 20vw"
                  priority={i < 2}
                />
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-base lg:text-lg line-clamp-1">
                  {p.name}
                </h3>
                <p className="text-sm text-gray-600 line-clamp-1">
                  {p.city || "-"}
                </p>
                <p className="text-sm text-[#FF5841] font-semibold">
                  Rp {Number(p.price ?? 0).toLocaleString("id-ID")}
                </p>
                <p className="text-xs text-yellow-500 mt-1">
                  ⭐ {Number(p.rating ?? 0).toFixed(1)} / 5
                </p>
              </div>
            </Link>
          ))}
        </div>

        <button
          onClick={() =>
            setPage((prev) =>
              (prev + 1) * VISIBLE_COUNT >= properties.length ? 0 : prev + 1
            )
          }
          className="absolute -right-6 top-1/2 -translate-y-1/2 z-10 bg-black/30 hover:bg-black/50 text-white p-2 rounded-full"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
}
