"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import PropertyEditHeader from "./components/propertyEditHeader";
import PropertyEditBasicsCard from "./components/propertyEditBasicsCard";
import PropertyEditLocationCard from "./components/propertyEditLocationCard";
import PropertyEditPhotosCard from "./components/propertyEditPhotosCard";
import PropertyRoomsSection from "./components/propertyRoomsSection";
import PropertyRoomModal from "./components/propertyRoomModal";
import { usePropertyEdit } from "./hooks/usePropertyEdit";

export default function EditPropertyView() {
  const params = useParams();
  const slug = (params?.slug as string) ?? "";

  const {
    property,
    categories,
    cities,
    previews,
    address,
    loading,
    saving,
    roomModal,
    setAddress,
    updateProperty,
    handleFileChange,
    handleImageDelete,
    handleSaveProperty,
    openCreateRoom,
    openEditRoom,
    closeRoomModal,
    fetchDetail,
  } = usePropertyEdit({ slug });

  const pageTitle = useMemo(() => {
    if (!property) return "Edit Property";
    return `Edit Property — ${property.name}`;
  }, [property]);

  if (loading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-3 text-gray-600">
        <Loader2 className="h-6 w-6 animate-spin" />
        Loading property...
      </div>
    );
  }

  if (!property) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center text-gray-600">
        Property not found.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 pb-12 pt-24">
      <PropertyEditHeader
        title={pageTitle}
        updatedAt={property.created_at}
        onAddRoom={openCreateRoom}
      />

      <PropertyEditBasicsCard
        property={property}
        categories={categories}
        cities={cities}
        onChange={updateProperty}
      />

      <PropertyEditLocationCard
        property={property}
        address={address}
        onAddressChange={setAddress}
        onLocationChange={(coords) =>
          updateProperty({ latitude: coords.lat, longitude: coords.lng })
        }
      />

      <PropertyEditPhotosCard
        previews={previews}
        isSaving={saving}
        onUpload={handleFileChange}
        onRemove={handleImageDelete}
        onSave={handleSaveProperty}
      />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[#25171A]">Rooms</h2>
          <button
            type="button"
            className="text-sm font-medium text-[#FF5841] hover:underline"
            onClick={openCreateRoom}
          >
            + Add Room
          </button>
        </div>
        <PropertyRoomsSection
          rooms={property.rooms}
          onEdit={openEditRoom}
          onCreate={openCreateRoom}
        />
      </section>

      <PropertyRoomModal
        open={roomModal.open}
        onClose={closeRoomModal}
        slug={slug}
        room={roomModal.room ?? undefined}
        onSaved={fetchDetail}
      />
    </div>
  );
}
