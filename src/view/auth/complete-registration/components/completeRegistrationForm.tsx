import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Building2, CheckCircle, Loader2, Lock, UserRound } from "lucide-react";
import { UserRole } from "@/interface/auth.types";
import type {
  CompleteRegistrationForm as CompleteRegistrationFormState,
  CompleteRegistrationErrors,
  CompleteRegistrationFormProps,
  CompleteRegistrationTextField,
} from "@/interface/view/auth.types";

function AlertMessage({
  message,
  tone,
  icon,
}: {
  message: string;
  tone: "error" | "success";
  icon?: React.ReactNode;
}) {
  const styles =
    tone === "success"
      ? "border-emerald-100 bg-emerald-50 text-emerald-700"
      : "border-rose-100 bg-rose-50 text-rose-700";

  return (
    <div
      className={`mb-4 flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${styles}`}
    >
      {icon}
      {message}
    </div>
  );
}

function RoleButton({
  isActive,
  label,
  icon,
  onClick,
}: {
  isActive: boolean;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm transition ${
        isActive
          ? "bg-[#C53678] text-white border-[#C53678]"
          : "bg-white text-[#25171A] border-[#F2E3E7] hover:border-[#C53678]"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function TextInputField({
  field,
  form,
  errors,
  onChange,
  placeholder,
  icon,
}: {
  field: CompleteRegistrationTextField;
  form: CompleteRegistrationFormState;
  errors: CompleteRegistrationErrors;
  onChange: (field: CompleteRegistrationTextField, value: string) => void;
  placeholder: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="relative">
      {icon}
      <Input
        type={field.includes("password") ? "password" : "text"}
        autoComplete={field.includes("password") ? "new-password" : "off"}
        placeholder={placeholder}
        value={form[field]}
        onChange={(event) => onChange(field, event.target.value)}
        className="h-11 rounded-xl border-[#F2E3E7] pl-10 focus:border-[#C53678] focus:ring-[#C53678]/30"
      />
      {errors[field] && (
        <p className="mt-1 text-xs text-rose-600">{errors[field]}</p>
      )}
    </div>
  );
}

export default function CompleteRegistrationForm({
  apiError,
  apiSuccess,
  bootError,
  errors,
  form,
  loading,
  onRoleChange,
  onSubmit,
  onTextFieldChange,
}: CompleteRegistrationFormProps) {
  const hasPasswordError = Boolean(errors.password || errors.confirmPassword);

  return (
    <form className="space-y-5" onSubmit={onSubmit}>
      {bootError && <AlertMessage message={bootError} tone="error" />}
      {apiError && <AlertMessage message={apiError} tone="error" />}
      {apiSuccess && (
        <AlertMessage
          message={apiSuccess}
          tone="success"
          icon={<CheckCircle className="h-4 w-4" />}
        />
      )}

      <div>
        <label className="mb-1 block text-center text-sm font-medium text-[#25171A]">
          Choose account type
        </label>
        <div className="flex gap-3">
          <RoleButton
            icon={<UserRound className="h-4 w-4" />}
            isActive={form.role === UserRole.USER}
            label="User"
            onClick={() => onRoleChange(UserRole.USER)}
          />
          <RoleButton
            icon={<Building2 className="h-4 w-4" />}
            isActive={form.role === UserRole.TENANT}
            label="Owner Property"
            onClick={() => onRoleChange(UserRole.TENANT)}
          />
        </div>
        {errors.role && <p className="mt-1 text-xs text-rose-600">{errors.role}</p>}
      </div>

      {(["first_name", "last_name"] as CompleteRegistrationTextField[]).map(
        (field) => (
        <TextInputField
          key={field}
          field={field}
          form={form}
          errors={errors}
          onChange={onTextFieldChange}
          placeholder={field === "first_name" ? "First name" : "Last name"}
          icon={
            <UserRound className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
          }
        />
        )
      )}

      {(["password", "confirmPassword"] as CompleteRegistrationTextField[]).map(
        (field) => (
        <TextInputField
          key={field}
          field={field}
          form={form}
          errors={errors}
          onChange={onTextFieldChange}
          placeholder={
            field === "password" ? "Password" : "Confirm password"
          }
          icon={<Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />}
        />
        )
      )}

      <p className="-mt-2 text-xs text-gray-500">
        Password must be 6–12 characters, no spaces, must include uppercase,
        lowercase, numbers, and symbols.
      </p>

      <Button
        type="submit"
        disabled={loading || !!bootError || hasPasswordError}
        className="h-11 w-full rounded-xl bg-[#C53678] text-white hover:bg-[#a72d65]"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" /> Completing...
          </span>
        ) : (
          "Complete Registration"
        )}
      </Button>
    </form>
  );
}
