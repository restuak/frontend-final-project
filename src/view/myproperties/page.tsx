"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { BE_URL } from "@/configs/config";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import useAuthStore from "@/store/authstore";
import useLoadingStore from "@/store/loadingstore";

import {
  Property,
  PropertyResponse,
} from "@/interface/view/myProperties.types";
import MyPropertiesLoadingState from "./components/myPropertiesLoadingState";
import MyPropertiesEmptyState from "./components/myPropertiesEmptyState";
import PropertiesGrid from "./components/propertiesGrid";

export default function MyPropertiesView() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const { token } = useAuthStore();
  const { showLoading, hideLoading } = useLoadingStore();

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
  }, [hideLoading, page, showLoading, token]);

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
    return <MyPropertiesLoadingState />;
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
        <MyPropertiesEmptyState />
      ) : (
        <PropertiesGrid
          properties={properties}
          page={page}
          totalPages={totalPages}
          onDelete={handleDelete}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
