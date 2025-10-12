"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { BE_URL } from "@/configs/config";
import Link from "next/link";

export default function ForgotPasswordView() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return setMessage("Please enter your email address");

    setLoading(true);
    setMessage("");
    setStatus("idle");

    try {
      const res = await fetch(`${BE_URL}api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus("success");
        setMessage("Password reset link has been sent to your email.");
      } else {
        setStatus("error");
        setMessage(data.message || "Failed to send reset link.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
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
          <div className="flex items-center justify-center gap-2 mb-6">
            <Mail className="h-6 w-6" style={{ color: "#FF5841" }} />
            <h1 className="text-xl font-semibold">Forgot Password</h1>
          </div>

          {status === "success" ? (
            <div className="text-center flex flex-col items-center">
              <CheckCircle2
                className="h-10 w-10 mb-3"
                style={{ color: "#C53678" }}
              />
              <p className="mb-4">{message}</p>
              <Button
                asChild
                className="px-6 text-white"
                style={{ background: "#C53678" }}
              >
                <Link href="/login">Back to Login</Link>
              </Button>
            </div>
          ) : status === "error" ? (
            <div className="text-center flex flex-col items-center">
              <XCircle className="h-10 w-10 mb-3 text-red-500" />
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
                <label className="text-sm font-medium">Email Address</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="mt-1"
                />
              </div>

              {message && (
                <p className="text-sm text-center text-red-500 -mt-2">
                  {message}
                </p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="mt-2 text-white font-semibold"
                style={{ background: "#C53678" }}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Sending...
                  </>
                ) : (
                  "Send Reset Link"
                )}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
