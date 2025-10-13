import ManageRoomsView from "@/view/myproperties/[slug]/rooms/page";
import RoleGuard from "@/components/auth/roleGuard";
import { UserRole } from "@/interface/auth.types";

export default function ManageRoomsPage() {
  return (
    <RoleGuard allowedRoles={[UserRole.TENANT]}>
      <ManageRoomsView />
    </RoleGuard>
  );
}
