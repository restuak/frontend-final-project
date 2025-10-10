import { Suspense } from "react";
import PropertiesDetailView from "@/view/properties/[slug]/page";

export default function PropertiesDetailPage() {
  return (
    <Suspense fallback={<div>Loading filters...</div>}>
      <PropertiesDetailView />
    </Suspense>
  );
}
