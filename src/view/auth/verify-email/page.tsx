"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import useAuthStore from "@/store/authstore";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const { verifyEmail } = useAuthStore();

  const token = useMemo(() => searchParams.get("token") ?? "", [searchParams]);

  type Phase = "idle" | "verifying" | "success" | "error" | "missing";
  const [phase, setPhase] = useState<Phase>("idle");
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    const run = async () => {
      if (!token) {
        setPhase("missing");
        setMessage("Verification token not found in URL.");
        return;
      }
      setPhase("verifying");
      try {
        await verifyEmail(token);
        setPhase("success");
        setMessage("Your email has been successfully verified.");
      } catch {
        const fallback =
          "Verification token is invalid or has expired. Please request a new verification link.";
        setPhase("error");
        setMessage(fallback);
      }
    };
    void run();
  }, [token, verifyEmail]);

  const renderIcon = () => {
    const iconStyle = {
      color:
        phase === "success"
          ? "#FF5841"
          : phase === "error" || phase === "missing"
          ? "#C53678"
          : "#25171A",
    };

    if (phase === "verifying" || phase === "idle") {
      return <Loader2 className="h-10 w-10 animate-spin" style={iconStyle} />;
    }
    if (phase === "success") {
      return <CheckCircle2 className="h-10 w-10" style={iconStyle} />;
    }
    return <XCircle className="h-10 w-10" style={iconStyle} />;
  };

  const title =
    phase === "success"
      ? "Verification Successful"
      : phase === "verifying" || phase === "idle"
      ? "Verifying Email"
      : phase === "missing"
      ? "Token Not Found"
      : "Verification Failed";

  return (
    <main
      className="min-h-[90vh] flex items-center justify-center px-4 py-10"
      style={{ backgroundColor: "#FFFAFA", color: "#25171A" }}
    >
      <Card
        className="w-full max-w-lg rounded-2xl border-0 shadow-xl text-center"
        style={{ backgroundColor: "#FFFFFF" }}
      >
        <CardContent className="p-10 flex flex-col items-center">
          <div className="flex items-center gap-3 mb-6">
            <h1 className="text-2xl font-semibold" style={{ color: "#25171A" }}>
              Email Verification
            </h1>
          </div>

          {renderIcon()}

          <h2
            className="text-xl font-semibold mt-4"
            style={{ color: phase === "success" ? "#FF5841" : "#25171A" }}
          >
            {title}
          </h2>

          {message && (
            <p className="text-sm opacity-80 mt-2 max-w-sm leading-relaxed">
              {message}
            </p>
          )}

          {phase === "verifying" && (
            <p className="text-sm mt-2 opacity-70">Please wait a moment…</p>
          )}

          {phase === "success" && (
            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <Button
                asChild
                className="text-white px-6"
                style={{ backgroundColor: "#C53678" }}
              >
                <Link href="/login">Sign In</Link>
              </Button>
              <Button
                variant="outline"
                asChild
                style={{ borderColor: "#FF5841", color: "#FF5841" }}
              >
                <Link href="/">Back to Home</Link>
              </Button>
            </div>
          )}

          {(phase === "error" || phase === "missing") && (
            <div className="flex flex-col sm:flex-row gap-3 mt-6 justify-center">
              <Button
                variant="outline"
                asChild
                style={{ borderColor: "#FF5841", color: "#FF5841" }}
              >
                <Link href="/auth/resend-verification">Resend Link</Link>
              </Button>
              <Button
                asChild
                className="text-white px-6"
                style={{ backgroundColor: "#C53678" }}
              >
                <Link href="/login">Go to Login</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

export default function VerifyEmailConfirmView() {
  return (
    <Suspense
      fallback={
        <main
          className="min-h-[90vh] flex items-center justify-center px-4 py-10"
          style={{ backgroundColor: "#FFFAFA", color: "#25171A" }}
        >
          <Card
            className="w-full max-w-lg rounded-2xl border-0 shadow-xl text-center"
            style={{ backgroundColor: "#FFFFFF" }}
          >
            <CardContent className="flex flex-col items-center gap-3 p-10 text-sm text-gray-600">
              <Loader2 className="h-6 w-6 animate-spin" style={{ color: "#FF5841" }} />
              Verifying your email...
            </CardContent>
          </Card>
        </main>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
