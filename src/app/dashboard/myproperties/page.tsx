import MyPropertiesView from "@/view/myproperties/page";
import RoleGuard from "@/components/auth/roleGuard";
import { UserRole } from "@/interface/auth.types";

export default function MyPropertiesPage() {
  return (
    <RoleGuard allowedRoles={[UserRole.TENANT]}>
      <MyPropertiesView />
    </RoleGuard>
  );
}
