"use client";

import { useState, ChangeEvent } from "react";
import { BE_URL } from "@/configs/config";
import Image from "next/image";

// Tipe data property yang digunakan di seluruh dashboard
export interface PropertyData {
  id: string;
  name: string;
  description?: string;
  slug?: string;
  header_photo?: string | null;
  images?: string[];
  city_id?: string;
  category_id?: string;
  latitude?: string | number | null;
  longitude?: string | number | null;
  created_at?: string;
  updated_at?: string;

  city?: {
    id?: string;
    name?: string;
  };
  category?: {
    id?: string;
    name?: string;
  };
}


interface PropertyFormProps {
  property: PropertyData;
}

export default function PropertyForm({ property }: PropertyFormProps) {
  const [form, setForm] = useState({
    name: property.name ?? "",
    description: property.description ?? "",
    city_id: property.city_id ?? "",
    category_id: property.category_id ?? "",
    header_photo: property.images?.[0] ?? "",
  });

  const [preview, setPreview] = useState<string>(form.header_photo);
  const [saving, setSaving] = useState(false);

  // Handle input changes (text/textarea)
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Handle image upload ke Cloudinary
  const handleImageUpload = async (
    e: ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "unsigned_preset");

    try {
      const res = await fetch(
        "https://api.cloudinary.com/v1_1/dhunj7sj0/image/upload",
        {
          method: "POST",
          body: formData,
        }
      );
      const data: { secure_url?: string } = await res.json();

      if (data.secure_url) {
        // ensure header_photo is always a string to satisfy state type
        setForm((prev) => ({ ...prev, header_photo: data.secure_url ?? "" }));
        setPreview(data.secure_url);
      } else {
        throw new Error("No secure_url returned");
      }
    } catch (err) {
      console.error("Upload failed, using local fallback:", err);
      setPreview(URL.createObjectURL(file));
    }
  };

  // Simpan perubahan ke backend
  const handleSave = async (): Promise<void> => {
    setSaving(true);
    try {
      const res = await fetch(`${BE_URL}api/properties/${property.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data: { success?: boolean; message?: string } = await res.json();
      alert(data.success ? "Property updated!" : data.message ?? "Failed");
    } catch (err) {
      console.error("Failed to update property:", err);
      alert("Failed to update property");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Property Name */}
      <div>
        <label className="block text-sm font-medium text-gray-800">
          Property Name
        </label>
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          className="w-full border rounded-md p-2 mt-1"
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-800">
          Description
        </label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          className="w-full border rounded-md p-2 mt-1"
          rows={4}
        />
      </div>

      {/* Header Photo */}
      <div>
        <label className="block text-sm font-medium text-gray-800">
          Header Photo
        </label>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="mt-2"
        />
        {preview && (
          <Image
            src={preview}
            alt="Property preview"
            width={300}
            height={200}
            className="rounded-md mt-3 object-cover"
          />
        )}
      </div>

      {/* Save Button */}
      <button
        onClick={handleSave}
        disabled={saving}
        className={`px-6 py-2 rounded-md text-white font-semibold ${
          saving
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-[#FF5841] hover:bg-[#C53678]"
        }`}
      >
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </div>
  );
}
