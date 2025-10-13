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
import { UserRole } from "@/interface/auth.types";

export default function MyPropertiesView() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { token, user, restoreSession } = useAuthStore();
  const { showLoading, hideLoading } = useLoadingStore();

  /* ===================================================
     Fetch Tenant Properties
  =================================================== */
  const fetchProperties = useCallback(async () => {
    if (!token) {
      setProperties([]);
      setTotalPages(1);
      setError("Please sign in as a tenant to manage your properties.");
      setLoading(false);
      return;
    }

    if (!user) {
      return;
    }

    if (user.role !== UserRole.TENANT) {
      setProperties([]);
      setTotalPages(1);
      setError("This page is only available for tenant accounts.");
      setLoading(false);
      return;
    }

    showLoading();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(
        `${BE_URL}api/properties?tenant=true&page=${page}`,
        {
          cache: "no-store",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      if (res.status === 401 || res.status === 403) {
        setProperties([]);
        setTotalPages(1);
        setError("Your session has expired. Please sign in again.");
        return;
      }

      const data: PropertyResponse = await res.json();
      if (res.ok) {
        const rawItems = Array.isArray(data.items)
          ? data.items
          : Array.isArray(data.data)
          ? data.data
          : [];

        const filteredItems = rawItems.filter((property) => {
          const ownerId =
            property.tenant_id ??
            property.tenantId ??
            property.user_id ??
            property.userId ??
            property.owner_id ??
            property.ownerId ??
            property.tenant?.id ??
            property.user?.id ??
            property.owner?.id;

          return ownerId ? ownerId === user.id : true;
        });

        setProperties(filteredItems);

        const totalPagesFromResponse =
          data.totalPages ?? data.meta?.totalPages ?? null;

        if (
          totalPagesFromResponse !== null &&
          !Number.isNaN(Number(totalPagesFromResponse))
        ) {
          setTotalPages(Math.max(1, Math.ceil(Number(totalPagesFromResponse))));
        } else {
          const totalItems =
            typeof data.total === "number"
              ? data.total
              : typeof data.meta?.total === "number"
              ? data.meta.total
              : filteredItems.length;
          const perPage =
            typeof data.perPage === "number"
              ? data.perPage
              : typeof data.meta?.perPage === "number"
              ? data.meta.perPage
              : filteredItems.length || 1;

          setTotalPages(Math.max(1, Math.ceil(totalItems / perPage)));
        }
      } else {
        setProperties([]);
        setTotalPages(1);
        setError(data.message || "Failed to fetch properties.");
      }
    } catch (err) {
      console.error("Failed to fetch properties:", err);
      setProperties([]);
      setTotalPages(1);
      setError("Failed to fetch properties. Please try again later.");
    } finally {
      hideLoading();
      setLoading(false);
    }
  }, [hideLoading, page, showLoading, token, user]);

  useEffect(() => {
    if (token && !user) {
      void restoreSession();
      return;
    }
    void fetchProperties();
  }, [fetchProperties, restoreSession, token, user]);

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

      {error && (
        <div className="mb-8 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ===== Empty State ===== */}
      {properties.length === 0 ? (
        error ? null : <MyPropertiesEmptyState />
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
