"use client";

import { useState } from "react";
import { BE_URL } from "@/configs/config";
import { DateRange } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

export default function PeakSeasonForm({
  propertySlug,
}: {
  propertySlug: string;
}) {
  const [form, setForm] = useState({
    startDate: new Date(),
    endDate: new Date(),
    value: "",
    type: "NOMINAL",
  });
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<any>([
    { startDate: new Date(), endDate: new Date(), key: "selection" },
  ]);

  const handleSubmit = async () => {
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
      const data = await res.json();
      alert(data.success ? "Peak season added!" : data.message);
    } catch (err) {
      console.error("Failed to save peak season", err);
      alert("Failed to save");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 border rounded-md bg-gray-50 mt-6">
      <h3 className="text-lg font-semibold mb-3 text-[#25171A]">
        Add Peak Season Rate
      </h3>
      <DateRange
        ranges={dateRange}
        onChange={(item) => setDateRange([item.selection])}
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
          onChange={(e) => setForm({ ...form, type: e.target.value })}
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
