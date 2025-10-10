"use client";

import { useState } from "react";
import { BE_URL } from "@/configs/config";
import Image from "next/image";

export default function PropertyForm({ property }: any) {
  const [form, setForm] = useState({
    name: property.name,
    description: property.description,
    city_id: property.city_id || "",
    category_id: property.category_id || "",
    header_photo: property.images?.[0] || "",
  });
  const [preview, setPreview] = useState(form.header_photo);
  const [saving, setSaving] = useState(false);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "unsigned_preset");

    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/dhunj7sj0/image/upload`,
        { method: "POST", body: formData }
      );
      const data = await res.json();
      setForm((prev) => ({ ...prev, header_photo: data.secure_url }));
      setPreview(data.secure_url);
    } catch (err) {
      console.error("Upload failed, using local fallback", err);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${BE_URL}api/properties/${property.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      alert(data.success ? "Property updated!" : data.message);
    } catch (err) {
      console.error("Failed to update property", err);
      alert("Failed to update property");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium">Property Name</label>
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          className="w-full border rounded-md p-2 mt-1"
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          className="w-full border rounded-md p-2 mt-1"
          rows={4}
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Header Photo</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="mt-2"
        />
        {preview && (
          <Image
            src={preview}
            alt="preview"
            width={300}
            height={200}
            className="rounded-md mt-3 object-cover"
          />
        )}
      </div>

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
