import DashboardView from "@/view/dashboard/page";
import RoleGuard from "@/components/auth/roleGuard";
import { UserRole } from "@/interface/auth.types";

export default function DashboardPage() {
  return (
    <RoleGuard allowedRoles={[UserRole.TENANT]}>
      <DashboardView />
    </RoleGuard>
  );
}
