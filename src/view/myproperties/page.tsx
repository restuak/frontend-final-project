"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { BE_URL } from "@/configs/config";
import {
  MapPin,
  Users,
  BedDouble,
  Trash2,
  Edit2,
  Eye,
  PlusCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import useAuthStore from "@/store/authstore";
import useLoadingStore from "@/store/loadingstore";

type Picture = { url: string };

interface Property {
  id: string;
  slug: string;
  name: string;
  description: string;
  header_photo: string | null;
  created_at?: string;
  city?: { name: string; province?: { name: string } };
  category?: { name: string };
  pictures?: Picture[];
}

interface PropertyResponse {
  success?: boolean;
  message?: string;
  items?: Property[];
  totalPages?: number;
}

export default function MyPropertiesView() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const { token } = useAuthStore();
  const { showLoading, hideLoading } = useLoadingStore();

  const imageUrl = (p: Property) =>
    p.pictures?.[0]?.url ||
    p.header_photo ||
    "https://res.cloudinary.com/dhunj7sj0/image/upload/v1699734380/noimage-restify.jpg";

  /* ===================================================
     Fetch Tenant Properties
  =================================================== */
  const fetchProperties = useCallback(async () => {
    showLoading();
    setLoading(true);
    try {
      const res = await fetch(
        `${BE_URL}api/properties?tenant=true&page=${page}`,
        {
          cache: "no-store",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      const data: PropertyResponse = await res.json();
      if (res.ok && data.items) {
        setProperties(data.items);
        setTotalPages(data.totalPages ?? 1);
      } else {
        setProperties([]);
      }
    } catch (err) {
      console.error("Failed to fetch properties:", err);
      setProperties([]);
    } finally {
      hideLoading();
      setLoading(false);
    }
  }, [page, token]);

  useEffect(() => {
    void fetchProperties();
  }, [fetchProperties]);

  /* ===================================================
     Delete Property
  =================================================== */
  const handleDelete = async (slug: string) => {
    if (!token) return alert("Please login again to delete this property.");
    if (!confirm("Are you sure you want to delete this property?")) return;

    try {
      showLoading();
      const res = await fetch(`${BE_URL}api/properties/${slug}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setProperties((prev) => prev.filter((p) => p.slug !== slug));
      } else {
        alert(data.message || "Failed to delete property.");
      }
    } catch {
      alert("An error occurred while deleting property.");
    } finally {
      hideLoading();
    }
  };

  /* ===================================================
     Loading State Skeleton
  =================================================== */
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-16">
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-3xl font-semibold text-[#25171A]">
            My Properties
          </h1>
          <div className="bg-[#FF5841] w-36 h-9 rounded-lg animate-pulse" />
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="border rounded-2xl shadow-sm animate-pulse bg-gray-100 h-[340px]"
            />
          ))}
        </div>
      </div>
    );
  }

  /* ===================================================
     Main Render
  =================================================== */
  return (
    <div className="max-w-7xl mx-auto px-4 pt-24 pb-16">
      {/* ===== Header ===== */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-[#25171A]">
            My Properties
          </h1>
          <p className="text-gray-500 mt-1">
            Manage your property listings and rooms available for rent.
          </p>
        </div>
        <Link href="/properties/create">
          <Button className="bg-[#FF5841] hover:bg-[#C53678] text-white rounded-lg flex items-center gap-2">
            <PlusCircle size={16} /> Add New Property
          </Button>
        </Link>
      </div>

      {/* ===== Empty State ===== */}
      {properties.length === 0 ? (
        <div className="text-center py-16 border rounded-2xl bg-[#fff9f9]">
          <Image
            src="https://res.cloudinary.com/dhunj7sj0/image/upload/v1699734380/noimage-restify.jpg"
            alt="Empty"
            width={160}
            height={120}
            className="mx-auto mb-4 opacity-70"
          />
          <p className="text-gray-600 mb-4 text-sm">
            You don’t have any properties yet. Start by creating one!
          </p>
          <Link
            href="/properties/create"
            className="bg-[#FF5841] text-white px-5 py-2 rounded-md hover:bg-[#C53678] transition"
          >
            Create Your First Property
          </Link>
        </div>
      ) : (
        <>
          {/* ===== Result Info ===== */}
          <p className="text-gray-600 mb-4 text-sm">
            {properties.length}{" "}
            {properties.length === 1 ? "Property" : "Properties"} Found
          </p>

          {/* ===== Property Cards ===== */}
          <div className="grid md:grid-cols-3 gap-8">
            {properties.map((p) => (
              <div
                key={p.id}
                className="border rounded-2xl bg-white shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group"
              >
                <div className="relative">
                  <Image
                    src={imageUrl(p)}
                    alt={p.name}
                    width={600}
                    height={400}
                    className="w-full h-56 object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    {p.category?.name && (
                      <span className="bg-[#FF5841] text-white text-xs px-3 py-1 rounded-full shadow">
                        {p.category.name}
                      </span>
                    )}
                    {p.city?.name && (
                      <span className="bg-[#C53678] text-white text-xs px-3 py-1 rounded-full shadow">
                        {p.city.name}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 space-y-2">
                  <h3 className="text-lg font-semibold truncate text-[#25171A]">
                    {p.name}
                  </h3>
                  <p className="text-sm text-gray-600 flex items-center gap-1">
                    <MapPin size={14} />
                    {p.city?.name ?? "Unknown City"}
                    {p.city?.province?.name ? `, ${p.city.province.name}` : ""}
                  </p>
                  <p className="text-sm text-gray-500 line-clamp-2">
                    {p.description || "No description available."}
                  </p>

                  <div className="flex items-center justify-between text-xs text-gray-500 pt-2">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <BedDouble size={14} /> 1 Room
                      </div>
                      <div className="flex items-center gap-1">
                        <Users size={14} /> Max 1 Guest
                      </div>
                    </div>
                    <span>
                      Created{" "}
                      {new Date(p.created_at || Date.now()).toLocaleDateString(
                        "en-GB"
                      )}
                    </span>
                  </div>

                  {/* ===== Actions ===== */}
                  <div className="border-t mt-3 pt-3 flex flex-wrap gap-2">
                    <Link href={`/properties/${p.slug}`}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex gap-1"
                      >
                        <Eye size={14} /> View
                      </Button>
                    </Link>
                    <Link href={`/dashboard/myproperties/${p.slug}/edit`}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex gap-1 text-[#FF5841] border-[#FF5841] hover:bg-[#FFF3F1]"
                      >
                        <Edit2 size={14} /> Edit
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex gap-1 text-red-600 border-red-400 hover:bg-red-50"
                      onClick={() => handleDelete(p.slug)}
                    >
                      <Trash2 size={14} /> Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ===== Pagination ===== */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-3 mt-10">
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Prev
              </Button>
              <span className="text-sm text-gray-600">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
