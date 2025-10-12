import { useCallback, useEffect, useState } from "react";

import { BE_URL, CLOUDINARY_CLOUD_NAME } from "@/configs/config";
import useAuthStore from "@/store/authstore";
import useLoadingStore from "@/store/loadingstore";
import {
  PropertyRoomListItem,
  PropertyRoomOption,
  PropertyRoomFormState,
  RoomManagementModalState,
  RoomPricingFormPayload,
} from "@/interface/view/myPropertiesRoom.types";

const DEFAULT_CLOUD_NAME = CLOUDINARY_CLOUD_NAME || "dhunj7sj0";

const INITIAL_FORM: PropertyRoomFormState = {
  name: "",
  base_price: "",
  capacity: "",
  size: "",
  total_rooms: "",
  description: "",
  pictures: [],
};

interface UseRoomsManagementParams {
  slug: string;
}

export function useRoomsManagement({ slug }: UseRoomsManagementParams) {
  const { token } = useAuthStore();
  const { showLoading, hideLoading } = useLoadingStore();

  const [rooms, setRooms] = useState<PropertyRoomListItem[]>([]);
  const [facilities, setFacilities] = useState<PropertyRoomOption[]>([]);
  const [modalState, setModalState] = useState<RoomManagementModalState>({
    open: false,
    room: null,
  });
  const [form, setForm] = useState<PropertyRoomFormState>(INITIAL_FORM);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchRooms = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    try {
      const res = await fetch(`${BE_URL}api/properties/${slug}`);
      const data = await res.json();
      if (res.ok && data?.data?.rooms) {
        setRooms(data.data.rooms);
      } else {
        setRooms([]);
      }
    } catch (error) {
      console.error("Failed to fetch rooms", error);
      setRooms([]);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  const fetchFacilities = useCallback(async () => {
    try {
      const res = await fetch(`${BE_URL}api/facilities`);
      const data = await res.json();
      if (res.ok && data.success) {
        setFacilities(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch facilities", error);
    }
  }, []);

  useEffect(() => {
    void fetchRooms();
    void fetchFacilities();
  }, [fetchRooms, fetchFacilities]);

  const resetForm = useCallback(() => {
    setForm(INITIAL_FORM);
  }, []);

  const openCreateModal = useCallback(() => {
    resetForm();
    setModalState({ open: true, room: null });
  }, [resetForm]);

  const openEditModal = useCallback((room: PropertyRoomListItem) => {
    setModalState({ open: true, room });
    setForm({
      name: room.name,
      base_price: room.base_price.toString(),
      capacity: room.capacity.toString(),
      size: room.size.toString(),
      total_rooms: room.total_rooms.toString(),
      description: room.description,
      pictures: room.pictures?.map((picture) => picture.url) ?? [],
    });
  }, []);

  const closeModal = useCallback(() => {
    setModalState({ open: false, room: null });
    resetForm();
  }, [resetForm]);

  const handleImageUpload = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", "ml_default");

      setUploading(true);
      showLoading();
      try {
        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${DEFAULT_CLOUD_NAME}/image/upload`,
          {
            method: "POST",
            body: formData,
          }
        );
        const data = await response.json();
        if (data.secure_url) {
          setForm((prev) => ({
            ...prev,
            pictures: [...prev.pictures, data.secure_url],
          }));
        }
      } catch (error) {
        console.error("Failed to upload image", error);
      } finally {
        hideLoading();
        setUploading(false);
      }
    },
    [hideLoading, showLoading]
  );

  const handleImageRemove = useCallback((url: string) => {
    setForm((prev) => ({
      ...prev,
      pictures: prev.pictures.filter((picture) => picture !== url),
    }));
  }, []);

  const saveRoom = useCallback(async () => {
    if (!token) {
      alert("Please login again.");
      return false;
    }
    if (!form.name || !form.base_price) {
      alert("Name and price are required.");
      return false;
    }

    const payload = {
      name: form.name,
      base_price: Number(form.base_price),
      capacity: Number(form.capacity),
      size: Number(form.size),
      total_rooms: Number(form.total_rooms),
      description: form.description,
      pictures: form.pictures,
    };

    const isEditing = Boolean(modalState.room);
    const endpoint = isEditing
      ? `${BE_URL}api/properties/${slug}/rooms/${modalState.room?.id}`
      : `${BE_URL}api/properties/${slug}/rooms`;
    const method = isEditing ? "PUT" : "POST";

    showLoading();
    try {
      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        alert(isEditing ? "Room updated!" : "Room added!");
        await fetchRooms();
        closeModal();
        return true;
      }
      alert(data.message || "Failed to save room");
      return false;
    } catch (error) {
      console.error("Failed to save room", error);
      alert("Failed to save room");
      return false;
    } finally {
      hideLoading();
    }
  }, [closeModal, fetchRooms, form, hideLoading, modalState.room, showLoading, slug, token]);

  const deleteRoom = useCallback(
    async (roomId: string) => {
      if (!token) return false;
      showLoading();
      try {
        const response = await fetch(`${BE_URL}api/properties/${slug}/rooms/${roomId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (response.ok && data.success) {
          await fetchRooms();
          return true;
        }
        alert(data.message || "Failed to delete room");
        return false;
      } catch (error) {
        console.error("Failed to delete room", error);
        alert("Failed to delete room");
        return false;
      } finally {
        hideLoading();
      }
    },
    [fetchRooms, hideLoading, showLoading, slug, token]
  );

  const addFacility = useCallback(
    async (roomId: string, facilityId: string) => {
      if (!facilityId || !token) return;
      showLoading();
      try {
        await fetch(`${BE_URL}api/properties/${slug}/rooms/${roomId}/facility`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ facility_id: facilityId }),
        });
        await fetchRooms();
      } catch (error) {
        console.error("Failed to add facility", error);
      } finally {
        hideLoading();
      }
    },
    [fetchRooms, hideLoading, showLoading, slug, token]
  );

  const removeFacility = useCallback(
    async (roomId: string, facilityId: string) => {
      if (!token) return;
      showLoading();
      try {
        await fetch(
          `${BE_URL}api/properties/${slug}/rooms/${roomId}/facility/${facilityId}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        await fetchRooms();
      } catch (error) {
        console.error("Failed to remove facility", error);
      } finally {
        hideLoading();
      }
    },
    [fetchRooms, hideLoading, showLoading, slug, token]
  );

  const addPricing = useCallback(
    async (roomId: string, payload: RoomPricingFormPayload) => {
      if (!token) return;
      showLoading();
      try {
        await fetch(`${BE_URL}api/properties/${slug}/rooms/${roomId}/pricing`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        await fetchRooms();
      } catch (error) {
        console.error("Failed to add pricing", error);
      } finally {
        hideLoading();
      }
    },
    [fetchRooms, hideLoading, showLoading, slug, token]
  );

  const removePricing = useCallback(
    async (roomId: string, pricingId: string) => {
      if (!token) return;
      showLoading();
      try {
        await fetch(
          `${BE_URL}api/properties/${slug}/rooms/${roomId}/pricing/${pricingId}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        await fetchRooms();
      } catch (error) {
        console.error("Failed to delete pricing", error);
      } finally {
        hideLoading();
      }
    },
    [fetchRooms, hideLoading, showLoading, slug, token]
  );

  return {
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
  };
}
