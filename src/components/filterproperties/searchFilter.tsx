"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { BE_URL } from "@/configs/config";
import { CityPropsParams } from "@/interface/property.types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface Option {
  id: string;
  name: string;
}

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
  const [cityOptions, setCityOptions] = useState<Option[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<Option[]>([]);
  const [facilityOptions, setFacilityOptions] = useState<Option[]>([]);
  const [open, setOpen] = useState(false);

  /* =======================================================
     Fetch categories, cities, and facilities
  ======================================================= */
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const { data } = await axios.get(`${BE_URL}api/properties`, {
          params: { options: "true" },
        });

        const { categories, cities, facilities } = data || {};

        setCityOptions(
          (cities || []).map((c: any) => ({
            id: c.id,
            name: String(c.name).split(",")[0].trim(),
          }))
        );

        setCategoryOptions([
          { id: "all", name: "All" },
          ...(categories || []).map((c: any) => ({
            id: c.id,
            name: c.name,
          })),
        ]);

        setFacilityOptions(
          (facilities || []).map((f: any) => ({
            id: f.id,
            name: f.name,
          }))
        );
      } catch (err) {
        console.error("Failed to fetch filter options:", err);
      }
    };

    fetchOptions();
  }, []);

  /* =======================================================
     Common Filter Form
  ======================================================= */
  const FilterForm = () => (
    <div className="space-y-6 pb-10">
      {/* City Dropdown */}
      <div>
        <label className="block text-sm font-semibold mb-2 text-[#4A3B3F]">
          City
        </label>
        <select
          className="w-full p-2 border rounded-lg border-[#F2E3E7] bg-[#FFFAFA] focus:outline-none focus:ring-1 focus:ring-[#C53678]"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        >
          <option value="">Select City</option>
          {cityOptions.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-semibold mb-2 text-[#4A3B3F]">
          Category
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full p-2 border rounded-lg border-[#F2E3E7] bg-[#FFFAFA] focus:outline-none focus:ring-1 focus:ring-[#C53678]"
        >
          {categoryOptions.map((c) => (
            <option key={c.id} value={c.name.toLowerCase()}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Max Price */}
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

      {/* Facilities */}
      <div>
        <label className="block text-sm font-semibold mb-2 text-[#4A3B3F]">
          Facilities
        </label>
        <div className="grid grid-cols-2 gap-2">
          {facilityOptions.map((f) => (
            <label key={f.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={facilities.includes(f.name.toLowerCase())}
                onChange={() =>
                  setFacilities(
                    facilities.includes(f.name.toLowerCase())
                      ? facilities.filter((x) => x !== f.name.toLowerCase())
                      : [...facilities, f.name.toLowerCase()]
                  )
                }
                className="accent-[#C53678]"
              />
              <span className="capitalize">{f.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Reset */}
      <Button
        onClick={resetFilters}
        className="w-full bg-[#FCE9F2] hover:bg-[#FFDCEB] text-[#C53678] font-medium rounded-xl py-2 transition"
      >
        Reset Filters
      </Button>
    </div>
  );

  /* =======================================================
     Responsive Layout
  ======================================================= */
  return (
    <>
      {/* 🖥️ Desktop Sidebar */}
      <aside className="hidden sm:block col-span-1 space-y-6 bg-white rounded-2xl p-5 shadow-sm border border-[#F2E3E7]">
        <h2 className="font-bold text-lg text-[#25171A]">Filter</h2>
        <FilterForm />
      </aside>

      {/* 📱 Mobile Button + Modal */}
      <div className="sm:hidden flex justify-center ">
        <Button
          onClick={() => setOpen(true)}
          className="bg-[#FF5841] text-white font-semibold py-2 px-5 rounded-full shadow-md"
        >
          Open Filters
        </Button>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent
            className="
              bg-white/95 backdrop-blur-md border border-[#F2E3E7] shadow-lg
              rounded-2xl max-w-[90%] w-full mx-auto mt-4 sm:max-w-md
              p-5 overflow-y-auto max-h-[85vh]
              flex flex-col items-center
            "
          >
            <DialogHeader className="sticky top-0 bg-white/90 w-full text-center z-10 pb-2 border-b border-gray-200">
              <DialogTitle className="text-center text-lg font-bold text-[#25171A]">
                Filters
              </DialogTitle>
            </DialogHeader>

            <div className="w-full mt-4">
              <FilterForm />
              <Button
                onClick={() => setOpen(false)}
                className="mt-4 w-full bg-[#FF5841] text-white font-semibold rounded-xl py-2"
              >
                Apply Filters
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
