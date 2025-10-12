"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Camera, CheckCircle2, Mail, CalendarDays, ShieldAlert, Loader2 } from "lucide-react";
import useAuthStore from "@/store/authstore";

import { useProfilePhotoUpload } from "./hooks/useProfilePhotoUpload";
import { formatProfileDate } from "./utils/profileDate";
import { ProfileSummaryProps } from "@/interface/components/profile/profileSummary.types";

const PhotoActions = ({
  hasPendingFile,
  busy,
  message,
  onSubmit,
}: {
  hasPendingFile: boolean;
  busy: boolean;
  message: string;
  onSubmit: () => Promise<void>;
}) => (
  <div className="w-full md:w-auto flex flex-col items-center md:items-end gap-2">
    {hasPendingFile ? (
      <Button
        onClick={onSubmit}
        disabled={busy}
        className="rounded-xl bg-[#C53678] text-white hover:bg-[#a72d65] w-full md:w-auto"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Photo"}
      </Button>
    ) : (
      <p className="text-sm text-[#4A3B3F]">Upload a new photo to update your avatar.</p>
    )}
    {message && (
      <p
        className={`text-xs ${
          message.includes("successfully") ? "text-emerald-600" : "text-[#C53678]"
        }`}
      >
        {message}
      </p>
    )}
  </div>
);

const VerificationBadge = ({ isVerified }: { isVerified?: boolean }) =>
  isVerified ? (
    <span className="inline-flex mt-3 items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
      <CheckCircle2 className="h-4 w-4" /> Email verified
    </span>
  ) : (
    <span className="inline-flex mt-3 items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
      <ShieldAlert className="h-4 w-4" /> Email not verified
    </span>
  );

export default function ProfileSummary({ profile, setProfile }: ProfileSummaryProps) {
  const { token } = useAuthStore();
  const photoUpload = useProfilePhotoUpload({
    initialPreview: profile.avatar || "",
    token,
    setProfile,
  });

  return (
    <section className="rounded-3xl border border-[#F2E3E7] bg-white p-6 shadow-sm md:p-8">
      <div className="flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="h-28 w-28 overflow-hidden rounded-3xl border border-[#F2E3E7] bg-[#FCE9F2] shadow-inner">
              <Image
                src={photoUpload.preview}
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
              ref={photoUpload.inputRef}
              id="profilePhoto"
              type="file"
              accept=".jpg,.jpeg,.png,.gif"
              className="hidden"
              onChange={photoUpload.handleFileChange}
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
            <VerificationBadge isVerified={profile.isVerified} />
          </div>
        </div>

        <PhotoActions
          hasPendingFile={photoUpload.hasPendingFile}
          busy={photoUpload.busy}
          message={photoUpload.message}
          onSubmit={photoUpload.handleSubmit}
        />
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        <div className="rounded-2xl border border-[#F2E3E7] bg-[#FFFAFA] p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <CalendarDays className="h-5 w-5 text-[#C53678]" />
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500">Member Since</p>
              <p className="text-sm font-semibold text-[#25171A]">
                {formatProfileDate(profile.created_at)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
