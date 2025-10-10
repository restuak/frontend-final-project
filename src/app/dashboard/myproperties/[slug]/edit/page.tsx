"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BE_URL } from "@/configs/config";
import PropertyTabs from "@/components/dashboard/PropertyTabs";

export default function EditPropertyPage() {
  const { slug } = useParams();
  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await fetch(`${BE_URL}api/properties/${slug}`);
        const data = await res.json();
        if (data.success) setProperty(data.data);
      } catch (err) {
        console.error("Failed to fetch property", err);
      } finally {
        setLoading(false);
      }
    };
    if (slug) fetchDetail();
  }, [slug]);

  if (loading) return <p className="text-center mt-10">Loading...</p>;
  if (!property)
    return <p className="text-center mt-10">Property not found.</p>;

  return (
    <div className="max-w-7xl mx-auto px-4 pt-24 pb-10">
      <h1 className="text-2xl font-bold text-[#25171A] mb-6">
        Edit Property — {property.name}
      </h1>
      <PropertyTabs propertySlug={slug as string} />
    </div>
  );
}
