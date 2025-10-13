import PeakSeasonManagementView from "@/view/myproperties/[slug]/peak-season/page";
import RoleGuard from "@/components/auth/roleGuard";
import { UserRole } from "@/interface/auth.types";

export default function PeakSeasonManagementPage() {
  return (
    <RoleGuard allowedRoles={[UserRole.TENANT]}>
      <PeakSeasonManagementView />
    </RoleGuard>
  );
}
