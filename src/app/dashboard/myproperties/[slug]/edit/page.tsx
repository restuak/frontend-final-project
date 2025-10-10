"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BE_URL } from "@/configs/config";
import PropertyTabs, {
  type PropertyData,
} from "@/components/dashboard/propertyTabs"; // ✅ Import tipe dari sumber aslinya

export default function EditPropertyPage() {
  const params = useParams();
  const slug = params?.slug as string | undefined;

  const [property, setProperty] = useState<PropertyData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!slug) return;

    const fetchDetail = async () => {
      try {
        const res = await fetch(`${BE_URL}api/properties/${slug}`, {
          cache: "no-store",
        });
        const data = (await res.json()) as {
          success: boolean;
          data?: PropertyData;
        };

        if (data.success && data.data) {
          // Pastikan semua field ada nilai default, supaya tidak undefined
          const normalized: PropertyData = {
            ...data.data,
            description: data.data.description ?? "",
            images: data.data.images ?? [],
            city_id: data.data.city_id ?? "",
            category_id: data.data.category_id ?? "",
          };
          setProperty(normalized);
        } else {
          setProperty(null);
        }
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Unknown fetch error";
        console.error("Failed to fetch property:", message);
        setProperty(null);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [slug]);

  if (loading)
    return <p className="text-center mt-10 text-gray-600">Loading...</p>;

  if (!property)
    return (
      <p className="text-center mt-10 text-gray-600">Property not found.</p>
    );

  return (
    <div className="max-w-7xl mx-auto px-4 pt-24 pb-10">
      <h1 className="text-2xl font-bold text-[#25171A] mb-6">
        Edit Property — {property.name}
      </h1>
      <PropertyTabs property={property} />
    </div>
  );
}
