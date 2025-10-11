"use client";

import { useState } from "react";
import { BE_URL } from "@/configs/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import useAuthStore from "@/store/authstore";
import { UserProfile } from "@/interface/user.types";

interface PersonalFormProps {
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile | null>>;
}

export default function PersonalForm({
  profile,
  setProfile,
}: PersonalFormProps) {
  const { token } = useAuthStore();
  const [firstName, setFirstName] = useState(profile.first_name || "");
  const [lastName, setLastName] = useState(profile.last_name || "");
  const [phone, setPhone] = useState(profile.phone_number?.toString() || "");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!token) return;

    setMsg("");
    setBusy(true);

    try {
      const parsedPhone =
        phone.trim() === "" ? null : Number(phone.trim().replace(/\D/g, ""));
      if (parsedPhone !== null && isNaN(parsedPhone)) {
        throw new Error("Phone number must be numeric.");
      }

      const body = {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone_number: parsedPhone,
      };

      const res = await fetch(`${BE_URL}api/user/profile`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data?.message || "Failed to update profile.");
      }

      setProfile((prev) =>
        prev
          ? {
              ...prev,
              first_name: body.first_name,
              last_name: body.last_name,
              phone_number:
                body.phone_number === null ? null : String(body.phone_number),
              updated_at: new Date().toISOString(),
            }
          : prev
      );
      setMsg("Your personal data has been updated successfully.");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to save data.";
      setMsg(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-3xl border border-[#F2E3E7] bg-white p-6 shadow-sm md:p-8">
      <form onSubmit={handleSubmit} className="grid gap-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-[#25171A]">
              First Name
            </label>
            <Input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Enter your first name"
              className="mt-2 h-11 rounded-xl border-[#F2E3E7] bg-[#FFFAFA]"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-[#25171A]">
              Last Name
            </label>
            <Input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Enter your last name"
              className="mt-2 h-11 rounded-xl border-[#F2E3E7] bg-[#FFFAFA]"
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-[#25171A]">
            Phone Number
          </label>
          <Input
            inputMode="numeric"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 628123456789"
            className="mt-2 h-11 rounded-xl border-[#F2E3E7] bg-[#FFFAFA]"
          />
        </div>

        <div className="flex justify-end">
          <Button
            disabled={busy}
            type="submit"
            className="rounded-xl bg-[#C53678] px-6 text-white hover:bg-[#a72d65]"
          >
            {busy ? "Saving..." : "Save Changes"}
          </Button>
        </div>

        {msg && (
          <p
            className={`text-sm ${
              msg.includes("successfully")
                ? "text-emerald-600"
                : "text-[#C53678]"
            }`}
          >
            {msg}
          </p>
        )}
      </form>
    </section>
  );
}
