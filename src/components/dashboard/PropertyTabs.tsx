"use client";

import { useState } from "react";
import PropertyForm from "./PropertyForm";
import RoomTable from "./RoomTable";
import PeakSeasonForm from "./PeakSeasonForm";

interface Props {
  propertySlug: string;
}

export default function PropertyTabs({ propertySlug }: Props) {
  const [activeTab, setActiveTab] = useState<
    "property" | "rooms" | "peakseason"
  >("property");

  const tabs = [
    { key: "property", label: "Property Info" },
    { key: "rooms", label: "Rooms Management" },
    { key: "peakseason", label: "Peak Season Rate" },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap border-b gap-3">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`py-2 px-4 font-medium border-b-2 transition ${
              activeTab === tab.key
                ? "border-[#FF5841] text-[#FF5841]"
                : "border-transparent text-gray-500 hover:text-[#FF5841]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {activeTab === "property" && (
          <PropertyForm propertySlug={propertySlug} />
        )}
        {activeTab === "rooms" && <RoomTable propertySlug={propertySlug} />}
        {activeTab === "peakseason" && (
          <PeakSeasonForm propertySlug={propertySlug} />
        )}
      </div>
    </div>
  );
}
