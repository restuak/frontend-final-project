"use client";

import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import RoomsHeader from "./components/roomsHeader";
import RoomModal from "./components/roomModal";
import RoomCard from "./components/roomCard";
import { useRoomsManagement } from "./hooks/useRoomsManagement";

export default function ManageRoomsView() {
  const params = useParams();
  const slug = params?.slug as string;

  const {
    rooms,
    facilities,
    modalState,
    form,
    uploading,
    loading,
    openCreateModal,
    openEditModal,
    closeModal,
    setForm,
    handleImageUpload,
    handleImageRemove,
    saveRoom,
    deleteRoom,
    addFacility,
    removeFacility,
    addPricing,
    removePricing,
  } = useRoomsManagement({ slug });

  const handleDeleteRoom = async (roomId: string) => {
    if (confirm("Delete this room?")) {
      await deleteRoom(roomId);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-24">
      <RoomsHeader onAddRoom={openCreateModal} />

      {loading ? (
        <div className="flex h-40 items-center justify-center gap-2 text-gray-600">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading rooms...
        </div>
      ) : rooms.length === 0 ? (
        <div className="rounded-xl border bg-[#FFFAFA] py-12 text-center text-sm text-gray-600">
          No rooms found. Add one to start managing!
        </div>
      ) : (
        <div className="space-y-8">
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              facilitiesCatalog={facilities}
              onEdit={openEditModal}
              onDelete={handleDeleteRoom}
              onAddFacility={addFacility}
              onRemoveFacility={removeFacility}
              onAddPricing={addPricing}
              onRemovePricing={removePricing}
            />
          ))}
        </div>
      )}

      <RoomModal
        open={modalState.open}
        isEditing={Boolean(modalState.room)}
        uploading={uploading}
        form={form}
        setForm={setForm}
        onClose={closeModal}
        onUpload={handleImageUpload}
        onRemoveImage={handleImageRemove}
        onSubmit={saveRoom}
      />
    </div>
  );
}
