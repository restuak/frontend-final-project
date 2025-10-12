import { IJwtPayload, ILoginParam, IRegisterParam } from "@/interface/auth.types";

export interface AuthStoreState {
  user: IJwtPayload | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  signIn: (payload: ILoginParam) => Promise<void>;
  signUp: (payload: IRegisterParam) => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  restoreSession: () => Promise<void>;
  signOut: () => void;
}
