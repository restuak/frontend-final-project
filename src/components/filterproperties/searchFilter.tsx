"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { BE_URL } from "@/configs/config";
import { CityPropsParams } from "@/interface/property.types";

const CATEGORY_OPTIONS = [
  "all",
  "hotel",
  "villa",
  "apartment",
  "resort",
  "guesthouse",
];

const FACILITY_OPTIONS = ["wifi", "pool", "parking", "ac"];

export default function SearchFilters({
  category,
  setCategory,
  maxPrice,
  setMaxPrice,
  facilities,
  setFacilities,
  resetFilters,
  MAX_PRICE,
  city,
  setCity,
}: CityPropsParams) {
  const [cityOptions, setCityOptions] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // ✅ Fetch daftar kota dari API property
  useEffect(() => {
    const fetchCities = async () => {
      try {
        const { data } = await axios.get(`${BE_URL}api/properties`, {
          params: { take: 500 },
        });

        const props: { city?: string }[] = data?.data || data?.items || [];
        const uniqueCities = Array.from(
          new Set(
            props
              .map((p) => p.city)
              .filter((c): c is string => Boolean(c && c.trim()))
          )
        );

        setCityOptions(uniqueCities);
      } catch (err) {
        console.error("Failed to fetch cities:", err);
        setCityOptions([]);
      }
    };

    fetchCities();
  }, []);

  // ✅ Update suggestions saat user mengetik
  const handleCityChange = (val: string) => {
    setCity(val);
    if (val.length > 1) {
      setSuggestions(
        cityOptions.filter((c) => c.toLowerCase().includes(val.toLowerCase()))
      );
    } else {
      setSuggestions([]);
    }
  };

  // ✅ Jika user pilih suggestion
  const handleSelectSuggestion = (val: string) => {
    setCity(val);
    setSuggestions([]);
  };

  return (
    <aside className="col-span-1 space-y-6 bg-white rounded-2xl p-5 shadow-sm border border-[#F2E3E7]">
      <h2 className="font-bold text-lg text-[#25171A]">Filter</h2>

      {/* 🏙️ City Filter */}
      <div className="relative">
        <label className="block text-sm font-semibold mb-2 text-[#4A3B3F]">
          City
        </label>
        <input
          type="text"
          value={city}
          onChange={(e) => handleCityChange(e.target.value)}
          placeholder="Search city..."
          className="w-full p-2 border rounded-lg border-[#F2E3E7] bg-[#FFFAFA] focus:outline-none focus:ring-1 focus:ring-[#C53678]"
        />
        {suggestions.length > 0 && (
          <ul className="absolute z-10 bg-white border border-gray-200 rounded-lg mt-1 max-h-40 overflow-y-auto w-full shadow-md">
            {suggestions.map((s, i) => (
              <li
                key={i}
                className="px-3 py-2 cursor-pointer hover:bg-[#FCE9F2]"
                onClick={() => handleSelectSuggestion(s)}
              >
                {s}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 🏷️ Category */}
      <div>
        <label className="block text-sm font-semibold mb-2 text-[#4A3B3F]">
          Category
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full p-2 border rounded-lg border-[#F2E3E7] bg-[#FFFAFA] focus:outline-none focus:ring-1 focus:ring-[#C53678]"
        >
          {CATEGORY_OPTIONS.map((c) => (
            <option key={c} value={c}>
              {c === "all" ? "All" : c.charAt(0).toUpperCase() + c.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* 💰 Price */}
      <div>
        <label className="block text-sm font-semibold mb-2 text-[#4A3B3F]">
          Max Price
        </label>
        <input
          type="range"
          min={0}
          max={MAX_PRICE}
          step={50_000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#C53678]"
        />
        <p className="text-sm mt-1 text-[#4A3B3F]">
          Up to Rp {maxPrice.toLocaleString("id-ID")}
        </p>
      </div>

      {/* 🧩 Facilities */}
      <div>
        <label className="block text-sm font-semibold mb-2 text-[#4A3B3F]">
          Facilities
        </label>
        <div className="grid grid-cols-2 gap-2">
          {FACILITY_OPTIONS.map((f) => (
            <label key={f} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={facilities.includes(f)}
                onChange={() =>
                  setFacilities(
                    facilities.includes(f)
                      ? facilities.filter((x) => x !== f)
                      : [...facilities, f]
                  )
                }
                className="accent-[#C53678]"
              />
              <span className="capitalize">{f}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 🔄 Reset Button */}
      <button
        onClick={resetFilters}
        className="w-full bg-[#FCE9F2] hover:bg-[#FFDCEB] text-[#C53678] font-medium rounded-xl py-2 transition"
      >
        Reset Filters
      </button>
    </aside>
  );
}
