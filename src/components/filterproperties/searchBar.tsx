"use client";

import { useState, useEffect } from "react";
import { DateRange, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import axios from "axios";
import { BE_URL } from "@/configs/config";
import { SearcPropsParams } from "@/interface/property.types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CityResponse {
  id: string;
  name: string;
}

interface DateRangeType {
  startDate?: Date;
  endDate?: Date;
  key: string;
}

export default function SearchBar({ onSearch }: SearcPropsParams) {
  const [city, setCity] = useState<string>("");
  const [citySuggestions, setCitySuggestions] = useState<string[]>([]);
  const [allCities, setAllCities] = useState<string[]>([]);
  const [openCalendar, setOpenCalendar] = useState(false);
  const [dateRange, setDateRange] = useState<DateRangeType[]>([
    { startDate: undefined, endDate: undefined, key: "selection" },
  ]);

  // ===== Fetch Cities =====
  useEffect(() => {
    const fetchCities = async () => {
      try {
        const { data } = await axios.get(
          `${BE_URL}api/properties?options=true`
        );
        if (data?.success && Array.isArray(data.cities)) {
          const rawCities: string[] = data.cities
            .map((c: CityResponse) => String(c.name).split(",")[0])
            .filter((name: string) => name.trim().length > 0);
          setAllCities([...new Set(rawCities)]);
        }
      } catch {
        setAllCities([]);
      }
    };
    fetchCities();
  }, []);

  // ===== Handlers =====
  const handleCityChange = (val: string) => {
    setCity(val);
    if (val.trim().length > 0) {
      const filtered = allCities.filter((c: string) =>
        c.toLowerCase().includes(val.toLowerCase())
      );
      setCitySuggestions(filtered);
    } else {
      setCitySuggestions([]);
    }
  };

  const handleDateChange = (ranges: RangeKeyDict) => {
    const selection = ranges.selection;
    setDateRange([
      {
        startDate: selection.startDate,
        endDate: selection.endDate,
        key: "selection",
      },
    ]);
  };

  const handleReset = () => {
    setDateRange([
      { startDate: undefined, endDate: undefined, key: "selection" },
    ]);
  };

  const handleSearch = () => {
    const start = dateRange[0]?.startDate;
    const end = dateRange[0]?.endDate;
    onSearch({
      location: city || undefined,
      duration:
        start && end
          ? { startDate: start as Date, endDate: end as Date }
          : undefined,
    });
  };

  // ===== Render =====
  return (
    <div className="w-full bg-white/90 backdrop-blur-md shadow-lg rounded-2xl p-4 flex flex-col sm:flex-row gap-4 relative z-[50]">
      {/* City Input */}
      <div className="flex-1 relative">
        <input
          type="text"
          placeholder="Search city..."
          value={city}
          onChange={(e) => handleCityChange(e.target.value)}
          className="w-full border rounded-lg px-4 py-2 text-[#4A3B3F] placeholder:text-[#4A3B3F] cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#FF5841]"
        />
        {citySuggestions.length > 0 && (
          <ul className="absolute z-[60] bg-white border rounded mt-1 shadow w-full text-sm max-h-40 overflow-y-auto">
            {citySuggestions.map((suggestion: string) => (
              <li
                key={suggestion}
                className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                onClick={() => {
                  setCity(suggestion);
                  setCitySuggestions([]);
                }}
              >
                {suggestion}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Date Button */}
      <div className="flex-1 relative">
        <button
          onClick={() => setOpenCalendar(true)}
          className="w-full border rounded-lg px-4 py-2 text-left text-[#4A3B3F] placeholder:text-[#4A3B3F] cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#FF5841]"
        >
          {dateRange[0].startDate && dateRange[0].endDate
            ? `${dateRange[0].startDate?.toLocaleDateString(
                "en-GB"
              )} - ${dateRange[0].endDate?.toLocaleDateString("en-GB")}`
            : "Pick your date"}
        </button>
      </div>

      {/* Search Button */}
      <button
        onClick={handleSearch}
        className="bg-[#FF5841] text-white px-6 py-2 rounded-lg hover:bg-[#C53678] transition font-medium cursor-pointer"
      >
        Search
      </button>

      {/* ===== Popup Calendar ===== */}
      <Dialog open={openCalendar} onOpenChange={setOpenCalendar}>
        <DialogContent className="max-w-md bg-white rounded-xl shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-[#25171A]">
              Pick Your Date
            </DialogTitle>
          </DialogHeader>

          <div className="pt-2">
            <DateRange
              ranges={dateRange as any}
              onChange={handleDateChange}
              moveRangeOnFirstSelection={false}
              showDateDisplay={false}
              editableDateInputs={false}
              months={1}
              direction="horizontal"
              rangeColors={["#FF5841"]}
            />

            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={handleReset}
                className="px-4 py-1.5 text-sm rounded bg-[#C53678] text-white hover:bg-[#a02c62]"
              >
                Reset
              </button>
              <button
                onClick={() => setOpenCalendar(false)}
                className="px-4 py-1.5 text-sm rounded bg-[#FF5841] text-white hover:bg-[#e14d38]"
              >
                OK
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
