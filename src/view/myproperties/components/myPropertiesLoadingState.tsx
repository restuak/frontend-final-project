"use client";

export default function MyPropertiesLoadingState() {
  return (
    <div className="max-w-7xl mx-auto px-4 pt-24 pb-16">
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-semibold text-[#25171A]">My Properties</h1>
        <div className="bg-[#FF5841] w-36 h-9 rounded-lg animate-pulse" />
      </div>
      <div className="grid md:grid-cols-3 gap-8">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={`property-skeleton-${index}`}
            className="border rounded-2xl shadow-sm animate-pulse bg-gray-100 h-[340px]"
          />
        ))}
      </div>
    </div>
  );
}
