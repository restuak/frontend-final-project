"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { BE_URL, CLOUDINARY_CLOUD_NAME } from "@/configs/config";
import {
  Camera,
  CheckCircle2,
  Mail,
  CalendarDays,
  ShieldAlert,
  Loader2,
} from "lucide-react";
import useAuthStore from "@/store/authstore";
import type { UserProfile } from "@/interface/user.types";

interface ProfileSummaryProps {
  profile: UserProfile & { isVerified?: boolean };
  setProfile: React.Dispatch<
    React.SetStateAction<(UserProfile & { isVerified?: boolean }) | null>
  >;
}

const allowedImageExtensions = ["jpg", "jpeg", "png", "gif"];
const MAX_IMAGE_SIZE = 1_000_000;

const formatDate = (date?: string) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function ProfileSummary({
  profile,
  setProfile,
}: ProfileSummaryProps) {
  const { token } = useAuthStore();
  const [photoPreview, setPhotoPreview] = useState(
    profile.avatar || "/img/profile-placeholder.svg"
  );
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoMsg, setPhotoMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const CLOUD_NAME = CLOUDINARY_CLOUD_NAME || "dhunj7sj0";

  const onPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoMsg("");
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !allowedImageExtensions.includes(ext)) {
      setPhotoMsg("Unsupported format (JPG, JPEG, PNG, GIF).");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setPhotoMsg("Maximum file size is 1MB.");
      return;
    }

    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const onPhotoSubmit = async () => {
    if (!photoFile || !token) return;
    setPhotoBusy(true);
    setPhotoMsg("");

    try {
      const form = new FormData();
      form.append("file", photoFile);
      form.append("upload_preset", "unsigned_default");

      const cloudRes = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: "POST", body: form }
      );
      const cloudData = await cloudRes.json();
      if (!cloudRes.ok || !cloudData.secure_url)
        throw new Error("Failed to upload to Cloudinary");

      const newUrl = cloudData.secure_url;

      const res = await fetch(`${BE_URL}api/user/profile`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ avatar: newUrl }),
      });

      const data = await res.json();
      if (!res.ok || !data.success)
        throw new Error(data?.message || "Failed to update avatar");

      setProfile((prev) =>
        prev
          ? { ...prev, avatar: newUrl, updated_at: new Date().toISOString() }
          : prev
      );

      setPhotoMsg("Profile photo updated successfully!");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setPhotoFile(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update photo";
      setPhotoMsg(message);
    } finally {
      setPhotoBusy(false);
    }
  };

  return (
    <section className="rounded-3xl border border-[#F2E3E7] bg-white p-6 shadow-sm md:p-8">
      <div className="flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="h-28 w-28 overflow-hidden rounded-3xl border border-[#F2E3E7] bg-[#FCE9F2] shadow-inner">
              <Image
                src={photoPreview}
                alt="Profile photo"
                width={112}
                height={112}
                className="object-cover w-full h-full"
              />
            </div>

            <label
              htmlFor="profilePhoto"
              className="absolute -bottom-3 -right-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#C53678] text-white shadow-lg transition hover:bg-[#a72d65]"
            >
              <Camera className="h-4 w-4" />
            </label>

            <input
              ref={fileInputRef}
              id="profilePhoto"
              type="file"
              accept=".jpg,.jpeg,.png,.gif"
              className="hidden"
              onChange={onPhotoChange}
            />
          </div>

          <div>
            <h1 className="text-2xl font-semibold text-[#25171A] mb-1">
              {profile.first_name} {profile.last_name}
            </h1>
            <span className="inline-block mb-3 rounded-full bg-[#FCE9F2] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#C53678]">
              {profile.role}
            </span>
            <p className="flex items-center gap-2 text-sm text-[#4A3B3F]">
              <Mail className="h-4 w-4 text-[#C53678]" /> {profile.email}
            </p>

            {profile.isVerified ? (
              <span className="inline-flex mt-3 items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Email verified
              </span>
            ) : (
              <span className="inline-flex mt-3 items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                <ShieldAlert className="h-4 w-4" /> Email not verified
              </span>
            )}
          </div>
        </div>

        <div className="w-full md:w-auto flex flex-col items-center md:items-end gap-2">
          {photoFile ? (
            <Button
              onClick={onPhotoSubmit}
              disabled={photoBusy}
              className="rounded-xl bg-[#C53678] text-white hover:bg-[#a72d65] w-full md:w-auto"
            >
              {photoBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Save Photo"
              )}
            </Button>
          ) : (
            <p className="text-sm text-[#4A3B3F]">
              Upload a new photo to update your avatar.
            </p>
          )}
          {photoMsg && (
            <p
              className={`text-xs ${
                photoMsg.includes("successfully")
                  ? "text-emerald-600"
                  : "text-[#C53678]"
              }`}
            >
              {photoMsg}
            </p>
          )}
        </div>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        <div className="rounded-2xl border border-[#F2E3E7] bg-[#FFFAFA] p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <CalendarDays className="h-5 w-5 text-[#C53678]" />
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500">
                Member Since
              </p>
              <p className="text-sm font-semibold text-[#25171A]">
                {formatDate(profile.created_at)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
