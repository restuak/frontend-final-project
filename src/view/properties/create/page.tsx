"use client";

import { useState, useEffect, useMemo, useCallback, ChangeEvent } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Image from "next/image";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, Loader2, UploadCloud } from "lucide-react";

import useAuthStore from "@/store/authstore";
import MapPicker from "@/components/dashboard/mapPicker";
import { BE_URL, CLOUDINARY_CLOUD_NAME } from "@/configs/config";

/* -------------------- SCHEMA -------------------- */
const schema = z.object({
  name: z.string().min(3, "Property name must have at least 3 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  categoryId: z.string().min(1, "Category is required"),
  cityId: z.string().min(1, "City is required"),
});

type FormValues = z.infer<typeof schema>;
type Option = { id: string; name: string };

interface OptionsResponse {
  success: boolean;
  message?: string;
  categories: Option[];
  cities: Option[];
}

/* -------------------- PAGE -------------------- */
export default function CreatePropertyView() {
  const router = useRouter();
  const { token } = useAuthStore();

  const [categories, setCategories] = useState<Option[]>([]);
  const [cities, setCities] = useState<Option[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);

  const [address, setAddress] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");

  const CLOUD_NAME = CLOUDINARY_CLOUD_NAME || "dhunj7sj0";
  const UPLOAD_PRESET = "unsigned_default";

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  /* -------------------- FETCH OPTIONS -------------------- */
  const fetchOptions = useCallback(async (): Promise<void> => {
    try {
      const res = await fetch(`${BE_URL}api/properties?options=true`);
      const json: OptionsResponse = await res.json();
      if (!json.success)
        throw new Error(json.message || "Failed to load options");
      setCategories(json.categories);
      setCities(json.cities);
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Failed to load categories or cities";
      setErrorMsg(msg);
    } finally {
      setLoadingOptions(false);
    }
  }, []);

  useEffect(() => {
    void fetchOptions();
  }, [fetchOptions]);

  /* -------------------- MAP PICKER -------------------- */
  const handleMapChange = (pos: {
    lat: number;
    lng: number;
    address?: string;
  }) => {
    setLat(pos.lat.toString());
    setLng(pos.lng.toString());
    if (pos.address) setAddress(pos.address);
  };

  /* -------------------- UPLOAD IMAGES -------------------- */
  const uploadAll = useCallback(async (): Promise<string[]> => {
    const urls: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", UPLOAD_PRESET);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData }
      );

      const data: { secure_url?: string; error?: { message?: string } } =
        await res.json();
      if (!res.ok || !data.secure_url)
        throw new Error(data.error?.message || "Upload failed");

      urls.push(data.secure_url);
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }
    return urls;
  }, [files, CLOUD_NAME]);

  const onFilesChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const list = e.target.files;
    if (!list) return;
    const arr = Array.from(list);
    setFiles((prev) => [...prev, ...arr]);
    setPreviews((prev) => [...prev, ...arr.map((f) => URL.createObjectURL(f))]);
  };

  /* -------------------- SUBMIT -------------------- */
  const onSubmit = async (values: FormValues): Promise<void> => {
    try {
      setBusy(true);
      const imageUrls = await uploadAll();

      const payload = {
        name: values.name,
        description: values.description,
        category_id: values.categoryId,
        city_id: values.cityId,
        header_photo: imageUrls[0],
        pictures: imageUrls,
        address,
        lat,
        lng,
      };

      const res = await fetch(`${BE_URL}api/properties`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data: { success?: boolean; message?: string } = await res.json();
      if (!res.ok || !data.success)
        throw new Error(data.message || "Failed to save property");

      router.push("/dashboard/myproperties");
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "An unexpected error occurred";
      setErrorMsg(msg);
    } finally {
      setBusy(false);
    }
  };

  const disabled = useMemo(
    () => busy || loadingOptions,
    [busy, loadingOptions]
  );

  /* -------------------- UI -------------------- */
  return (
    <section className="max-w-6xl mx-auto pt-24 pb-16 px-4">
      <h1 className="text-3xl font-semibold text-center mb-8">
        Create a New Property
      </h1>

      {errorMsg && (
        <div className="flex items-center gap-2 text-red-700 bg-red-50 border border-red-300 rounded-xl p-3 mb-4">
          <AlertCircle className="h-4 w-4" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid md:grid-cols-5 gap-6"
      >
        <div className="md:col-span-3 space-y-6">
          <Card className="rounded-3xl shadow-sm">
            <CardContent className="p-6 space-y-4">
              <Label>Property Name</Label>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <Input {...field} placeholder="Example: Villa Mawar" />
                )}
              />
              {errors.name && (
                <p className="text-xs text-red-600">{errors.name.message}</p>
              )}

              <Label>Description</Label>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <Textarea
                    rows={5}
                    placeholder="Describe your property..."
                    {...field}
                  />
                )}
              />
              {errors.description && (
                <p className="text-xs text-red-600">
                  {errors.description.message}
                </p>
              )}

              <Label>Category</Label>
              <Controller
                name="categoryId"
                control={control}
                render={({ field }) => (
                  <select
                    {...field}
                    className="w-full border rounded-xl p-2 bg-[#FFFAFA]"
                    disabled={loadingOptions}
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
              />
              {errors.categoryId && (
                <p className="text-xs text-red-600">
                  {errors.categoryId.message}
                </p>
              )}

              <Label>City</Label>
              <Controller
                name="cityId"
                control={control}
                render={({ field }) => (
                  <select
                    {...field}
                    className="w-full border rounded-xl p-2 bg-[#FFFAFA]"
                    disabled={loadingOptions}
                  >
                    <option value="">Select city</option>
                    {cities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
              />
              {errors.cityId && (
                <p className="text-xs text-red-600">{errors.cityId.message}</p>
              )}
            </CardContent>
          </Card>

          {/* MAP */}
          <Card className="rounded-3xl shadow-sm">
            <CardContent className="p-6 space-y-3">
              <Label>Property Location</Label>
              <MapPicker onChange={handleMapChange} />
              <p className="text-xs text-gray-500 mt-2">
                Position: {lat || "-"}, {lng || "-"}
              </p>
              <Label>Full Address</Label>
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Auto-filled or edit manually"
              />
              <div className="grid grid-cols-2 gap-3 mt-2">
                <div>
                  <Label>Latitude</Label>
                  <Input value={lat} readOnly className="bg-gray-50" />
                </div>
                <div>
                  <Label>Longitude</Label>
                  <Input value={lng} readOnly className="bg-gray-50" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* PHOTOS */}
          <Card className="rounded-3xl shadow-sm">
            <CardContent className="p-6 space-y-3">
              <Label>Property Photos</Label>
              <p className="text-sm text-gray-500">
                Upload multiple photos showing the exterior, interior, and
                surrounding area. The first image will be used as the main cover
                photo.
              </p>
              <div className="border border-dashed rounded-xl p-4 flex items-center gap-3">
                <UploadCloud className="h-5 w-5" />
                <Input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={onFilesChange}
                />
              </div>

              {previews.length > 0 && (
                <div className="grid grid-cols-3 gap-3">
                  {previews.map((src, i) => (
                    <Image
                      key={i}
                      src={src}
                      alt={`preview-${i}`}
                      width={150}
                      height={150}
                      className="w-full h-28 object-cover rounded-xl border"
                    />
                  ))}
                </div>
              )}

              {busy && <Progress value={progress} />}
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={disabled}
              className="bg-[#C53678] hover:bg-[#a72d65] text-white rounded-xl"
            >
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {busy ? "Saving..." : "Save Property"}
            </Button>
          </div>
        </div>
      </form>
    </section>
  );
}
