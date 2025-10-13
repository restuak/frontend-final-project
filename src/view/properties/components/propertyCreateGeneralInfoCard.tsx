import { Control, Controller, FieldErrors } from "react-hook-form";
import { Loader2 } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  PropertyFormValues,
  PropertyOption,
} from "@/interface/view/properties.types";

interface PropertyCreateGeneralInfoCardProps {
  control: Control<PropertyFormValues>;
  errors: FieldErrors<PropertyFormValues>;
  categories: PropertyOption[];
  cities: PropertyOption[];
  loadingOptions: boolean;
  cityDisabled?: boolean;
  cityHelper?: string | null;
  cityHelperVariant?: "info" | "error";
  cityLoading?: boolean;
}

export default function PropertyCreateGeneralInfoCard({
  control,
  errors,
  categories,
  cities,
  loadingOptions,
  cityDisabled = false,
  cityHelper = null,
  cityHelperVariant = "info",
  cityLoading = false,
}: PropertyCreateGeneralInfoCardProps) {
  return (
    <Card className="rounded-3xl shadow-sm">
      <CardContent className="p-6 space-y-4">
        <Label>Property Name</Label>
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <Input {...field} placeholder="Example: Villa Mawar" />
          )}
        />
        {errors.name && (
          <p className="text-xs text-red-600">{errors.name.message}</p>
        )}

        <Label>Description</Label>
        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <Textarea
              rows={5}
              placeholder="Describe your property..."
              {...field}
            />
          )}
        />
        {errors.description && (
          <p className="text-xs text-red-600">{errors.description.message}</p>
        )}

        <Label>Category</Label>
        <Controller
          name="categoryId"
          control={control}
          render={({ field }) => (
            <select
              {...field}
              className="w-full border rounded-xl p-2 bg-[#FFFAFA]"
              disabled={loadingOptions}
            >
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          )}
        />
        {errors.categoryId && (
          <p className="text-xs text-red-600">{errors.categoryId.message}</p>
        )}

        <Label>City</Label>
        <Controller
          name="cityId"
          control={control}
          render={({ field }) => (
            <select
              {...field}
              className="w-full border rounded-xl p-2 bg-[#FFFAFA]"
              disabled={loadingOptions || cityDisabled || cityLoading}
            >
              <option value="">Select city</option>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          )}
        />
        {cityLoading && (
          <p className="flex items-center gap-2 text-xs text-gray-500">
            <Loader2 className="h-3 w-3 animate-spin" />
            Detecting city from the selected location...
          </p>
        )}
        {cityHelper && (
          <p
            className={`text-xs ${
              cityHelperVariant === "error" ? "text-red-600" : "text-gray-500"
            }`}
          >
            {cityHelper}
          </p>
        )}
        {errors.cityId && (
          <p className="text-xs text-red-600">{errors.cityId.message}</p>
        )}
      </CardContent>
    </Card>
  );
}
