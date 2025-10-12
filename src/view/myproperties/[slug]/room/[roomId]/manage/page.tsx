"use client";

import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import RoomFacilityManager from "./components/roomFacilityManager";
import RoomPricingManager from "./components/roomPricingManager";
import { useRoomFacilityPricing } from "./hooks/useRoomFacilityPricing";

export default function ManageRoomView() {
  const params = useParams();
  const slug = params.slug as string;
  const roomId = params.roomId as string;

  const {
    facilities,
    roomFacilities,
    pricings,
    newPrice,
    setNewPrice,
    loading,
    saving,
    addFacility,
    removeFacility,
    addPricing,
    removePricing,
  } = useRoomFacilityPricing({ slug, roomId });

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center gap-2 text-gray-600">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading room data...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 pb-16 pt-24">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[#25171A]">Room Management</h1>
        <p className="text-sm text-gray-600">
          Adjust facilities and seasonal pricing to keep this room up to date.
        </p>
      </div>

      <RoomFacilityManager
        facilities={facilities}
        selected={roomFacilities}
        saving={saving}
        onAdd={addFacility}
        onRemove={removeFacility}
      />

      <RoomPricingManager
        pricings={pricings}
        draft={newPrice}
        saving={saving}
        onChange={(updates) => setNewPrice({ ...newPrice, ...updates })}
        onAdd={addPricing}
        onRemove={removePricing}
      />
    </div>
  );
}
