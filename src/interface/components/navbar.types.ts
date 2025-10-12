import { UserRole } from "@/interface/auth.types";

export interface NavbarUserInfo {
  displayName: string;
  role: UserRole | null;
}

export interface NavbarDesktopProps {
  isAuthenticated: boolean;
  userInfo: NavbarUserInfo;
  onSignOut: () => void;
}

export interface NavbarMobileProps extends NavbarDesktopProps {
  isOpen: boolean;
  onClose: () => void;
}

export interface NavbarBrandProps {
  scrolled: boolean;
}

export interface NavbarToggleProps {
  onOpen: () => void;
}
