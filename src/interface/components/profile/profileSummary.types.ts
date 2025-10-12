import type { Dispatch, SetStateAction, RefObject } from "react";

import type { UserProfile } from "@/interface/user.types";

export interface ExtendedUserProfile extends UserProfile {
  isVerified?: boolean;
}

export interface ProfileSummaryProps {
  profile: ExtendedUserProfile;
  setProfile: Dispatch<SetStateAction<ExtendedUserProfile | null>>;
}

export interface ProfilePhotoUploadParams {
  initialPreview: string;
  token: string | null;
  setProfile: Dispatch<SetStateAction<ExtendedUserProfile | null>>;
}

export interface ProfilePhotoUploadResult {
  preview: string;
  hasPendingFile: boolean;
  busy: boolean;
  message: string;
  inputRef: RefObject<HTMLInputElement | null>;
  handleFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleSubmit: () => Promise<void>;
}
