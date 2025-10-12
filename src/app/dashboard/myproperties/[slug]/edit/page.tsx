"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { BE_URL, CLOUDINARY_CLOUD_NAME } from "@/configs/config";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Loader2,
  UploadCloud,
  Trash2,
  Plus,
  Edit2,
  Users,
  BedDouble,
} from "lucide-react";
import MapPicker from "@/components/dashboard/mapPicker";
import useAuthStore from "@/store/authstore";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";

/* ================== Types ================== */
interface Option {
  id: string;
  name: string;
}
interface PropertyData {
  id: string;
  name: string;
  description: string;
  header_photo?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  created_at?: string;
  category?: { id?: string; name?: string };
  city?: { id?: string; name?: string };
  category_id?: string;
  city_id?: string;
  pictures?: { url: string }[];
  // IMPORTANT: BE returns `rooms` (already mapped), not `room_types`
  rooms?: RoomItem[];
}
interface RoomItem {
  id: string;
  name: string;
  description?: string;
  capacity?: number;
  price?: number;
  images?: string[];
  facilities?: string[]; // as names
  // service detail may not include below; handled gracefully
  total_rooms?: number;
}
interface Position {
  lat: number;
  lng: number;
}

/* ================== Room Modal ================== */
type RoomModalProps = {
  open: boolean;
  onClose: () => void;
  slug: string;
  room?: RoomItem | null;
  onSaved: () => void;
};

function RoomModal({ open, onClose, slug, room, onSaved }: RoomModalProps) {
  const { token } = useAuthStore();
  const CLOUD_NAME = CLOUDINARY_CLOUD_NAME || "dhunj7sj0";

  const [name, setName] = useState<string>(room?.name ?? "");
  const [description, setDescription] = useState<string>(room?.description ?? "");
  const [capacity, setCapacity] = useState<number>(room?.capacity ?? 1);
  const [basePrice, setBasePrice] = useState<number>(room?.price ?? 0);
  const [size, setSize] = useState<number>(10);
  const [totalRooms, setTotalRooms] = useState<number>(room?.total_rooms ?? 1);

  const [bedTypes, setBedTypes] = useState<Option[]>([]);
  const [facilities, setFacilities] = useState<Option[]>([]);
  const [selectedBed, setSelectedBed] = useState<string>("");
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);

  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>(room?.images ?? []);
  const [saving, setSaving] = useState(false);

  // === Fetch bed types & facilities from backend ===
  useEffect(() => {
    const fetchRoomOptions = async () => {
      try {
        const res = await fetch(`${BE_URL}api/properties?options=true`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setBedTypes(data.bed_types || []);
          setFacilities(data.facilities || []);
        }
      } catch (err) {
        console.error("Failed to fetch room options:", err);
      }
    };
    fetchRoomOptions();
  }, []);


  useEffect(() => {
    setName(room?.name ?? "");
    setDescription(room?.description ?? "");
    setCapacity(room?.capacity ?? 1);
    setBasePrice(room?.price ?? 0);
    setTotalRooms(room?.total_rooms ?? 1);
    setSize(10);
    setFiles([]);
    setPreviews(room?.images ?? []);
    setSelectedBed("");
    setSelectedFacilities([]);
  }, [room, open]);

  // === File handlers ===
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list) return;
    const arr = Array.from(list);
    setFiles(arr);
    const newPreview = arr.map((f) => URL.createObjectURL(f));
    setPreviews((prev) => [...prev, ...newPreview]);
  };

  const handleImageDelete = (url: string) => {
    setPreviews((prev) => prev.filter((p) => p !== url));
  };

  const uploadImages = async (): Promise<string[]> => {
    if (!files.length) return [];
    const urls: string[] = [];
    for (const file of files) {
      const form = new FormData();
      form.append("file", file);
      form.append("upload_preset", "unsigned_default");
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (data.secure_url) urls.push(data.secure_url);
    }
    return urls;
  };

  // === Submit ===
  const handleSubmit = async () => {
    if (!token) return alert("Please login again.");
    if (!name) return alert("Room name is required.");
    if (!selectedBed) return alert("Bed type is required.");

    try {
      setSaving(true);
      const newUrls = await uploadImages();
      const validUrls = previews.filter((p) => p.startsWith("http"));
      const allUrls = [...validUrls, ...newUrls];

      const payload = {
        name,
        description,
        base_price: Number(basePrice) || 0,
        capacity: Number(capacity) || 1,
        size: Number(size) || 10,
        total_rooms: Number(totalRooms) || 1,
        bed_type_id: selectedBed,
        facility_ids: selectedFacilities,
        pictures: allUrls,
      };

      const endpoint = room
        ? `${BE_URL}api/properties/${slug}/rooms/${room.id}`
        : `${BE_URL}api/properties/${slug}/rooms`;
      const method = room ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        onSaved();
        onClose();
      } else {
        alert(data.message || "Failed to save room");
      }
    } catch (err) {
      console.error(err);
      alert("Error saving room");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto z-10000">
        <DialogHeader>
          <DialogTitle>{room ? "Edit Room" : "Add New Room"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Room name & description */}
          <div>
            <Label>Room Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div>
            <Label>Description</Label>
            <Textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Capacity / Rooms / Size / Price */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Capacity</Label>
              <Input
                type="number"
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
              />
            </div>
            <div>
              <Label>Total Rooms</Label>
              <Input
                type="number"
                value={totalRooms}
                onChange={(e) => setTotalRooms(Number(e.target.value))}
              />
            </div>
            <div>
              <Label>Size (m²)</Label>
              <Input
                type="number"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
              />
            </div>
            <div>
              <Label>Base Price (Rp)</Label>
              <Input
                type="number"
                value={basePrice}
                onChange={(e) => setBasePrice(Number(e.target.value))}
              />
            </div>
          </div>

          {/* Bed Type */}
          <div>
            <Label>Bed Type</Label>
            <select
              value={selectedBed}
              onChange={(e) => setSelectedBed(e.target.value)}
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

          {/* Facilities */}
          <div>
            <Label>Facilities</Label>
            <div className="grid grid-cols-2 gap-2 border rounded-md p-3 bg-[#FFFAFA] max-h-40 overflow-y-auto">
              {facilities.map((f) => (
                <label key={f.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selectedFacilities.includes(f.id)}
                    onChange={(e) => {
                      if (e.target.checked)
                        setSelectedFacilities([...selectedFacilities, f.id]);
                      else
                        setSelectedFacilities(
                          selectedFacilities.filter((id) => id !== f.id)
                        );
                    }}
                  />
                  {f.name}
                </label>
              ))}
            </div>
          </div>

          {/* Images */}
          <div>
            <Label>Room Photos</Label>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {previews.map((src, i) => (
                <div
                  key={i}
                  className="relative border rounded-md overflow-hidden"
                >
                  <Image
                    src={src}
                    alt={`room-${i}`}
                    width={220}
                    height={150}
                    className="object-cover w-full h-24"
                  />
                  <button
                    type="button"
                    onClick={() => handleImageDelete(src)}
                    className="absolute top-1 right-1 bg-black/60 text-white p-1 rounded-full"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 border border-dashed rounded-xl p-2">
              <UploadCloud size={16} />
              <Input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileChange}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button
            onClick={handleSubmit}
            disabled={saving}
            className="bg-[#C53678] hover:bg-[#a72d65] text-white"
          >
            {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {room ? "Save Changes" : "Create Room"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


/* ================== Main Page ================== */
export default function EditPropertyPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { token } = useAuthStore();

  const [property, setProperty] = useState<PropertyData | null>(null);
  const [categories, setCategories] = useState<Option[]>([]);
  const [cities, setCities] = useState<Option[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [files, setFiles] = useState<File[]>([]);
  const [address, setAddress] = useState("");
  const [previews, setPreviews] = useState<string[]>([]);
  const [roomModal, setRoomModal] = useState<{
    open: boolean;
    room?: RoomItem | null;
  }>({
    open: false,
    room: null,
  });

  const CLOUD_NAME = CLOUDINARY_CLOUD_NAME || "dhunj7sj0";

  /* Fetch property detail (NOTE: uses data.rooms) */
  const fetchDetail = useCallback(async () => {
    try {
      const res = await fetch(`${BE_URL}api/properties/${slug}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        const d: PropertyData = json.data;
        setProperty({
          ...d,
          category_id: d.category?.id ?? d.category_id,
          city_id: d.city?.id ?? d.city_id,
        });
        // for property photos preview
        const existing =
          Array.isArray(d.pictures) && d.pictures.length
            ? d.pictures.map((p) => p.url)
            : d.header_photo
            ? [d.header_photo]
            : [];
        setPreviews(existing);
      } else {
        setProperty(null);
      }
    } catch (err) {
      console.error("Failed to fetch property:", err);
      setProperty(null);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void fetchDetail();
  }, [fetchDetail]);

  /* Fetch categories & cities */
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
      } catch (err) {
        console.error("Failed to fetch options:", err);
      }
    };
    fetchOptions();
  }, []);

  /* Upload property images */
  const uploadImages = useCallback(async (): Promise<string[]> => {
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
  }, [files, CLOUD_NAME]);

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

  const handleSaveProperty = async () => {
    if (!property) return;
    if (!token) {
      alert("Please login again.");
      return;
    }
    try {
      setSaving(true);
      const newUrls = await uploadImages();
      const validUrls = previews.filter((p) => p.startsWith("http"));
      const allUrls = [...validUrls, ...newUrls];

      const payload = {
        name: property.name,
        description: property.description,
        category_id: property.category_id,
        city_id: property.city_id,
        header_photo: allUrls[0] || property.header_photo || null,
        pictures: allUrls, // repository update may ignore but we keep it for future handling
        latitude: property.latitude,
        longitude: property.longitude,
        address,
      };

      const res = await fetch(`${BE_URL}api/properties/${slug}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        alert("✅ Property updated successfully!");
        await fetchDetail();
      } else {
        alert(data.message || "Failed to update property");
      }
    } catch (err) {
      console.error(err);
      alert("Error updating property");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return <p className="text-center mt-10 text-gray-600">Loading...</p>;
  if (!property)
    return (
      <p className="text-center mt-10 text-gray-600">Property not found.</p>
    );

  return (
    <div className="max-w-6xl mx-auto px-4 pt-24 pb-10 space-y-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-[#25171A]">
          Edit Property — {property.name}
        </h1>
        <Button
          className="bg-[#FF5841] hover:bg-[#C53678] text-white flex gap-2"
          onClick={() => setRoomModal({ open: true, room: null })}
        >
          <Plus size={16} /> Add Room
        </Button>
      </div>

      {/* ====== Property Basics ====== */}
      <Card className="rounded-2xl shadow-sm">
        <CardContent className="p-6 space-y-6">
          <div>
            <Label>Name</Label>
            <Input
              value={property.name}
              onChange={(e) =>
                setProperty({ ...property, name: e.target.value })
              }
            />
          </div>

          <div>
            <Label>Description</Label>
            <Textarea
              rows={4}
              value={property.description}
              onChange={(e) =>
                setProperty({ ...property, description: e.target.value })
              }
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Category</Label>
              <select
                value={property.category_id ?? ""}
                onChange={(e) =>
                  setProperty({ ...property, category_id: e.target.value })
                }
                className="w-full border rounded-md p-2 bg-[#FFFAFA]"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label>City</Label>
              <select
                value={property.city_id ?? ""}
                onChange={(e) =>
                  setProperty({ ...property, city_id: e.target.value })
                }
                className="w-full border rounded-md p-2 bg-[#FFFAFA]"
              >
                <option value="">Select city</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* ====== Location ====== */}
          <div>
            <Label>Property Location</Label>
            <div className="mt-3 rounded-xl overflow-hidden -z-1000 border">
              <MapPicker
                position={{
                  lat: Number(property.latitude) || -7.8,
                  lng: Number(property.longitude) || 110.36,
                }}
                onChange={(pos) => {
                  setProperty({
                    ...property,
                    latitude: pos.lat,
                    longitude: pos.lng,
                  });
                }}
              />
            </div>
            <div className="flex gap-4 mt-3">
              <div className="flex-1">
                <Label>Address</Label>
                <Input
                  value={property.city  ? address : ""}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Optional, enter address..."
                />
              </div>
              <div className="w-1/4">
                <Label>Latitude</Label>
                <Input value={property.latitude ?? ""} readOnly />
              </div>
              <div className="w-1/4">
                <Label>Longitude</Label>
                <Input value={property.longitude ?? ""} readOnly />
              </div>
            </div>
          </div>

          {/* ====== Property Photos ====== */}
          <div>
            <Label>Property Photos</Label>
            <p className="text-xs text-gray-500 mb-3">
              Upload clear photos of rooms and exterior.
            </p>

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

          <div className="flex justify-end pt-4">
            <Button
              disabled={saving}
              onClick={handleSaveProperty}
              className="bg-[#C53678] hover:bg-[#a72d65] text-white rounded-xl"
            >
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ====== Room List ====== */}
      <div className="space-y-3">
        <h2 className="text-xl font-semibold text-[#25171A]">Rooms</h2>

        {property.rooms && property.rooms.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-6">
            {property.rooms.map((r) => {
              const cover = r.images?.[0] || "/noimage.png";
              return (
                <Card key={r.id} className="shadow-sm border">
                  <CardContent className="p-4 space-y-2">
                    <Image
                      src={cover}
                      alt={r.name}
                      width={400}
                      height={250}
                      className="rounded-lg object-cover w-full h-48"
                    />
                    <h3 className="font-semibold text-lg text-[#25171A]">
                      {r.name}
                    </h3>
                    {r.description && (
                      <p className="text-sm text-gray-600">{r.description}</p>
                    )}
                    <div className="flex gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Users size={14} /> {r.capacity ?? 1} guests
                      </div>
                      <div className="flex items-center gap-1">
                        <BedDouble size={14} /> {r.total_rooms ?? 1} rooms
                      </div>
                    </div>
                    <div className="flex justify-between pt-2">
                      <div className="text-sm font-medium text-[#FF5841]">
                        Rp {(r.price ?? 0).toLocaleString("id-ID")}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-[#C53678] border-[#C53678]"
                        onClick={() => setRoomModal({ open: true, room: r })}
                      >
                        <Edit2 size={14} /> Edit
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="border rounded-xl p-6 text-center text-sm text-gray-600 bg-[#FFFAFA]">
            No rooms yet. Click <strong>Add Room</strong> to create one.
          </div>
        )}
      </div>

      {/* ====== Room Modal ====== */}
      <RoomModal
        open={roomModal.open}
        onClose={() => setRoomModal({ open: false, room: null })}
        slug={slug}
        room={roomModal.room ?? undefined}
        onSaved={fetchDetail}
      />
    </div>
  );
}
