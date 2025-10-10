"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { BE_URL } from "@/configs/config";
import Pagination from "@/components/dashboard/Pagination";

interface Property {
  id: string;
  slug: string;
  name: string;
  description: string;
  header_photo: string | null;
  city: { name: string };
  category: { name: string };
}

export default function MyPropertiesView() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const fetchProperties = async () => {
    try {
      const res = await fetch(
        `${BE_URL}api/properties?tenant=true&page=${page}`
      );
      const data = await res.json();
      setProperties(data.items || []);
    } catch (err) {
      console.error("Failed to load properties", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [page]);

  if (loading) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div className="max-w-7xl mx-auto px-4 pt-24 pb-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#25171A]">My Properties</h1>
        <Link
          href="/properties/create"
          className="bg-[#FF5841] text-white px-4 py-2 rounded-md hover:bg-[#C53678]"
        >
          + Add Property
        </Link>
      </div>

      {properties.length === 0 ? (
        <div className="text-center mt-10">
          <p className="text-gray-600 mb-4">You don’t have any property yet.</p>
          <Link
            href="/properties/create"
            className="bg-[#FF5841] text-white px-5 py-2 rounded-md hover:bg-[#C53678]"
          >
            Create Your First Property
          </Link>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-3 gap-6">
            {properties.map((p) => (
              <div
                key={p.id}
                className="border rounded-xl shadow-sm hover:shadow-md transition bg-white overflow-hidden"
              >
                <Image
                  src={p.header_photo || "/img/default-property.jpg"}
                  alt={p.name}
                  width={400}
                  height={250}
                  className="object-cover w-full h-52"
                />
                <div className="p-4">
                  <h3 className="text-lg font-semibold mb-1">{p.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">
                    {p.city?.name} · {p.category?.name}
                  </p>
                  <p className="text-sm text-gray-500 line-clamp-2">
                    {p.description}
                  </p>
                  <Link
                    href={`/dashboard/myproperties/${p.slug}/edit`}
                    className="mt-3 inline-block text-[#FF5841] font-medium hover:underline"
                  >
                    Manage →
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            currentPage={page}
            totalPages={Math.ceil(properties.length / 7) || 1}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
