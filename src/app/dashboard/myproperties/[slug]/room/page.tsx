"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { BE_URL, CLOUDINARY_CLOUD_NAME } from "@/configs/config";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { UploadCloud, Trash2, Loader2 } from "lucide-react";
import useAuthStore from "@/store/authstore";

interface Option {
  id: string;
  name: string;
}

interface RoomForm {
  name: string;
  description: string;
  room_type_id: string;
  bed_type_id: string;
  base_price: number;
  facility_ids: string[];
  pictures: string[];
}

export default function ManageRoomsPage() {
  const { slug } = useParams() as { slug: string };
  const { token } = useAuthStore();

  const [form, setForm] = useState<RoomForm>({
    name: "",
    description: "",
    room_type_id: "",
    bed_type_id: "",
    base_price: 0,
    facility_ids: [],
    pictures: [],
  });

  const [roomTypes, setRoomTypes] = useState<Option[]>([]);
  const [bedTypes, setBedTypes] = useState<Option[]>([]);
  const [facilities, setFacilities] = useState<Option[]>([]);
  const [saving, setSaving] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const CLOUD_NAME = CLOUDINARY_CLOUD_NAME || "dhunj7sj0";

  // Fetch all options
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const res = await fetch(`${BE_URL}api/properties/options`);
        const data = await res.json();
        if (data.success) {
          setRoomTypes(data.room_types || []);
          setBedTypes(data.bed_types || []);
          setFacilities(data.facilities || []);
        }
      } catch (err) {
        console.error("Failed to fetch options", err);
      }
    };
    fetchOptions();
  }, []);

  // Handle file upload to Cloudinary
  const uploadImages = useCallback(async (): Promise<string[]> => {
    if (!files.length) return [];
    const urls: string[] = [];
    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", "unsigned_default");

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData }
      );
      const data = await res.json();
      if (data.secure_url) urls.push(data.secure_url);
    }
    return urls;
  }, [files, CLOUD_NAME]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list) return;
    const arr = Array.from(list);
    setFiles(arr);
    const newPreviews = arr.map((f) => URL.createObjectURL(f));
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const handleImageDelete = (url: string) => {
    setPreviews((prev) => prev.filter((img) => img !== url));
  };

  const handleSave = async () => {
    if (!form.name || !form.room_type_id) {
      alert("Room name and type are required!");
      return;
    }

    try {
      setSaving(true);
      const newUrls = await uploadImages();

      const payload = {
        ...form,
        pictures: [...previews.filter((p) => p.startsWith("http")), ...newUrls],
      };

      const res = await fetch(`${BE_URL}api/properties/${slug}/rooms`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        alert("✅ Room added successfully!");
        window.location.reload();
      } else {
        alert(data.message || "Failed to add room");
      }
    } catch (err) {
      console.error(err);
      alert("Error while adding room");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto pt-24 pb-10 px-4">
      <h1 className="text-3xl font-bold mb-6 text-[#25171A]">
        Manage Rooms for Property
      </h1>

      <Card>
        <CardContent className="p-6 space-y-6">
          <div>
            <Label>Room Name</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div>
            <Label>Description</Label>
            <Textarea
              rows={4}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Room Type</Label>
              <select
                value={form.room_type_id}
                onChange={(e) =>
                  setForm({ ...form, room_type_id: e.target.value })
                }
                className="w-full border rounded-md p-2 bg-[#FFFAFA]"
              >
                <option value="">Select Room Type</option>
                {roomTypes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label>Bed Type</Label>
              <select
                value={form.bed_type_id}
                onChange={(e) =>
                  setForm({ ...form, bed_type_id: e.target.value })
                }
                className="w-full border rounded-md p-2 bg-[#FFFAFA]"
              >
                <option value="">Select Bed Type</option>
                {bedTypes.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <Label>Facilities</Label>
            <div className="flex flex-wrap gap-3 mt-2">
              {facilities.map((f) => (
                <label key={f.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    value={f.id}
                    checked={form.facility_ids.includes(f.id)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setForm((prev) => ({
                        ...prev,
                        facility_ids: checked
                          ? [...prev.facility_ids, f.id]
                          : prev.facility_ids.filter((id) => id !== f.id),
                      }));
                    }}
                  />
                  {f.name}
                </label>
              ))}
            </div>
          </div>

          <div>
            <Label>Base Price (per night)</Label>
            <Input
              type="number"
              min={0}
              value={form.base_price}
              onChange={(e) =>
                setForm({ ...form, base_price: Number(e.target.value) })
              }
            />
          </div>

          <div>
            <Label>Room Photos</Label>
            <div className="grid grid-cols-3 gap-3 my-3">
              {previews.map((src, i) => (
                <div
                  key={i}
                  className="relative group rounded-lg overflow-hidden border"
                >
                  <Image
                    src={src}
                    alt={`photo-${i}`}
                    width={300}
                    height={200}
                    className="object-cover w-full h-32"
                  />
                  <button
                    type="button"
                    onClick={() => handleImageDelete(src)}
                    className="absolute top-2 right-2 bg-black/60 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 border border-dashed rounded-xl p-3">
              <UploadCloud size={18} />
              <Input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileChange}
              />
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button
              disabled={saving}
              onClick={handleSave}
              className="bg-[#C53678] hover:bg-[#a72d65] text-white rounded-xl"
            >
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {saving ? "Saving..." : "Save Room"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
