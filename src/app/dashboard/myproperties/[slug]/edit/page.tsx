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
import { MapPin, Loader2, UploadCloud, Trash2 } from "lucide-react";
import MapPicker from "@/components/dashboard/mapPicker";
import useAuthStore from "@/store/authstore";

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
}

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
  const CLOUD_NAME = CLOUDINARY_CLOUD_NAME || "dhunj7sj0";

  /* -------------------- FETCH PROPERTY -------------------- */
  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await fetch(`${BE_URL}api/properties/${slug}`);
        const data = await res.json();
        if (data.success && data.data) {
          const d = data.data;
          const existingImages =
            d.pictures?.map((p: { url: string }) => p.url) || [];
          setProperty({
            ...d,
            city_id: d.city?.id ?? "",
            category_id: d.category?.id ?? "",
          });
          setPreviews(existingImages);
        }
      } catch (err) {
        console.error("Failed to fetch property:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [slug]);

  /* -------------------- FETCH CATEGORIES & CITIES -------------------- */
  useEffect(() => {
    const fetchOptions = async () => {
      const res = await fetch(`${BE_URL}api/properties?options=true`);
      const data = await res.json();
      if (data.success) {
        setCategories(data.categories);
        setCities(data.cities);
      }
    };
    fetchOptions();
  }, []);

  /* -------------------- UPLOAD NEW IMAGES -------------------- */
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

  /* -------------------- FILE HANDLERS -------------------- */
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

  /* -------------------- SAVE CHANGES -------------------- */
  const handleSave = async () => {
    if (!property) return;
    try {
      setSaving(true);

      // Upload new Cloudinary images
      const newUrls = await uploadImages();

      // Filter only valid Cloudinary URLs (skip blob:)
      const validUrls = previews.filter((p) => p.startsWith("http"));
      const allUrls = [...validUrls, ...newUrls];

      const payload = {
        name: property.name,
        description: property.description,
        category_id: property.category_id,
        city_id: property.city_id,
        header_photo: allUrls[0] || property.header_photo,
        pictures: allUrls.map((url) => ({ url })),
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
      if (data.success) {
        alert("✅ Property updated successfully!");
        window.location.reload();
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

  /* -------------------- RENDER -------------------- */
  if (loading)
    return <p className="text-center mt-10 text-gray-600">Loading...</p>;
  if (!property)
    return (
      <p className="text-center mt-10 text-gray-600">Property not found.</p>
    );

  return (
    <div className="max-w-6xl mx-auto px-4 pt-24 pb-10">
      <h1 className="text-3xl font-bold mb-6 text-[#25171A]">
        Edit Property — {property.name}
      </h1>

      <Card className="rounded-2xl shadow-sm">
        <CardContent className="p-6 space-y-6">
          {/* Name & Description */}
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

          {/* Category & City */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Category</Label>
              <select
                value={property.category_id}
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
                value={property.city_id}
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

          {/* Map Picker */}
          <div>
            <Label>Property Location</Label>
            <div className="mt-3 rounded-xl overflow-hidden border">
              <MapPicker
                {...({
                  defaultPosition: {
                    lat: Number(property.latitude) || -7.8,
                    lng: Number(property.longitude) || 110.36,
                  },
                  onChange: (
                    pos: { lat: number; lng: number },
                    addr?: string
                  ) => {
                    setProperty({
                      ...property,
                      latitude: pos.lat,
                      longitude: pos.lng,
                    });
                    if (addr) setAddress(addr);
                  },
                } as any)}
              />
            </div>
            <div className="flex gap-4 mt-3">
              <div className="flex-1">
                <Label>Address</Label>
                <Input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Auto-filled from map"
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

          {/* Photo Manager */}
          <div>
            <Label>Property Photos</Label>
            <p className="text-xs text-gray-500 mb-3">
              Upload clear, bright photos of each room and exterior. You can
              remove or add new ones anytime.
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

          {/* Save Button */}
          <div className="flex justify-end pt-4">
            <Button
              disabled={saving}
              onClick={handleSave}
              className="bg-[#C53678] hover:bg-[#a72d65] text-white rounded-xl"
            >
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
