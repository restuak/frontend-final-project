import { Suspense } from "react";
import PropertiesView from "@/view/properties/page";

export default function PropertiesPage() {
  return (
    <Suspense fallback={<div>Loading filters...</div>}>
      <PropertiesView />
    </Suspense>
  );
}
