"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { BE_URL } from "@/configs/config";
import Pagination from "@/components/dashboard/pagination";

interface Property {
  id: string;
  slug: string;
  name: string;
  description: string;
  header_photo: string | null;
  city?: { name: string };
  category?: { name: string };
}

interface PropertyResponse {
  success?: boolean;
  message?: string;
  items?: Property[];
  totalPages?: number;
}

export default function MyPropertiesView() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // ✅ gunakan useCallback supaya tidak warning missing deps
  const fetchProperties = useCallback(async () => {
    try {
      const res = await fetch(
        `${BE_URL}api/properties?tenant=true&page=${page}`
      );
      const data: PropertyResponse = await res.json();

      if (res.ok && data.items) {
        setProperties(data.items);
        setTotalPages(data.totalPages ?? 1);
      } else {
        console.warn("Failed to load properties:", data.message);
        setProperties([]);
      }
    } catch (err) {
      console.error("Failed to load properties:", err);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void fetchProperties();
  }, [fetchProperties]);

  if (loading) {
    return (
      <p className="text-center mt-10 text-gray-500">Loading properties...</p>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 pt-24 pb-10">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#25171A]">My Properties</h1>
        <Link
          href="/properties/create"
          className="bg-[#FF5841] text-white px-4 py-2 rounded-md hover:bg-[#C53678] transition"
        >
          + Add Property
        </Link>
      </div>

      {/* Empty state */}
      {properties.length === 0 ? (
        <div className="text-center mt-10">
          <p className="text-gray-600 mb-4">You don’t have any property yet.</p>
          <Link
            href="/properties/create"
            className="bg-[#FF5841] text-white px-5 py-2 rounded-md hover:bg-[#C53678] transition"
          >
            Create Your First Property
          </Link>
        </div>
      ) : (
        <>
          {/* Property list */}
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
                    {p.city?.name ?? "Unknown City"} ·{" "}
                    {p.category?.name ?? "No Category"}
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

          {/* Pagination */}
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
