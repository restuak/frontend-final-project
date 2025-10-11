"use client";

import { useState, useEffect } from "react";
import useAuthStore from "@/store/authstore";
import useLoadingStore from "@/store/loadingstore";
import { BE_URL } from "@/configs/config";

import { UserProfile } from "@/interface/user.types";
import ProfileSummary from "@/components/profile/profileSummary";
import ProfileTabs from "@/components/profile/profileTabs";
import PersonalForm from "@/components/profile/personalForm";
import SecuritySection from "@/components/profile/securitySection";
import EmailSection from "@/components/profile/emailSection";

export default function ProfilePage() {
  const { token } = useAuthStore();
  const { showLoading, hideLoading } = useLoadingStore();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [tab, setTab] = useState<"personal" | "security" | "email">("personal");

  useEffect(() => {
    const loadProfile = async () => {
      if (!token) return;
      showLoading("Loading your profile...");

      try {
        const res = await fetch(`${BE_URL}api/user/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error("Failed to fetch profile");

        const data = await res.json();
        setProfile(data.data as UserProfile);
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        hideLoading();
      }
    };

    loadProfile();
  }, [token, showLoading, hideLoading]);

  if (!profile) {
    return (
      <div className="min-h-[100vh] flex items-center justify-center text-sm text-gray-600">
        Failed to load profile.
      </div>
    );
  }

  return (
    <div className="bg-[#FFFAFA] pb-16 pt-24">
      <div className="mx-auto w-full max-w-6xl px-4 space-y-8">
        <ProfileSummary profile={profile} setProfile={setProfile} />
        <ProfileTabs tab={tab} setTab={setTab} />

        {tab === "personal" && (
          <PersonalForm profile={profile} setProfile={setProfile} />
        )}
        {tab === "security" && <SecuritySection profile={profile} />}
        {tab === "email" && (
          <EmailSection profile={profile} setProfile={setProfile} />
        )}
      </div>
    </div>
  );
}
