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
const VISIBLE_COUNT = 5;

export default function PropertiesShowcase() {
  const [properties, setProperties] = useState<PropertyParams[]>([]);
  const [allCategories, setAllCategories] = useState<string[]>(["all"]);
  const [category, setCategory] = useState("all");
  const [city, setCity] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { showLoading, hideLoading } = useLoadingStore();

  // Fetch default (fallback) data
  const fetchDefault = async () => {
    try {
      const { data } = await axios.get(`${BE_URL}api/properties`, {
        params: { take: TAKE, sort: "rating_desc" },
      });
      const items: PropertyParams[] = Array.isArray(data?.items)
        ? data.items
        : [];
      setProperties(items.slice(0, 10));
      setErrorMsg(null);
    } catch {
      setProperties([]);
    }
  };

  // Cari properti dalam radius ≤ 30 km dari kota
  const handleNearbyFallback = async (cityName: string) => {
    try {
      const geo = await fetch(
        `https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(
          cityName
        )}&countrycodes=ID&format=json&limit=1`
      );
      const [loc] = await geo.json();
      if (!loc?.lat || !loc?.lon) {
        setErrorMsg("No properties near you");
        await fetchDefault();
        return;
      }

      const latNum = Number(loc.lat);
      const lonNum = Number(loc.lon);
      const { data } = await axios.get(`${BE_URL}api/properties`);
      const all: PropertyParams[] = data?.items ?? [];

      const nearby = all.filter((p) => {
        if (!p.latitude || !p.longitude) return false;
        const dx = (Number(p.latitude) - latNum) * 111;
        const dy = (Number(p.longitude) - lonNum) * 111;
        const dist = Math.sqrt(dx * dx + dy * dy);
        return dist <= 30;
      });

      if (nearby.length === 0) {
        setErrorMsg("No properties near you");
        await fetchDefault();
      } else {
        setProperties(nearby);
        setErrorMsg(null);
      }
    } catch {
      setErrorMsg("No properties near you");
      await fetchDefault();
    }
  };

  // Fetch utama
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

        if (results.length === 0 && opts?.city) {
          await handleNearbyFallback(opts.city);
          return;
        }

        setProperties(results);
        setPage(0);
        setErrorMsg(null);

        const uniqueCats = Array.from(
          new Set(
            results
              .map((p) => p.category?.toLowerCase())
              .filter((c): c is string => Boolean(c))
          )
        );
        setAllCategories(["all", ...uniqueCats]);
      } catch {
        setProperties([]);
        setAllCategories(["all"]);
        setErrorMsg("Failed to load properties");
      } finally {
        hideLoading();
      }
    },
    [showLoading, hideLoading]
  );

  // Fetch awal
  useEffect(() => {
    fetchProperties({ category, city: city ?? undefined });
  }, [category, city, fetchProperties]);

  // Auto-slide carousel
  useEffect(() => {
    if (!properties.length) return;
    const interval = setInterval(() => {
      setPage((prev) =>
        (prev + 1) * VISIBLE_COUNT >= properties.length ? 0 : prev + 1
      );
    }, 6000);
    return () => clearInterval(interval);
  }, [properties]);

  // Dapatkan lokasi pengguna
  const handleEnableLocation = async () => {
    showLoading();
    try {
      if (!navigator.geolocation) {
        setErrorMsg("Location access not supported");
        await fetchDefault();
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
          if (detectedCity)
            await fetchProperties({ city: detectedCity, category });
          else {
            setErrorMsg("No properties near you");
            await fetchDefault();
          }
        },
        async () => {
          setErrorMsg("No properties near you");
          await fetchDefault();
        }
      );
    } catch {
      setErrorMsg("No properties near you");
      await fetchDefault();
    } finally {
      hideLoading();
    }
  };

  if (!properties.length)
    return (
      <p className="text-center my-10 text-gray-500">
        {errorMsg ?? "No properties found."}
      </p>
    );

  const start = page * VISIBLE_COUNT;
  const currentItems = properties.slice(start, start + VISIBLE_COUNT);

  return (
    <section className="max-w-7xl mx-auto px-6 py-10">
      <h2 className="text-2xl font-bold text-center mb-6">
        Recommended For You
      </h2>

      {errorMsg && <p className="text-center text-red-500 mb-4">{errorMsg}</p>}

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
            onClick={() => setCategory(cat || "all")}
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
                  src={p.imageUrl || "/img/default-property.jpg"}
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
