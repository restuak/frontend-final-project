import { useCallback, useEffect, useState } from "react";

import { BE_URL, CLOUDINARY_CLOUD_NAME } from "@/configs/config";
import useAuthStore from "@/store/authstore";
import {
  PropertyEditData,
  PropertyEditOption,
  PropertyEditRoom,
  PropertyRoomModalState,
} from "@/interface/view/myPropertiesEdit.types";

const DEFAULT_CLOUD_NAME = CLOUDINARY_CLOUD_NAME || "dhunj7sj0";

interface UsePropertyEditParams {
  slug: string;
}

export function usePropertyEdit({ slug }: UsePropertyEditParams) {
  const { token } = useAuthStore();

  const [property, setProperty] = useState<PropertyEditData | null>(null);
  const [categories, setCategories] = useState<PropertyEditOption[]>([]);
  const [cities, setCities] = useState<PropertyEditOption[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [roomModal, setRoomModal] = useState<PropertyRoomModalState>({
    open: false,
    room: null,
  });

  const fetchDetail = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    try {
      const res = await fetch(`${BE_URL}api/properties/${slug}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        const data: PropertyEditData = json.data;
        setProperty({
          ...data,
          category_id: data.category?.id ?? data.category_id,
          city_id: data.city?.id ?? data.city_id,
        });
        const existingImages = Array.isArray(data.pictures)
          ? data.pictures.map((picture) => picture.url)
          : [];
        const headerPhoto = data.header_photo ? [data.header_photo] : [];
        setPreviews(existingImages.length ? existingImages : headerPhoto);
        setAddress(json.data.address ?? "");
      } else {
        setProperty(null);
        setPreviews([]);
      }
    } catch (error) {
      console.error("Failed to fetch property detail", error);
      setProperty(null);
      setPreviews([]);
    } finally {
      setFiles([]);
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void fetchDetail();
  }, [fetchDetail]);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const res = await fetch(`${BE_URL}api/properties?options=true`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setCategories(Array.isArray(data.categories) ? data.categories : []);
          setCities(Array.isArray(data.cities) ? data.cities : []);
        }
      } catch (error) {
        console.error("Failed to fetch property options", error);
      }
    };

    fetchOptions();
  }, []);

  const uploadImages = useCallback(async (): Promise<string[]> => {
    if (!files.length) return [];
    const uploadedUrls: string[] = [];

    for (const file of files) {
      const form = new FormData();
      form.append("file", file);
      form.append("upload_preset", "unsigned_default");

      try {
        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${DEFAULT_CLOUD_NAME}/image/upload`,
          {
            method: "POST",
            body: form,
          }
        );
        const result = await response.json();
        if (result.secure_url) {
          uploadedUrls.push(result.secure_url);
        }
      } catch (error) {
        console.error("Failed to upload image", error);
      }
    }

    return uploadedUrls;
  }, [files]);

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const list = event.target.files;
      if (!list) return;
      const selected = Array.from(list);
      setFiles(selected);
      const previewsFromFiles = selected.map((file) =>
        URL.createObjectURL(file)
      );
      setPreviews((prev) => [...prev, ...previewsFromFiles]);
    },
    []
  );

  const handleImageDelete = useCallback((url: string) => {
    setPreviews((prev) => prev.filter((image) => image !== url));
  }, []);

  const updateProperty = useCallback((changes: Partial<PropertyEditData>) => {
    setProperty((prev) => (prev ? { ...prev, ...changes } : prev));
  }, []);

  const handleSaveProperty = useCallback(async () => {
    if (!property) return;
    if (!token) {
      alert("Please login again.");
      return;
    }

    try {
      setSaving(true);
      const newUrls = await uploadImages();
      const existingUrls = previews.filter((preview) => preview.startsWith("http"));
      const pictures = [...existingUrls, ...newUrls];

      const payload = {
        name: property.name,
        description: property.description,
        category_id: property.category_id,
        city_id: property.city_id,
        header_photo: pictures[0] || property.header_photo || null,
        pictures,
        latitude: property.latitude,
        longitude: property.longitude,
        address,
      };

      const response = await fetch(`${BE_URL}api/properties/${slug}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        alert("✅ Property updated successfully!");
        await fetchDetail();
      } else {
        alert(data.message || "Failed to update property");
      }
    } catch (error) {
      console.error("Failed to update property", error);
      alert("Error updating property");
    } finally {
      setSaving(false);
    }
  }, [address, fetchDetail, previews, property, slug, token, uploadImages]);

  const openCreateRoom = useCallback(() => {
    setRoomModal({ open: true, room: null });
  }, []);

  const openEditRoom = useCallback((room: PropertyEditRoom) => {
    setRoomModal({ open: true, room });
  }, []);

  const closeRoomModal = useCallback(() => {
    setRoomModal({ open: false, room: null });
  }, []);

  return {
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
  };
}
