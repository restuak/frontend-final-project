"use client";

import { useCallback, useRef, useState } from "react";

import { BE_URL, CLOUDINARY_CLOUD_NAME } from "@/configs/config";
import {
  ProfilePhotoUploadParams,
  ProfilePhotoUploadResult,
} from "@/interface/components/profile/profileSummary.types";

const ALLOWED_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "gif"];
const MAX_IMAGE_SIZE = 1_000_000;
const DEFAULT_PLACEHOLDER = "/img/profile-placeholder.svg";

const resolveCloudName = () => CLOUDINARY_CLOUD_NAME || "dhunj7sj0";

const validateFile = (file: File): string | null => {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (!extension || !ALLOWED_IMAGE_EXTENSIONS.includes(extension)) {
    return "Unsupported format (JPG, JPEG, PNG, GIF).";
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return "Maximum file size is 1MB.";
  }

  return null;
};

const uploadToCloudinary = async (file: File): Promise<string> => {
  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", "unsigned_default");

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${resolveCloudName()}/image/upload`,
    {
      method: "POST",
      body: form,
    }
  );

  const data = await response.json();
  if (!response.ok || !data.secure_url) {
    throw new Error(data?.message || "Failed to upload to Cloudinary");
  }

  return data.secure_url as string;
};

const updateProfileAvatar = async (token: string, avatarUrl: string) => {
  const response = await fetch(`${BE_URL}api/user/profile`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ avatar: avatarUrl }),
  });

  const payload = await response.json();
  if (!response.ok || !payload.success) {
    throw new Error(payload?.message || "Failed to update avatar");
  }

  return avatarUrl;
};

export const useProfilePhotoUpload = ({
  initialPreview,
  token,
  setProfile,
}: ProfilePhotoUploadParams): ProfilePhotoUploadResult => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState(initialPreview || DEFAULT_PLACEHOLDER);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setMessage("");
      const nextFile = event.target.files?.[0];
      if (!nextFile) return;

      const validationError = validateFile(nextFile);
      if (validationError) {
        setMessage(validationError);
        return;
      }

      setFile(nextFile);
      setPreview(URL.createObjectURL(nextFile));
    },
    []
  );

  const handleSubmit = useCallback(async () => {
    if (!file || !token) return;
    setBusy(true);
    setMessage("");

    try {
      const newAvatarUrl = await uploadToCloudinary(file);
      await updateProfileAvatar(token, newAvatarUrl);

      setProfile((prev) =>
        prev
          ? {
              ...prev,
              avatar: newAvatarUrl,
              updated_at: new Date().toISOString(),
            }
          : prev
      );

      setMessage("Profile photo updated successfully!");
      setFile(null);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } catch (error) {
      const description =
        error instanceof Error ? error.message : "Failed to update photo";
      setMessage(description);
    } finally {
      setBusy(false);
    }
  }, [file, setProfile, token]);

  return {
    preview,
    hasPendingFile: Boolean(file),
    busy,
    message,
    inputRef,
    handleFileChange,
    handleSubmit,
  };
};
