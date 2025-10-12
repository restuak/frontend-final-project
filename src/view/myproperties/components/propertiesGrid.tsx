"use client";

import { Button } from "@/components/ui/button";
import { PropertiesGridProps } from "@/interface/view/myProperties.types";
import PropertyCard from "./propertyCard";

export default function PropertiesGrid({
  properties,
  page,
  totalPages,
  onDelete,
  onPageChange,
}: PropertiesGridProps) {
  return (
    <>
      <p className="text-gray-600 mb-4 text-sm">
        {properties.length} {properties.length === 1 ? "Property" : "Properties"} Found
      </p>

      <div className="grid md:grid-cols-3 gap-8">
        {properties.map((property) => (
          <PropertyCard
            key={property.id}
            property={property}
            onDelete={onDelete}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-10">
          <Button
            variant="outline"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page === 1}
          >
            Prev
          </Button>
          <span className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </>
  );
}
