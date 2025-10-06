"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";

// UI
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";

import { BE_URL } from "@/configs/config";
import useAuthStore from "@/store/authStore";
import {
  Image as ImageIcon,
  UploadCloud,
  Loader2,
  AlertCircle,
} from "lucide-react";

/**
 * FE ENV (Next.js):
 * NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=dhunj7sj0
 * NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=unsigned_default
 * NEXT_PUBLIC_BE_URL=http://localhost:8080/
 */
const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "dhunj7sj0";
const UPLOAD_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "unsigned_default";

// batasan file (sesuai pesanmu)
const MAX_FILES = 10;
const MAX_SIZE_MB = 5;
const ALLOWED_EXT = ["jpg", "jpeg", "png", "gif", "webp"];

const schema = z.object({
  name: z.string().min(3, "Nama minimal 3 karakter"),
  description: z.string().min(20, "Deskripsi minimal 20 karakter"),
  locationId: z.string().min(1, "Pilih lokasi"),
  categoryId: z.string().min(1, "Pilih kategori"),
});

type FormValues = z.infer<typeof schema>;
type Option = { id: string; name: string };

export default function CreatePropertyPage() {
  const router = useRouter();
  const { token } = useAuthStore();

  // Dropdown data
  const [categories, setCategories] = useState<Option[]>([]);
  const [cities, setCities] = useState<Option[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [optionsError, setOptionsError] = useState<string | null>(null);

  // Files state
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  // Submit/upload states
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // RHF
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      locationId: "",
      categoryId: "",
    },
  });

  // Fetch dropdown options
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoadingOptions(true);
        setOptionsError(null);

        const [catRes, cityRes] = await Promise.all([
          fetch(`${BE_URL}api/categories`),
          fetch(`${BE_URL}api/properties/cities`),
        ]);

        const [catJson, cityJson] = await Promise.all([
          catRes.json(),
          cityRes.json(),
        ]);

        if (!catRes.ok)
          throw new Error(catJson?.message || "Gagal memuat kategori");
        if (!cityRes.ok)
          throw new Error(cityJson?.message || "Gagal memuat kota");

        if (!mounted) return;

        setCategories(
          (catJson?.data || []).map((c: any) => ({ id: c.id, name: c.name }))
        );
        setCities(
          (cityJson?.data || []).map((c: any) => ({ id: c.id, name: c.name }))
        );
      } catch (e: any) {
        if (!mounted) return;
        setOptionsError(e?.message || "Gagal memuat data opsi");
      } finally {
        if (mounted) setLoadingOptions(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // cleanup objectURLs
  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  // Handle file input (+ validasi)
  const onFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list || list.length === 0) return;

    const arr = Array.from(list);

    // validasi jumlah
    if (arr.length > MAX_FILES) {
      setErrorMsg(`Maksimal ${MAX_FILES} file.`);
      return;
    }

    // validasi ukuran & ekstensi
    for (const f of arr) {
      const ext = f.name.split(".").pop()?.toLowerCase() || "";
      const sizeMB = f.size / (1024 * 1024);
      if (!ALLOWED_EXT.includes(ext)) {
        setErrorMsg(
          `Format tidak didukung. Gunakan: ${ALLOWED_EXT.join(
            ", "
          ).toUpperCase()}`
        );
        return;
      }
      if (sizeMB > MAX_SIZE_MB) {
        setErrorMsg(`Ukuran ${f.name} > ${MAX_SIZE_MB}MB.`);
        return;
      }
    }

    setErrorMsg(null);
    setFiles(arr);
    // cleanup previews lama
    previews.forEach((u) => URL.revokeObjectURL(u));
    setPreviews(arr.map((f) => URL.createObjectURL(f)));
  };

  // Upload ke Cloudinary (single)
  const uploadOneToCloudinary = async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);

    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData }
      );
      const data = await res.json();
      if (!res.ok)
        throw new Error(data?.error?.message || "Cloudinary upload gagal");
      return data.secure_url as string;
    } catch {
      return null; // biar langsung fallback
    }
  };

  // Fallback ke lokal BE (single)
  const uploadOneToLocal = async (file: File): Promise<string | null> => {
    try {
      const fd = new FormData();
      fd.append("file", file);

      const res = await fetch(`${BE_URL}api/uploads/local`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Local upload gagal");
      return data.url as string; // BE harus return { url }
    } catch {
      return null;
    }
  };

  // Upload semua file + progress + fallback
  const uploadAllWithFallback = async (selected: File[]): Promise<string[]> => {
    const urls: string[] = [];
    for (let i = 0; i < selected.length; i++) {
      const f = selected[i];
      let url = await uploadOneToCloudinary(f);
      if (!url) url = await uploadOneToLocal(f);
      if (!url) throw new Error(`Gagal mengunggah file: ${f.name}`);
      urls.push(url);
      setProgress(Math.round(((i + 1) / selected.length) * 100));
    }
    return urls;
  };

  const onSubmit = async (values: FormValues) => {
    if (busy) return;
    setBusy(true);
    setErrorMsg(null);
    setProgress(0);

    try {
      if (files.length === 0) {
        throw new Error("Unggah minimal 1 gambar properti.");
      }

      const imageUrls = await uploadAllWithFallback(files);

      const payload: any = {
        name: values.name,
        description: values.description,
        categoryId: values.categoryId,
        locationId: values.locationId,
        image: imageUrls[0], // cover
        images: imageUrls, // semua
      };

      const res = await fetch(`${BE_URL}api/properties`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Gagal membuat properti");

      router.push("/properties");
    } catch (e: any) {
      setErrorMsg(e?.message || "Terjadi kesalahan");
    } finally {
      setBusy(false);
    }
  };

  const submitDisabled = useMemo(
    () => busy || loadingOptions,
    [busy, loadingOptions]
  );

  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-[#25171A]">
          Tambah Properti Baru
        </h1>
        <p className="mt-1 text-sm text-[#4A3B3F]">
          Lengkapi detail di bawah ini. Gambar akan diunggah ke Cloudinary; jika
          gagal, otomatis disimpan sementara di server lokal.
        </p>
      </div>

      {optionsError && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-800">
          <AlertCircle className="h-4 w-4" />
          <span>{optionsError}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-6 md:grid-cols-5"
      >
        {/* LEFT */}
        <div className="md:col-span-3 space-y-5">
          <Card className="rounded-3xl border border-[#F2E3E7] shadow-sm">
            <CardContent className="p-6 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name">Nama Properti</Label>
                <Controller
                  control={control}
                  name="name"
                  render={({ field }) => (
                    <Input
                      id="name"
                      placeholder="Contoh: Villa Mawar"
                      {...field}
                    />
                  )}
                />
                {errors.name && (
                  <p className="text-xs text-red-600">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Deskripsi</Label>
                <Controller
                  control={control}
                  name="description"
                  render={({ field }) => (
                    <Textarea
                      id="description"
                      rows={5}
                      placeholder="Ceritakan detail properti Anda..."
                      {...field}
                    />
                  )}
                />
                {errors.description && (
                  <p className="text-xs text-red-600">
                    {errors.description.message}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Kategori</Label>
                  <Controller
                    control={control}
                    name="categoryId"
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={loadingOptions}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue
                            placeholder={
                              loadingOptions ? "Memuat..." : "Pilih kategori"
                            }
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.categoryId && (
                    <p className="text-xs text-red-600">
                      {errors.categoryId.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Lokasi/Kota</Label>
                  <Controller
                    control={control}
                    name="locationId"
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={loadingOptions}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue
                            placeholder={
                              loadingOptions ? "Memuat..." : "Pilih kota"
                            }
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {cities.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.locationId && (
                    <p className="text-xs text-red-600">
                      {errors.locationId.message}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border border-[#F2E3E7] shadow-sm">
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <Label>Foto Properti</Label>
                <div className="rounded-2xl border border-dashed border-[#F2E3E7] bg-[#FFFAFA] p-4">
                  <div className="flex items-center gap-3">
                    <UploadCloud className="h-4 w-4" />
                    <Input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={onFilesChange}
                    />
                  </div>
                  <p className="mt-1 text-xs text-[#4A3B3F]">
                    Format: {ALLOWED_EXT.join(", ").toUpperCase()} • Maks{" "}
                    {MAX_SIZE_MB}
                    MB/file • Maks {MAX_FILES} file.
                  </p>
                </div>
                {files.length === 0 && (
                  <p className="text-xs text-amber-700">
                    Belum ada gambar dipilih.
                  </p>
                )}
              </div>

              {previews.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {previews.map((src, i) => (
                    <div
                      key={i}
                      className="overflow-hidden rounded-xl border border-[#F2E3E7] bg-white"
                    >
                      <img
                        src={src}
                        alt={`preview-${i}`}
                        className="h-28 w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}

              {busy && (
                <div className="space-y-2">
                  <Progress value={progress} />
                  <p className="text-xs text-[#4A3B3F]">
                    Mengunggah gambar... {progress}%
                  </p>
                </div>
              )}

              {errorMsg && (
                <div className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-red-700">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={submitDisabled}
              className="rounded-xl bg-[#C53678] text-white hover:bg-[#a72d65]"
            >
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {busy
                ? "Menyimpan..."
                : loadingOptions
                ? "Memuat opsi..."
                : "Simpan Properti"}
            </Button>
          </div>
        </div>

        {/* RIGHT */}
        <div className="md:col-span-2 space-y-4">
          <Card className="rounded-3xl border border-[#F2E3E7] shadow-sm">
            <CardContent className="p-6 space-y-3">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                <p className="text-sm font-medium text-[#25171A]">
                  Tips Gambar
                </p>
              </div>
              <ul className="list-disc pl-5 text-sm text-[#4A3B3F]">
                <li>
                  Gunakan rasio 4:3 atau 16:9 agar tampil rapi di listing.
                </li>
                <li>
                  Ukuran disarankan &lt; 2MB per foto untuk unggah lebih cepat.
                </li>
                <li>Foto pertama akan dijadikan cover utama.</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border border-[#F2E3E7] shadow-sm">
            <CardContent className="p-6 space-y-2">
             
            </CardContent>
          </Card>
        </div>
      </form>
    </section>
  );
}
