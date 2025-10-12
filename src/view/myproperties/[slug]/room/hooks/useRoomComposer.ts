import { useCallback, useEffect, useState } from "react";

import { BE_URL, CLOUDINARY_CLOUD_NAME } from "@/configs/config";
import {
  PropertyRoomForm,
  PropertyRoomOption,
} from "@/interface/view/myPropertiesRoom.types";

const DEFAULT_CLOUD_NAME = CLOUDINARY_CLOUD_NAME || "dhunj7sj0";

const DEFAULT_FORM: PropertyRoomForm = {
  name: "",
  description: "",
  room_type_id: "",
  bed_type_id: "",
  base_price: 0,
  capacity: 1,
  size: 10,
  total_rooms: 1,
  facility_ids: [],
  pictures: [],
};

export function useRoomComposer() {
  const [form, setForm] = useState<PropertyRoomForm>(DEFAULT_FORM);
  const [roomTypes, setRoomTypes] = useState<PropertyRoomOption[]>([]);
  const [bedTypes, setBedTypes] = useState<PropertyRoomOption[]>([]);
  const [facilities, setFacilities] = useState<PropertyRoomOption[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);

  useEffect(() => {
    const fetchOptions = async () => {
      setLoadingOptions(true);
      try {
        const res = await fetch(`${BE_URL}api/properties/options`);
        const data = await res.json();
        if (data.success) {
          setRoomTypes(data.room_types || []);
          setBedTypes(data.bed_types || []);
          setFacilities(data.facilities || []);
        }
      } catch (error) {
        console.error("Failed to fetch room options", error);
      } finally {
        setLoadingOptions(false);
      }
    };

    void fetchOptions();
  }, []);

  const setFormField = useCallback(<K extends keyof PropertyRoomForm>(
    key: K,
    value: PropertyRoomForm[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const list = event.target.files;
      if (!list) return;
      const selected = Array.from(list);
      setFiles(selected);
      const newPreviews = selected.map((file) => URL.createObjectURL(file));
      setPreviews((prev) => [...prev, ...newPreviews]);
    },
    []
  );

  const handleImageDelete = useCallback((url: string) => {
    setPreviews((prev) => prev.filter((image) => image !== url));
  }, []);

  const uploadImages = useCallback(async (): Promise<string[]> => {
    if (!files.length) return [];
    const uploaded: string[] = [];
    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", "unsigned_default");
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
          uploaded.push(data.secure_url);
        }
      } catch (error) {
        console.error("Failed to upload room image", error);
      }
    }
    return uploaded;
  }, [files]);

  const resetForm = useCallback(() => {
    setForm(DEFAULT_FORM);
    setFiles([]);
    setPreviews([]);
  }, []);

  return {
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
    resetForm,
  };
}
