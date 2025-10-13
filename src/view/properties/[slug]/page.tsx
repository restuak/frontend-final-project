"use client";

import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { BE_URL } from "@/configs/config";
import PropertyBookingSidebar from "../components/propertyBookingSidebar";
import PropertyDetailGallery from "../components/propertyDetailGallery";
import PropertyDetailInfo from "../components/propertyDetailInfo";
import PropertyImageLightbox from "../components/propertyImageLightbox";
import PropertyRoomList from "../components/propertyRoomList";
import PropertyPeakSeasonSummary from "../components/propertyPeakSeasonSummary";
import {
  PropertyDateRangeSelection,
  PropertyDetail,
} from "@/interface/view/properties.types";
import { PeakSeasonCalendarDay, PeakSeasonCalendarResponse } from "@/interface/view/myPropertiesPeakSeason.types";
import { RangeKeyDict } from "react-date-range";
import { normalizePeakSeasonResponse } from "@/lib/peakSeason";

export default function PropertiesDetailView() {
  const { slug } = useParams<{ slug: string }>();
  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [popupImage, setPopupImage] = useState<string | null>(null);
  const [selectedDates, setSelectedDates] = useState<PropertyDateRangeSelection[]>([
    {
      startDate: new Date(),
      endDate: new Date(),
      key: "selection",
    },
  ]);
  const [peakDays, setPeakDays] = useState<PeakSeasonCalendarDay[]>([]);
  const [peakLoading, setPeakLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;

    const fetchDetail = async (): Promise<void> => {
      try {
        const response = await fetch(`${BE_URL}api/properties/${slug}`);
        const json: { data: PropertyDetail } = await response.json();
        setProperty(json.data);
      } catch (error) {
        console.error("Failed to fetch property detail:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchPeakSeason = async (): Promise<void> => {
      setPeakLoading(true);
      try {
        const response = await fetch(`${BE_URL}api/properties/${slug}/peak`, {
          cache: "no-store",
        });
        let data: PeakSeasonCalendarResponse | undefined;
        try {
          data = (await response.json()) as PeakSeasonCalendarResponse;
        } catch (error) {
          console.error("Failed to parse peak season response:", error);
        }

        if (!response.ok) {
          setPeakDays([]);
          return;
        }

        const normalized = normalizePeakSeasonResponse(data);
        setPeakDays(normalized.days);
      } catch (error) {
        console.error("Failed to fetch peak season calendar:", error);
        setPeakDays([]);
      } finally {
        setPeakLoading(false);
      }
    };

    void fetchDetail();
    void fetchPeakSeason();
  }, [slug]);

  const selectedRoomObj = useMemo(
    () => property?.rooms.find((room) => room.id === selectedRoom) ?? null,
    [selectedRoom, property]
  );

  const totalNights = useMemo(() => {
    const start = selectedDates[0]?.startDate;
    const end = selectedDates[0]?.endDate;
    if (!start || !end) return 0;
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  }, [selectedDates]);

  const totalPrice = useMemo(() => {
    if (!selectedRoomObj) return 0;
    const start = selectedDates[0]?.startDate;
    const end = selectedDates[0]?.endDate;
    if (!start || !end) return 0;

    const filteredDays = selectedRoomObj.daily.filter((daily) => {
      const date = new Date(daily.date);
      return date >= start && date <= end;
    });

    if (!filteredDays.length) return selectedRoomObj.price * totalNights;
    return filteredDays.reduce((acc, daily) => acc + daily.price, 0);
  }, [selectedRoomObj, selectedDates, totalNights]);

  const handleDateChange = (range: RangeKeyDict): void => {
    const selection = range.selection;
    const start = selection.startDate ?? new Date();
    const end = selection.endDate ?? new Date();
    setSelectedDates([{ startDate: start, endDate: end, key: "selection" }]);
  };

  if (loading) return <p className="text-center my-10">Loading...</p>;
  if (!property) return <p className="text-center my-10">Property not found.</p>;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-24 pb-10">
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <PropertyDetailGallery
            images={property.images}
            name={property.name}
            onImageClick={setPopupImage}
          />

          <PropertyDetailInfo
            name={property.name}
            city={property.city}
            category={property.category}
            rating={property.rating}
            description={property.description}
          />

          <PropertyRoomList
            rooms={property.rooms}
            selectedRoomId={selectedRoom}
            onSelect={setSelectedRoom}
            onImageClick={setPopupImage}
          />

          <PropertyPeakSeasonSummary days={peakDays} loading={peakLoading} />
        </div>

        <PropertyBookingSidebar
          selectedDates={selectedDates}
          onDateChange={handleDateChange}
          selectedRoomPrice={selectedRoomObj?.price}
          basePrice={property.price}
          totalNights={totalNights}
          totalPrice={totalPrice}
          isRoomSelected={!!selectedRoom}
        />
      </div>

      <PropertyImageLightbox image={popupImage} onClose={() => setPopupImage(null)} />
    </div>
  );
}
