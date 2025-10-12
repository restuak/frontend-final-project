import { FormEvent } from "react";

import { PasswordInput } from "@/lib/passvalidation";
import { UserRole } from "@/interface/auth.types";

export interface CompleteRegistrationForm extends PasswordInput {
  first_name: string;
  last_name: string;
  role: UserRole;
}

export type CompleteRegistrationErrors = Partial<
  Record<keyof CompleteRegistrationForm, string>
>;

export type CompleteRegistrationTextField = Exclude<
  keyof CompleteRegistrationForm,
  "role"
>;

export interface CompleteRegistrationFormProps {
  apiError: string | null;
  apiSuccess: string | null;
  bootError: string | null;
  errors: CompleteRegistrationErrors;
  form: CompleteRegistrationForm;
  loading: boolean;
  onRoleChange: (role: UserRole) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onTextFieldChange: (
    field: CompleteRegistrationTextField,
    value: string
  ) => void;
}
