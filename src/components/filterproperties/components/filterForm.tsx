"use client";

import { Button } from "@/components/ui/button";
import { FilterFormProps } from "@/interface/components/filterproperties/searchFilter.types";

const toggleFacility = (current: string[], next: string) =>
  current.includes(next)
    ? current.filter((facility) => facility !== next)
    : [...current, next];

export const FilterForm = ({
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
  options,
}: FilterFormProps) => (
  <div className="space-y-6 pb-10">
    <div>
      <label className="block text-sm font-semibold mb-2 text-[#4A3B3F]">City</label>
      <select
        className="w-full p-2 border rounded-lg border-[#F2E3E7] bg-[#FFFAFA] focus:outline-none focus:ring-1 focus:ring-[#C53678]"
        value={city}
        onChange={(event) => setCity(event.target.value)}
      >
        <option value="">Select City</option>
        {options.cities.map((item) => (
          <option key={item.id} value={item.name}>
            {item.name}
          </option>
        ))}
      </select>
    </div>

    <div>
      <label className="block text-sm font-semibold mb-2 text-[#4A3B3F]">Category</label>
      <select
        value={category}
        onChange={(event) => setCategory(event.target.value)}
        className="w-full p-2 border rounded-lg border-[#F2E3E7] bg-[#FFFAFA] focus:outline-none focus:ring-1 focus:ring-[#C53678]"
      >
        {options.categories.map((item) => (
          <option key={item.id} value={item.name.toLowerCase()}>
            {item.name}
          </option>
        ))}
      </select>
    </div>

    <div>
      <label className="block text-sm font-semibold mb-2 text-[#4A3B3F]">Max Price</label>
      <input
        type="range"
        min={0}
        max={MAX_PRICE}
        step={50_000}
        value={maxPrice}
        onChange={(event) => setMaxPrice(Number(event.target.value))}
        className="w-full accent-[#C53678]"
      />
      <p className="text-sm mt-1 text-[#4A3B3F]">
        Up to Rp {maxPrice.toLocaleString("id-ID")}
      </p>
    </div>

    <div>
      <label className="block text-sm font-semibold mb-2 text-[#4A3B3F]">Facilities</label>
      <div className="grid grid-cols-2 gap-2">
        {options.facilities.map((item) => {
          const facilityValue = item.name.toLowerCase();
          const isChecked = facilities.includes(facilityValue);

          return (
            <label key={item.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => setFacilities(toggleFacility(facilities, facilityValue))}
                className="accent-[#C53678]"
              />
              <span className="capitalize">{item.name}</span>
            </label>
          );
        })}
      </div>
    </div>

    <Button
      onClick={resetFilters}
      className="w-full bg-[#FCE9F2] hover:bg-[#FFDCEB] text-[#C53678] font-medium rounded-xl py-2 transition"
    >
      Reset Filters
    </Button>
  </div>
);
