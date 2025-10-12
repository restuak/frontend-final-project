"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { BE_URL, CLOUDINARY_CLOUD_NAME } from "@/configs/config";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { UploadCloud, Trash2, Loader2 } from "lucide-react";
import useAuthStore from "@/store/authstore";

export default function EditRoomPage() {
  const params = useParams();
  const router = useRouter();
  const { token } = useAuthStore();
  const slug = params.slug as string;
  const roomId = params.roomId as string;
  const CLOUD_NAME = CLOUDINARY_CLOUD_NAME || "dhunj7sj0";

  const [room, setRoom] = useState<any>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [facilities, setFacilities] = useState<any[]>([]);
  const [bedTypes, setBedTypes] = useState<any[]>([]);

  // Fetch data
  useEffect(() => {
    const loadRoom = async () => {
      const res = await fetch(`${BE_URL}api/properties/${slug}`);
      const data = await res.json();
      if (data.success) {
        const roomData = data.data.rooms.find((r: any) => r.id === roomId);
        setRoom(roomData);
        setPreviews(roomData.images || []);
      }
    };

    const loadOptions = async () => {
      const [facRes, bedRes] = await Promise.all([
        fetch(`${BE_URL}api/properties?facilities=true`),
        fetch(`${BE_URL}api/properties?bedtypes=true`),
      ]);
      setFacilities((await facRes.json()).facilities || []);
      setBedTypes((await bedRes.json()).bedTypes || []);
    };

    loadRoom();
    loadOptions();
  }, [slug, roomId]);

  // File change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list) return;
    const arr = Array.from(list);
    setFiles(arr);
    const newPreview = arr.map((f) => URL.createObjectURL(f));
    setPreviews((prev) => [...prev, ...newPreview]);
  };

  const handleImageDelete = (url: string) => {
    setPreviews((prev) => prev.filter((img) => img !== url));
  };

  const uploadImages = async (): Promise<string[]> => {
    if (!files.length) return [];
    const urls: string[] = [];
    for (const file of files) {
      const form = new FormData();
      form.append("file", file);
      form.append("upload_preset", "unsigned_default");
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: "POST", body: form }
      );
      const data = await res.json();
      if (data.secure_url) urls.push(data.secure_url);
    }
    return urls;
  };

  const handleSave = async () => {
    if (!room || !token) return;
    setSaving(true);
    try {
      const newUrls = await uploadImages();
      const validUrls = previews.filter((p) => p.startsWith("http"));
      const allUrls = [...validUrls, ...newUrls];

      const payload = {
        name: room.name,
        description: room.description,
        base_price: Number(room.price),
        capacity: Number(room.capacity),
        bed_type_id: room.bed_type_id,
        total_rooms: Number(room.total_rooms || 1),
        pictures: allUrls,
      };

      const res = await fetch(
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

      const data = await res.json();
      if (data.success) {
        alert("Room updated successfully!");
        router.push(`/dashboard/myproperties/${slug}/rooms`);
      } else {
        alert(data.message || "Failed to update room");
      }
    } catch (err) {
      console.error(err);
      alert("Error saving room");
    } finally {
      setSaving(false);
    }
  };

  if (!room)
    return <p className="text-center mt-10 text-gray-600">Loading room...</p>;

  return (
    <div className="max-w-5xl mx-auto px-4 pt-24 pb-10">
      <h1 className="text-3xl font-bold mb-6 text-[#25171A]">
        Edit Room — {room.name}
      </h1>

      <div className="space-y-6 bg-white shadow p-6 rounded-2xl">
        <div>
          <Label>Name</Label>
          <Input
            value={room.name}
            onChange={(e) => setRoom({ ...room, name: e.target.value })}
          />
        </div>

        <div>
          <Label>Description</Label>
          <Textarea
            rows={3}
            value={room.description}
            onChange={(e) => setRoom({ ...room, description: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Base Price</Label>
            <Input
              type="number"
              value={room.price}
              onChange={(e) =>
                setRoom({ ...room, price: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <Label>Capacity</Label>
            <Input
              type="number"
              value={room.capacity}
              onChange={(e) =>
                setRoom({ ...room, capacity: Number(e.target.value) })
              }
            />
          </div>
        </div>

        <div>
          <Label>Bed Type</Label>
          <select
            value={room.bed_type_id || ""}
            onChange={(e) =>
              setRoom({ ...room, bed_type_id: e.target.value || null })
            }
            className="w-full border rounded-md p-2 bg-[#FFFAFA]"
          >
            <option value="">Select bed type</option>
            {bedTypes.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label>Room Photos</Label>
          <div className="grid grid-cols-3 gap-3 mb-4">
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

        <Button
          onClick={handleSave}
          disabled={saving}
          className="bg-[#C53678] text-white hover:bg-[#a72d65]"
        >
          {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
