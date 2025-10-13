"use client";

import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { BE_URL, CLOUDINARY_CLOUD_NAME } from "@/configs/config";
import useAuthStore from "@/store/authstore";
import PropertyCreateGeneralInfoCard from "../components/propertyCreateGeneralInfoCard";
import PropertyCreateLocationCard from "../components/propertyCreateLocationCard";
import PropertyCreatePhotosCard from "../components/propertyCreatePhotosCard";
import usePropertyCreateOptions from "./usePropertyCreateOptions";
import {
  PropertyFormValues,
  PropertyLocationDetails,
  PropertyMapPosition,
} from "@/interface/view/properties.types";

const schema = z.object({
  name: z.string().min(3, "Property name must have at least 3 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  categoryId: z.string().min(1, "Category is required"),
  cityId: z.string().min(1, "City is required"),
});

const UPLOAD_PRESET = "unsigned_default";

export default function CreatePropertyView() {
  const router = useRouter();
  const { token } = useAuthStore();
  const CLOUD_NAME = CLOUDINARY_CLOUD_NAME || "dhunj7sj0";
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleError = useCallback((message: string | null) => {
    setErrorMsg(message);
  }, []);

  const { categories, cities, loadingOptions } = usePropertyCreateOptions(handleError);

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    getValues,
  } = useForm<PropertyFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      categoryId: "",
      cityId: "",
    },
  });

  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);

  const [address, setAddress] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [addressDetails, setAddressDetails] = useState<PropertyLocationDetails>({});
  const [locationLoading, setLocationLoading] = useState(false);
  const [cityHelper, setCityHelper] = useState(
    "Select a location on the map to populate the city automatically."
  );
  const [cityHelperVariant, setCityHelperVariant] = useState<"info" | "error">(
    "info"
  );
  const locationRequestRef = useRef(0);
  const lastLocationRef = useRef<{
    lat: number;
    lng: number;
    displayName: string;
    candidates: string[];
  } | null>(null);

  const uploadAll = useCallback(async (): Promise<string[]> => {
    const urls: string[] = [];
    for (let index = 0; index < files.length; index++) {
      const file = files[index];
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", UPLOAD_PRESET);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData }
      );

      const data: { secure_url?: string; error?: { message?: string } } =
        await response.json();
      if (!response.ok || !data.secure_url)
        throw new Error(data.error?.message || "Upload failed");

      urls.push(data.secure_url);
      setProgress(Math.round(((index + 1) / files.length) * 100));
    }
    return urls;
  }, [files, CLOUD_NAME]);

  const onFilesChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const list = event.target.files;
    if (!list) return;
    const arr = Array.from(list);
    setFiles((prev) => [...prev, ...arr]);
    setPreviews((prev) => [...prev, ...arr.map((file) => URL.createObjectURL(file))]);
  };

  const matchCity = useCallback(
    (candidates: string[], fallback?: string) => {
      if (!cities.length) return undefined;
      const normalizedCities = cities.map((city) => ({
        ...city,
        normalized: city.name.toLowerCase(),
      }));

      const cleanedCandidates = candidates
        .map((candidate) => candidate?.toLowerCase().trim())
        .filter((candidate): candidate is string => Boolean(candidate));

      for (const candidate of cleanedCandidates) {
        const match = normalizedCities.find((city) => city.normalized === candidate);
        if (match) return match;
      }

      for (const candidate of cleanedCandidates) {
        const match = normalizedCities.find(
          (city) =>
            city.normalized.includes(candidate) || candidate.includes(city.normalized)
        );
        if (match) return match;
      }

      if (fallback) {
        const fallbackLower = fallback.toLowerCase();
        const match = normalizedCities.find((city) =>
          fallbackLower.includes(city.normalized)
        );
        if (match) return match;
      }

      return undefined;
    },
    [cities]
  );

  const reverseGeocode = useCallback(
    async (latValue: number, lngValue: number, fallbackAddress?: string) => {
      const requestId = ++locationRequestRef.current;
      setLocationLoading(true);
      setCityHelper("Detecting city from the selected location...");
      setCityHelperVariant("info");

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latValue}&lon=${lngValue}`,
          {
            headers: {
              "Accept-Language": "en",
              "User-Agent": "restify-frontend/1.0 (https://restify.app)",
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to resolve address from coordinates");
        }

        const result: {
          display_name?: string;
          address?: Record<string, string>;
        } = await response.json();

        const displayName = result.display_name || fallbackAddress || "";
        if (displayName) {
          setAddress(displayName);
        }

        const addressComponents = result.address || {};
        const candidates = [
          addressComponents.city,
          addressComponents.city_district,
          addressComponents.town,
          addressComponents.municipality,
          addressComponents.village,
          addressComponents.suburb,
          addressComponents.county,
          addressComponents.state_district,
          addressComponents.state,
        ].filter((value): value is string => Boolean(value));

        setAddressDetails({
          city:
            addressComponents.city ||
            addressComponents.town ||
            addressComponents.municipality,
          district:
            addressComponents.suburb ||
            addressComponents.city_district ||
            addressComponents.village ||
            addressComponents.county,
          province:
            addressComponents.state_district ||
            addressComponents.state ||
            addressComponents.region,
          country: addressComponents.country,
          postalCode: addressComponents.postcode,
        });

        lastLocationRef.current = {
          lat: latValue,
          lng: lngValue,
          displayName,
          candidates,
        };

        const matchedCity = matchCity(candidates, displayName);
        if (matchedCity) {
          if (getValues("cityId") !== matchedCity.id) {
            setValue("cityId", matchedCity.id, { shouldValidate: true });
          }
          setCityHelper(
            `City locked to ${matchedCity.name}. Move the map pin to change it.`
          );
          setCityHelperVariant("info");
        } else if (!cities.length) {
          setCityHelper(
            "City options are still loading. The city will be locked once available."
          );
          setCityHelperVariant("info");
        } else {
          setValue("cityId", "", { shouldValidate: true });
          setCityHelper(
            "We couldn't detect the city for this location. Please move the map pin closer to the desired city."
          );
          setCityHelperVariant("error");
        }
      } catch (error) {
        console.error("reverse geocoding failed", error);
        if (fallbackAddress) {
          setAddress(fallbackAddress);
        }
        setAddressDetails({});
        setValue("cityId", "", { shouldValidate: true });
        setCityHelper(
          "Unable to resolve the address. Please try selecting the location again."
        );
        setCityHelperVariant("error");
      } finally {
        if (locationRequestRef.current === requestId) {
          setLocationLoading(false);
        }
      }
    },
    [cities.length, getValues, matchCity, setValue]
  );

  const handleMapChange = useCallback(
    ({ lat: newLat, lng: newLng, address: providedAddress }: PropertyMapPosition) => {
      if (!Number.isFinite(newLat) || !Number.isFinite(newLng)) {
        return;
      }

      const latString = newLat.toString();
      const lngString = newLng.toString();
      setLat(latString);
      setLng(lngString);
      setAddressDetails({});

      if (providedAddress) {
        setAddress(providedAddress);
      }

      void reverseGeocode(newLat, newLng, providedAddress);
    },
    [reverseGeocode]
  );

  useEffect(() => {
    if (!cities.length || !lastLocationRef.current) return;

    const { candidates, displayName } = lastLocationRef.current;
    const matchedCity = matchCity(candidates, displayName);
    if (matchedCity && getValues("cityId") !== matchedCity.id) {
      setValue("cityId", matchedCity.id, { shouldValidate: true });
      setCityHelper(
        `City locked to ${matchedCity.name}. Move the map pin to change it.`
      );
      setCityHelperVariant("info");
    }
  }, [cities, getValues, matchCity, setValue]);

  const onSubmit = async (values: PropertyFormValues): Promise<void> => {
    try {
      setBusy(true);
      setErrorMsg(null);
      const imageUrls = await uploadAll();

      const payload = {
        name: values.name,
        description: values.description,
        category_id: values.categoryId,
        city_id: values.cityId,
        header_photo: imageUrls[0],
        pictures: imageUrls,
        address,
        lat,
        lng,
      };

      const response = await fetch(`${BE_URL}api/properties`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data: { success?: boolean; message?: string } = await response.json();
      if (!response.ok || !data.success)
        throw new Error(data.message || "Failed to save property");

      router.push("/dashboard/myproperties");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "An unexpected error occurred";
      setErrorMsg(message);
    } finally {
      setBusy(false);
    }
  };

  const disabled = useMemo(() => busy || loadingOptions, [busy, loadingOptions]);

  return (
    <section className="max-w-6xl mx-auto pt-24 pb-16 px-4">
      <h1 className="text-3xl font-semibold text-center mb-8">
        Create a New Property
      </h1>

      {errorMsg && (
        <div className="flex items-center gap-2 text-red-700 bg-red-50 border border-red-300 rounded-xl p-3 mb-4">
          <AlertCircle className="h-4 w-4" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="grid md:grid-cols-5 gap-6">
        <div className="md:col-span-3 space-y-6">
          <PropertyCreateGeneralInfoCard
            control={control}
            errors={errors}
            categories={categories}
            cities={cities}
            loadingOptions={loadingOptions}
            cityDisabled
            cityHelper={cityHelper}
            cityHelperVariant={cityHelperVariant}
            cityLoading={locationLoading}
          />

          <PropertyCreateLocationCard
            address={address}
            lat={lat}
            lng={lng}
            loading={locationLoading}
            details={addressDetails}
            onAddressChange={setAddress}
            onPositionChange={handleMapChange}
          />

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={disabled}
              className="bg-[#C53678] hover:bg-[#a72d65] text-white rounded-xl"
            >
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {busy ? "Saving..." : "Save Property"}
            </Button>
          </div>
        </div>

        <div className="md:col-span-2 space-y-6">
          <PropertyCreatePhotosCard
            previews={previews}
            busy={busy}
            progress={progress}
            onFilesChange={onFilesChange}
          />
        </div>
      </form>
    </section>
  );
}
