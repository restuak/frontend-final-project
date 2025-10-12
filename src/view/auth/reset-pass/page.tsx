"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Lock, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { BE_URL } from "@/configs/config";
import Link from "next/link";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = useMemo(() => searchParams.get("token") ?? "", [searchParams]);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) return setMessage("Invalid or missing token.");
    if (!newPassword || !confirmPassword)
      return setMessage("Please fill all fields.");
    if (newPassword !== confirmPassword)
      return setMessage("Passwords do not match.");

    setLoading(true);
    setMessage("");
    setStatus("idle");

    try {
      const res = await fetch(`${BE_URL}api/auth/confirm-reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, new_password: newPassword }),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus("success");
        setMessage("Your password has been updated successfully!");
      } else {
        setStatus("error");
        setMessage(data.message || "Failed to reset password.");
      }
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="min-h-[90vh] flex items-center justify-center px-4"
      style={{ backgroundColor: "#FFFAFA", color: "#25171A" }}
    >
      <Card className="w-full max-w-md border-0 rounded-2xl shadow-xl bg-white">
        <CardContent className="p-8">
          <div className="flex items-center gap-3 mb-6 justify-center">
            <Lock className="h-6 w-6" style={{ color: "#FF5841" }} />
            <h1 className="text-xl font-semibold">Reset Your Password</h1>
          </div>

          {status === "success" ? (
            <div className="flex flex-col items-center text-center">
              <CheckCircle2
                className="h-10 w-10 mb-2"
                style={{ color: "#FF5841" }}
              />
              <p className="mb-4 text-sm">{message}</p>
              <Button
                asChild
                className="px-6 text-white"
                style={{ background: "#C53678" }}
              >
                <Link href="/login">Back to Login</Link>
              </Button>
            </div>
          ) : status === "error" ? (
            <div className="flex flex-col items-center text-center">
              <XCircle
                className="h-10 w-10 mb-2 text-red-500"
                style={{ color: "#C53678" }}
              />
              <p className="text-sm text-red-500 mb-4">{message}</p>
              <Button
                asChild
                variant="outline"
                style={{ borderColor: "#FF5841", color: "#FF5841" }}
              >
                <Link href="/auth/forgot-pass">Try Again</Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-sm font-medium">New Password</label>
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Confirm Password</label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your new password"
                  className="mt-1"
                />
              </div>

              {message && (
                <p className="text-sm text-center text-red-500 -mt-1">
                  {message}
                </p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="mt-3 text-white font-semibold"
                style={{ background: "#C53678" }}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />{" "}
                    Updating...
                  </>
                ) : (
                  "Update Password"
                )}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

export default function ResetPasswordView() {
  return (
    <Suspense
      fallback={
        <main
          className="min-h-[90vh] flex items-center justify-center px-4"
          style={{ backgroundColor: "#FFFAFA", color: "#25171A" }}
        >
          <Card className="w-full max-w-md border-0 rounded-2xl shadow-xl bg-white">
            <CardContent className="flex flex-col items-center gap-3 p-8 text-sm text-gray-600">
              <Loader2 className="h-5 w-5 animate-spin" style={{ color: "#FF5841" }} />
              Loading reset form...
            </CardContent>
          </Card>
        </main>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
