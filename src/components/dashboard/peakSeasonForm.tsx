"use client";

import { useState } from "react";
import { BE_URL } from "@/configs/config";
import { DateRange, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

// Type untuk form state
interface PeakSeasonFormState {
  startDate: Date;
  endDate: Date;
  value: string;
  type: "NOMINAL" | "PERCENTAGE";
}

interface PeakSeasonFormProps {
  propertySlug: string;
}

interface DateRangeSelection {
  startDate: Date;
  endDate: Date;
  key: string;
}

export default function PeakSeasonForm({ propertySlug }: PeakSeasonFormProps) {
  const [form, setForm] = useState<PeakSeasonFormState>({
    startDate: new Date(),
    endDate: new Date(),
    value: "",
    type: "NOMINAL",
  });

  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<DateRangeSelection[]>([
    { startDate: new Date(), endDate: new Date(), key: "selection" },
  ]);

  const handleSubmit = async (): Promise<void> => {
    setLoading(true);
    try {
      const res = await fetch(`${BE_URL}api/properties/${propertySlug}/peak`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          startDate: dateRange[0].startDate,
          endDate: dateRange[0].endDate,
        }),
      });
      const data: { success?: boolean; message?: string } = await res.json();
      alert(data.success ? "Peak season added!" : data.message || "Failed");
    } catch (err) {
      console.error("Failed to save peak season", err);
      alert("Failed to save");
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (item: RangeKeyDict): void => {
    const selection = item.selection;
    const start = selection.startDate ?? new Date();
    const end = selection.endDate ?? new Date();
    setDateRange([{ startDate: start, endDate: end, key: "selection" }]);
    setForm((prev) => ({ ...prev, startDate: start, endDate: end }));
  };

  return (
    <div className="p-4 border rounded-md bg-gray-50 mt-6">
      <h3 className="text-lg font-semibold mb-3 text-[#25171A]">
        Add Peak Season Rate
      </h3>

      <DateRange
        ranges={dateRange}
        onChange={handleDateChange}
        rangeColors={["#FF5841"]}
        months={1}
        direction="horizontal"
        className="mb-4"
      />

      <div className="flex flex-col md:flex-row gap-4 items-center">
        <input
          type="number"
          placeholder="Value"
          value={form.value}
          onChange={(e) => setForm({ ...form, value: e.target.value })}
          className="border p-2 rounded-md w-full"
        />
        <select
          value={form.type}
          onChange={(e) =>
            setForm({
              ...form,
              type: e.target.value as PeakSeasonFormState["type"],
            })
          }
          className="border p-2 rounded-md w-full md:w-48"
        >
          <option value="NOMINAL">Nominal</option>
          <option value="PERCENTAGE">Percentage</option>
        </select>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className={`px-6 py-2 rounded-md text-white font-semibold ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-[#FF5841] hover:bg-[#C53678]"
          }`}
        >
          {loading ? "Saving..." : "Add"}
        </button>
      </div>
    </div>
  );
}
