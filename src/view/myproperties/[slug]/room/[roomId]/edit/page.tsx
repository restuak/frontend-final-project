"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import useAuthStore from "@/store/authstore";
import useLoadingStore from "@/store/loadingstore";
import { BE_URL } from "@/configs/config";
import RoomDetailsSection from "../../components/roomDetailsSection";
import RoomFacilitiesSection from "../../components/roomFacilitiesSection";
import RoomPhotosSection from "../../components/roomPhotosSection";
import { useRoomComposer } from "../../hooks/useRoomComposer";
import { PropertyRoomDetail } from "@/interface/view/myPropertiesRoom.types";

export default function EditRoomView() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const roomId = params.roomId as string;

  const { token } = useAuthStore();
  const { showLoading, hideLoading } = useLoadingStore();

  const {
    form,
    roomTypes,
    bedTypes,
    facilities,
    previews,
    loadingOptions,
    setForm,
    setFormField,
    setPreviews,
    handleFileChange,
    handleImageDelete,
    uploadImages,
  } = useRoomComposer();

  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadRoom = async () => {
      try {
        const res = await fetch(`${BE_URL}api/properties/${slug}`);
        const data = await res.json();
        if (data.success) {
          const room: (PropertyRoomDetail & {
            room_type_id?: string;
            facilities?: string[];
          }) | undefined = data.data.rooms.find(
            (item: PropertyRoomDetail) => item.id === roomId
          );
          if (room) {
            setForm({
              name: room.name,
              description: room.description ?? "",
              room_type_id: room.room_type_id ?? "",
              bed_type_id: room.bed_type_id ?? "",
              base_price: Number(room.price) || 0,
              capacity: Number(room.capacity) || 1,
              size: 10,
              total_rooms: Number(room.total_rooms) || 1,
              facility_ids: Array.isArray(room.facilities)
                ? room.facilities
                : [],
              pictures: room.images ?? [],
            });
            setPreviews(room.images ?? []);
          }
        }
      } catch (error) {
        console.error("Failed to load room", error);
      } finally {
        setInitialLoading(false);
      }
    };

    void loadRoom();
  }, [roomId, setForm, setPreviews, slug]);

  const toggleFacility = (facilityId: string) => {
    setForm((prev) => ({
      ...prev,
      facility_ids: prev.facility_ids.includes(facilityId)
        ? prev.facility_ids.filter((id) => id !== facilityId)
        : [...prev.facility_ids, facilityId],
    }));
  };

  const handleSubmit = async () => {
    if (!token) {
      alert("Please login again.");
      return;
    }

    try {
      setSaving(true);
      showLoading();
      const uploaded = await uploadImages();
      const existing = previews.filter((url) => url.startsWith("http"));
      const pictures = [...existing, ...uploaded];

      const payload = {
        ...form,
        pictures,
      };

      const response = await fetch(
        `${BE_URL}api/properties/${slug}/rooms/${roomId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );
      const data = await response.json();
      if (response.ok && data.success) {
        alert("Room updated successfully!");
        router.push(`/dashboard/myproperties/${slug}/rooms`);
      } else {
        alert(data.message || "Failed to update room");
      }
    } catch (error) {
      console.error("Failed to update room", error);
      alert("Failed to update room");
    } finally {
      hideLoading();
      setSaving(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center gap-2 text-gray-600">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading room...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 pb-16 pt-24">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[#25171A]">Edit Room</h1>
        <p className="text-sm text-gray-600">
          Update room information, amenities, and photos.
        </p>
      </div>

      {loadingOptions ? (
        <div className="flex h-32 items-center justify-center gap-2 text-gray-600">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading room options...
        </div>
      ) : (
        <>
          <RoomDetailsSection
            form={form}
            roomTypes={roomTypes}
            bedTypes={bedTypes}
            onChange={setFormField}
          />

          <RoomFacilitiesSection
            facilities={facilities}
            selected={form.facility_ids}
            onToggle={toggleFacility}
          />

          <RoomPhotosSection
            previews={previews}
            onUpload={handleFileChange}
            onRemove={handleImageDelete}
          />

          <div className="flex justify-end">
            <Button
              onClick={handleSubmit}
              disabled={saving}
              className="rounded-xl bg-[#C53678] text-white hover:bg-[#a72d65]"
            >
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
