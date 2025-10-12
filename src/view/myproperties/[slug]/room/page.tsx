"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import useAuthStore from "@/store/authstore";
import useLoadingStore from "@/store/loadingstore";
import { BE_URL } from "@/configs/config";
import RoomDetailsSection from "./components/roomDetailsSection";
import RoomFacilitiesSection from "./components/roomFacilitiesSection";
import RoomPhotosSection from "./components/roomPhotosSection";
import { useRoomComposer } from "./hooks/useRoomComposer";

export default function CreateRoomView() {
  const { slug } = useParams() as { slug: string };
  const { token } = useAuthStore();
  const { showLoading, hideLoading } = useLoadingStore();

  const {
    form,
    roomTypes,
    bedTypes,
    facilities,
    previews,
    loadingOptions,
    setFormField,
    setForm,
    handleFileChange,
    handleImageDelete,
    uploadImages,
    resetForm,
  } = useRoomComposer();

  const [saving, setSaving] = useState(false);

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
    if (!form.name || !form.room_type_id) {
      alert("Room name and type are required.");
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

      const response = await fetch(`${BE_URL}api/properties/${slug}/rooms`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        alert("✅ Room added successfully!");
        resetForm();
      } else {
        alert(data.message || "Failed to add room");
      }
    } catch (error) {
      console.error("Failed to add room", error);
      alert("Failed to add room");
    } finally {
      hideLoading();
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 pb-16 pt-24">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[#25171A]">
          Create a New Room
        </h1>
        <p className="text-sm text-gray-600">
          Complete the details below to add a room to this property.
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
              {saving ? "Saving..." : "Create Room"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
