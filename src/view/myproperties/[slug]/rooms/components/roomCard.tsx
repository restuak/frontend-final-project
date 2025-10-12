import { useMemo, useState } from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  PropertyRoomListItem,
  PropertyRoomOption,
  RoomPricingFormPayload,
} from "@/interface/view/myPropertiesRoom.types";
import { DollarSign, Edit2, Trash2 } from "lucide-react";

interface RoomCardProps {
  room: PropertyRoomListItem;
  facilitiesCatalog: PropertyRoomOption[];
  onEdit: (room: PropertyRoomListItem) => void;
  onDelete: (roomId: string) => void;
  onAddFacility: (roomId: string, facilityId: string) => void;
  onRemoveFacility: (roomId: string, facilityId: string) => void;
  onAddPricing: (roomId: string, payload: RoomPricingFormPayload) => void;
  onRemovePricing: (roomId: string, pricingId: string) => void;
}

export default function RoomCard({
  room,
  facilitiesCatalog,
  onEdit,
  onDelete,
  onAddFacility,
  onRemoveFacility,
  onAddPricing,
  onRemovePricing,
}: RoomCardProps) {
  const [pricingDraft, setPricingDraft] = useState<RoomPricingFormPayload>({
    start_date: "",
    end_date: "",
    value: 0,
  });

  const facilityIds = useMemo(
    () => new Set((room.facilities ?? []).map((facility) => facility.id)),
    [room.facilities]
  );

  const handleSubmitPricing = () => {
    if (!pricingDraft.start_date || !pricingDraft.end_date || !pricingDraft.value) {
      alert("Please complete the pricing fields before adding.");
      return;
    }
    onAddPricing(room.id, pricingDraft);
    setPricingDraft({ start_date: "", end_date: "", value: 0 });
  };

  return (
    <Card className="border border-gray-100 shadow">
      <CardContent className="p-6">
        <Tabs defaultValue="info">
          <TabsList className="mb-4">
            <TabsTrigger value="info">Info</TabsTrigger>
            <TabsTrigger value="facilities">Facilities</TabsTrigger>
            <TabsTrigger value="pricing">Pricing</TabsTrigger>
          </TabsList>

          <TabsContent value="info" className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-[#25171A]">
                  {room.name}
                </h3>
                <p className="text-sm text-gray-600">{room.description}</p>
                <p className="text-sm text-gray-600">
                  Base Price: Rp {room.base_price.toLocaleString("id-ID")}
                </p>
                <p className="text-xs text-gray-500">
                  Capacity: {room.capacity} guests • Size: {room.size}m² • Total
                  Rooms: {room.total_rooms}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit(room)}
                >
                  <Edit2 size={14} />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-red-400 text-red-600 hover:bg-red-50"
                  onClick={() => onDelete(room.id)}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            </div>
            <div className="flex gap-2 overflow-x-auto">
              {room.pictures?.map((picture) => (
                <Image
                  key={picture.url}
                  src={picture.url}
                  alt="room"
                  width={120}
                  height={90}
                  className="rounded-md border"
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="facilities" className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(room.facilities ?? []).length ? (
                room.facilities?.map((facility) => (
                  <span
                    key={facility.id}
                    className="flex items-center gap-2 rounded-full bg-[#FF5841]/10 px-3 py-1 text-sm text-[#FF5841]"
                  >
                    {facility.name}
                    <button
                      type="button"
                      onClick={() => onRemoveFacility(room.id, facility.id)}
                      className="text-xs text-[#FF5841]/80 hover:text-[#FF5841]"
                    >
                      ×
                    </button>
                  </span>
                ))
              ) : (
                <p className="text-sm text-gray-500">No facilities added yet.</p>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              <Label className="sr-only" htmlFor={`facility-${room.id}`}>
                Add facility
              </Label>
              <select
                id={`facility-${room.id}`}
                className="rounded-md border px-3 py-2 text-sm"
                defaultValue=""
                onChange={(event) => {
                  const value = event.target.value;
                  if (value) {
                    onAddFacility(room.id, value);
                    event.target.value = "";
                  }
                }}
              >
                <option value="">Add Facility</option>
                {facilitiesCatalog.map((facility) => (
                  <option
                    key={facility.id}
                    value={facility.id}
                    disabled={facilityIds.has(facility.id)}
                  >
                    {facility.name}
                  </option>
                ))}
              </select>
            </div>
          </TabsContent>

          <TabsContent value="pricing" className="space-y-4">
            <div className="space-y-2">
              {room.pricings?.length ? (
                room.pricings.map((pricing) => (
                  <div
                    key={pricing.id || `${pricing.start_date}-${pricing.value}`}
                    className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                  >
                    <span>
                      {new Date(pricing.start_date).toLocaleDateString()} →
                      {" "}
                      {new Date(pricing.end_date).toLocaleDateString()} | Rp
                      {pricing.value.toLocaleString("id-ID")}
                    </span>
                    {pricing.id && (
                      <button
                        type="button"
                        className="text-xs text-red-500 hover:text-red-600"
                        onClick={() => onRemovePricing(room.id, pricing.id!)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">No pricing rules yet.</p>
              )}
            </div>
            <div className="grid gap-3 md:grid-cols-4">
              <div className="md:col-span-1">
                <Label>Start</Label>
                <Input
                  type="date"
                  value={pricingDraft.start_date}
                  onChange={(event) =>
                    setPricingDraft((prev) => ({
                      ...prev,
                      start_date: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="md:col-span-1">
                <Label>End</Label>
                <Input
                  type="date"
                  value={pricingDraft.end_date}
                  onChange={(event) =>
                    setPricingDraft((prev) => ({
                      ...prev,
                      end_date: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="md:col-span-1">
                <Label>Price</Label>
                <Input
                  type="number"
                  value={pricingDraft.value || ""}
                  onChange={(event) =>
                    setPricingDraft((prev) => ({
                      ...prev,
                      value: Number(event.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div className="md:col-span-1 flex items-end">
                <Button
                  className="w-full bg-[#C53678] text-white hover:bg-[#a72d65]"
                  onClick={handleSubmitPricing}
                >
                  <DollarSign size={16} className="mr-1" /> Add
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
