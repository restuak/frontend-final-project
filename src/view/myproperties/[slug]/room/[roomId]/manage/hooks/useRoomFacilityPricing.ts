import { useCallback, useEffect, useState } from "react";

import { BE_URL } from "@/configs/config";
import useAuthStore from "@/store/authstore";
import useLoadingStore from "@/store/loadingstore";
import {
  PropertyRoomFacility,
  PropertyRoomPricing,
} from "@/interface/view/myPropertiesRoomManage.types";

interface UseRoomFacilityPricingParams {
  slug: string;
  roomId: string;
}

const DEFAULT_PRICE: PropertyRoomPricing = {
  start_date: "",
  end_date: "",
  value: 0,
  type: "NOMINAL",
};

interface FacilitiesResponse {
  facilities?: PropertyRoomFacility[];
}

interface RoomManagementEntry {
  id: string;
  facilities?: string[];
  daily?: PropertyRoomPricing[];
}

interface RoomDetailResponse {
  data?: {
    rooms?: RoomManagementEntry[];
  };
}

export function useRoomFacilityPricing({
  slug,
  roomId,
}: UseRoomFacilityPricingParams) {
  const { token } = useAuthStore();
  const { showLoading, hideLoading } = useLoadingStore();

  const [facilities, setFacilities] = useState<PropertyRoomFacility[]>([]);
  const [roomFacilities, setRoomFacilities] = useState<string[]>([]);
  const [pricings, setPricings] = useState<PropertyRoomPricing[]>([]);
  const [newPrice, setNewPrice] = useState<PropertyRoomPricing>(DEFAULT_PRICE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [facRes, roomRes] = await Promise.all([
        fetch(`${BE_URL}api/properties?facilities=true`),
        fetch(`${BE_URL}api/properties/${slug}`),
      ]);
      const facJson = (await facRes.json()) as FacilitiesResponse;
      const roomJson = (await roomRes.json()) as RoomDetailResponse;

      setFacilities(facJson.facilities || []);

      const room = roomJson.data?.rooms?.find((item) => item.id === roomId);
      if (room) {
        setRoomFacilities(room.facilities || []);
        setPricings(room.daily || []);
      }
    } catch (error) {
      console.error("Failed to load room management data", error);
    } finally {
      setLoading(false);
    }
  }, [roomId, slug]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const addFacility = useCallback(
    async (facilityId: string) => {
      if (!facilityId || !token) return;
      setSaving(true);
      try {
        const response = await fetch(
          `${BE_URL}api/properties/${slug}/rooms/${roomId}/facility`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ facility_id: facilityId }),
          }
        );
        const data = await response.json();
        if (response.ok && data.success) {
          setRoomFacilities((prev) => [...prev, facilityId]);
        }
      } catch (error) {
        console.error("Failed to add facility", error);
      } finally {
        setSaving(false);
      }
    },
    [roomId, slug, token]
  );

  const removeFacility = useCallback(
    async (facilityId: string) => {
      if (!token) return;
      setSaving(true);
      try {
        const response = await fetch(
          `${BE_URL}api/properties/${slug}/rooms/${roomId}/facility/${facilityId}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (response.ok) {
          setRoomFacilities((prev) => prev.filter((id) => id !== facilityId));
        }
      } catch (error) {
        console.error("Failed to remove facility", error);
      } finally {
        setSaving(false);
      }
    },
    [roomId, slug, token]
  );

  const addPricing = useCallback(async () => {
    if (!token) return;
    if (!newPrice.start_date || !newPrice.end_date || !newPrice.value) {
      alert("Complete the pricing fields before adding.");
      return;
    }
    setSaving(true);
    showLoading();
    try {
      const response = await fetch(
        `${BE_URL}api/properties/${slug}/rooms/${roomId}/pricing`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(newPrice),
        }
      );
      const data = await response.json();
      if (response.ok && data.success) {
        setPricings((prev) => [...prev, data.data]);
        setNewPrice(DEFAULT_PRICE);
      }
    } catch (error) {
      console.error("Failed to add pricing", error);
    } finally {
      hideLoading();
      setSaving(false);
    }
  }, [hideLoading, newPrice, roomId, showLoading, slug, token]);

  const removePricing = useCallback(
    async (pricingId: string) => {
      if (!token) return;
      setSaving(true);
      showLoading();
      try {
        const response = await fetch(
          `${BE_URL}api/properties/${slug}/rooms/${roomId}/pricing/${pricingId}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (response.ok) {
          setPricings((prev) => prev.filter((pricing) => pricing.id !== pricingId));
        }
      } catch (error) {
        console.error("Failed to remove pricing", error);
      } finally {
        hideLoading();
        setSaving(false);
      }
    },
    [hideLoading, roomId, showLoading, slug, token]
  );

  return {
    facilities,
    roomFacilities,
    pricings,
    newPrice,
    setNewPrice,
    loading,
    saving,
    addFacility,
    removeFacility,
    addPricing,
    removePricing,
  };
}
