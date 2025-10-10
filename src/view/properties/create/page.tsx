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
import { AlertCircle, Loader2, UploadCloud } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import MapPicker from "@/components/dashboard/mapPicker";
import useAuthStore from "@/store/authstore";
import { BE_URL, CLOUDINARY_CLOUD_NAME } from "@/configs/config";

/* -------------------- SCHEMA -------------------- */
const schema = z.object({
  name: z.string().min(3, "Nama minimal 3 karakter"),
  description: z.string().min(20, "Deskripsi minimal 20 karakter"),
  categoryId: z.string().min(1, "Pilih kategori"),
  cityId: z.string().min(1, "Pilih kota"),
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
  const [mapPosition, setMapPosition] = useState<{ lat: number; lng: number }>({
    lat: -7.7956,
    lng: 110.3695, // Default: Yogyakarta
  });

  const CLOUD_NAME = CLOUDINARY_CLOUD_NAME || "dhunj7sj0";
  const UPLOAD_PRESET = "unsigned_default";

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  /* -------------------- FETCH KATEGORI & KOTA -------------------- */
  const fetchOptions = useCallback(async (): Promise<void> => {
    try {
      const res = await fetch(`${BE_URL}api/properties?options=true`);
      const json: OptionsResponse = await res.json();
      if (!json.success) throw new Error(json.message || "Gagal memuat data");
      setCategories(json.categories);
      setCities(json.cities);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Gagal memuat kategori/kota";
      setErrorMsg(msg);
    } finally {
      setLoadingOptions(false);
    }
  }, []);

  useEffect(() => {
    void fetchOptions();
  }, [fetchOptions]);

  /* -------------------- UPLOAD FOTO KE CLOUDINARY -------------------- */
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
        throw new Error(data.error?.message || "Upload gagal");

      urls.push(data.secure_url);
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }
    return urls;
  }, [files, CLOUD_NAME]);

  /* -------------------- HANDLE FILE INPUT -------------------- */
  const onFilesChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const list = e.target.files;
    if (!list) return;
    const arr = Array.from(list);
    setFiles(arr);
    setPreviews(arr.map((f) => URL.createObjectURL(f)));
  };

  /* -------------------- SUBMIT FORM -------------------- */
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
        lat: mapPosition.lat,
        lng: mapPosition.lng,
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
        throw new Error(data.message || "Gagal menyimpan properti");

      router.push("/dashboard/myproperties");
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Terjadi kesalahan umum";
      setErrorMsg(msg);
    } finally {
      setBusy(false);
    }
  };

  const disabled = useMemo(
    () => busy || loadingOptions,
    [busy, loadingOptions]
  );

  /* -------------------- RENDER -------------------- */
  return (
    <section className="max-w-5xl mx-auto pt-24 pb-12 px-4">
      <h1 className="text-3xl font-semibold text-center mb-6">
        Tambah Properti Baru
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
        <div className="md:col-span-3 space-y-5">
          {/* === FORM DATA PROPERTI === */}
          <Card className="rounded-3xl shadow-sm">
            <CardContent className="p-6 space-y-4">
              {/* Nama Properti */}
              <Label>Nama Properti</Label>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <Input {...field} placeholder="Contoh: Villa Mawar" />
                )}
              />
              {errors.name && (
                <p className="text-xs text-red-600">{errors.name.message}</p>
              )}

              {/* Deskripsi */}
              <Label>Deskripsi</Label>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <Textarea
                    rows={5}
                    placeholder="Ceritakan detail properti..."
                    {...field}
                  />
                )}
              />
              {errors.description && (
                <p className="text-xs text-red-600">
                  {errors.description.message}
                </p>
              )}

              {/* ✅ Kategori */}
              <Label>Kategori</Label>
              <Controller
                name="categoryId"
                control={control}
                render={({ field }) => (
                  <select
                    {...field}
                    className="w-full border rounded-xl p-2 bg-[#FFFAFA]"
                    disabled={loadingOptions}
                  >
                    <option value="">Pilih kategori</option>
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

              {/* ✅ Kota */}
              <Label>Kota</Label>
              <Controller
                name="cityId"
                control={control}
                render={({ field }) => (
                  <select
                    {...field}
                    className="w-full border rounded-xl p-2 bg-[#FFFAFA]"
                    disabled={loadingOptions}
                  >
                    <option value="">Pilih kota</option>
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

          {/* === MAP PICKER === */}
          <Card className="rounded-3xl shadow-sm">
            <CardContent className="p-6 space-y-3">
              <Label>Lokasi Properti di Peta</Label>
              <MapPicker onChange={setMapPosition} />
              <p className="text-xs text-gray-500 mt-2">
                Posisi: {mapPosition.lat.toFixed(4)},{" "}
                {mapPosition.lng.toFixed(4)}
              </p>
            </CardContent>
          </Card>

          {/* === UPLOAD FOTO === */}
          <Card className="rounded-3xl shadow-sm">
            <CardContent className="p-6 space-y-3">
              <Label>Foto Properti</Label>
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

          {/* === SUBMIT BUTTON === */}
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={disabled}
              className="bg-[#C53678] hover:bg-[#a72d65] text-white rounded-xl"
            >
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {busy ? "Menyimpan..." : "Simpan Properti"}
            </Button>
          </div>
        </div>
      </form>
    </section>
  );
}
