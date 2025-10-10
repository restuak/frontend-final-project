"use client";

import dynamic from "next/dynamic";


const CreatePropertyView = dynamic(
  () => import("@/view/properties/create/page"),
  {
    ssr: false, 
    loading: () => (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFAFA]">
        <p className="text-[#25171A] font-medium">Loading form property...</p>
      </div>
    ),
  }
);

export default function CreatePropertyPage() {
  return <CreatePropertyView />;
}
