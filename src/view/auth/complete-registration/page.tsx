"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios, { AxiosError } from "axios";

import CompleteRegistrationForm from "./components/completeRegistrationForm";
import { BE_URL } from "@/configs/config";
import { passwordSchema } from "@/lib/passvalidation";
import { UserRole } from "@/interface/auth.types";
import {
  CompleteRegistrationErrors,
  CompleteRegistrationForm as CompleteRegistrationFormState,
  CompleteRegistrationTextField,
} from "@/interface/view/auth.types";

export default function CompleteRegistrationView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = useMemo(() => searchParams.get("token"), [searchParams]);

  const [form, setForm] = useState<CompleteRegistrationFormState>({
    first_name: "",
    last_name: "",
    password: "",
    confirmPassword: "",
    role: UserRole.USER,
  });
  const [errors, setErrors] = useState<CompleteRegistrationErrors>({});
  const [loading, setLoading] = useState(false);
  const [bootError, setBootError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [apiSuccess, setApiSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setBootError("Token not found. Please open the link from your email.");
    }
  }, [token]);

  const setTextField = useCallback(
    (field: CompleteRegistrationTextField, value: string) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const setRole = useCallback((role: UserRole) => {
    setForm((prev) => ({ ...prev, role }));
  }, []);

  const validate = useCallback(() => {
    const fieldErrors: CompleteRegistrationErrors = {};

    if (!form.first_name.trim()) {
      fieldErrors.first_name = "First name is required.";
    }
    if (!form.last_name.trim()) {
      fieldErrors.last_name = "Last name is required.";
    }
    if (!form.role) {
      fieldErrors.role = "Please select account type.";
    }

    const pass = passwordSchema.safeParse({
      password: form.password,
      confirmPassword: form.confirmPassword,
    });

    if (!pass.success) {
      pass.error.issues.forEach((issue) => {
        const key = issue.path[0] as CompleteRegistrationTextField;
        fieldErrors[key] = issue.message;
      });
    }

    setErrors(fieldErrors);
    return Object.keys(fieldErrors).length === 0;
  }, [form]);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setApiError(null);
      setApiSuccess(null);

      if (!validate()) return;
      if (!token) {
        setBootError("Token not found.");
        return;
      }

      setLoading(true);

      try {
        await axios.post(`${BE_URL}api/auth/complete-registration`, {
          token,
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          password: form.password,
          role: form.role,
        });

        setApiSuccess("Registration completed successfully.");

        setTimeout(() => {
          router.push("/auth/signin");
        }, 1000);
      } catch (err) {
        const error = err as AxiosError<{ message?: string }>;
        setApiError(
          error.response?.data?.message ||
            error.message ||
            "Failed to complete registration."
        );
      } finally {
        setLoading(false);
      }
    },
    [form, router, token, validate]
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFFAFA] px-4 mt-24">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl">
        <h1 className="text-2xl font-bold text-[#25171A] mb-2 text-center">
          Complete Registration
        </h1>
        <p className="text-sm text-[#4A3B3F] text-center mb-6">
          Fill in the details below to activate your account.
        </p>

        <CompleteRegistrationForm
          apiError={apiError}
          apiSuccess={apiSuccess}
          bootError={bootError}
          errors={errors}
          form={form}
          loading={loading}
          onRoleChange={setRole}
          onSubmit={handleSubmit}
          onTextFieldChange={setTextField}
        />
      </div>
    </div>
  );
}
