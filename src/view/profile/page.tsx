"use client";

import { useState, useEffect } from "react";
import useAuthStore from "@/store/authstore";
import { BE_URL } from "@/configs/config";
import { Loader2 } from "lucide-react";

import { UserProfile } from "@/interface/user.types";
import ProfileSummary from "@/components/profile/profileSummary";
import ProfileTabs from "@/components/profile/profileTabs";
import PersonalForm from "@/components/profile/personalForm";
import SecuritySection from "@/components/profile/securitySection";
import EmailSection from "@/components/profile/emailSection";

export default function ProfilePage() {
  const { token } = useAuthStore();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"personal" | "security" | "email">("personal");

  useEffect(() => {
    const loadProfile = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${BE_URL}api/user/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch profile");
        const json = await res.json();
        setProfile(json.data as UserProfile);
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#C53678]" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-[100vh] flex items-center justify-center text-sm text-gray-600">
        Gagal memuat profil.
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
