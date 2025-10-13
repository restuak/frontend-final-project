import EditPropertyView from "@/view/myproperties/[slug]/edit/page";
import RoleGuard from "@/components/auth/roleGuard";
import { UserRole } from "@/interface/auth.types";

export default function EditPropertyPage() {
  return (
    <RoleGuard allowedRoles={[UserRole.TENANT]}>
      <EditPropertyView />
    </RoleGuard>
  );
}
