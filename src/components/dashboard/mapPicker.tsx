"use client";

import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import { GeoSearchControl, OpenStreetMapProvider } from "leaflet-geosearch";
import L, { LeafletMouseEvent, DragEndEvent } from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-geosearch/dist/geosearch.css";

/* ---------- FIX 1: Proper Marker Icon ---------- */
const markerIcon = L.icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
});

/* ---------- TYPES ---------- */
export interface MapPickerProps {
  /** Default position (center + marker) */
  position?: { lat: number; lng: number };
  /** Callback triggered when user moves marker or searches location */
  onChange: (pos: { lat: number; lng: number }, addr?: string) => void;
}

/** Custom event type for leaflet-geosearch */
interface GeoSearchShowLocationEvent extends L.LeafletEvent {
  location: {
    x: number; // longitude
    y: number; // latitude
    label?: string;
  };
}

type SearchControlConfig = {
  provider: OpenStreetMapProvider;
  style?: "button" | "bar";
  showMarker?: boolean;
  retainZoomLevel?: boolean;
};

type GeoSearchControlConstructor = new (options: SearchControlConfig) => L.Control;

/* ---------- MAIN COMPONENT ---------- */
export default function MapPicker({
  position = { lat: -7.7956, lng: 110.3695 },
  onChange,
}: MapPickerProps) {
  const [markerPosition, setMarkerPosition] = useState(position);

  /* ---------- FIX 2: Update map center when prop changes ---------- */
  useEffect(() => {
    setMarkerPosition(position);
  }, [position]);

  /* ---------- MARKER INTERACTION ---------- */
  const LocationMarker = () => {
    useMapEvents({
      click(e: LeafletMouseEvent) {
        const { lat, lng } = e.latlng;
        setMarkerPosition({ lat, lng });
        onChange({ lat, lng });
      },
    });

    return (
      <Marker
        position={markerPosition}
        icon={markerIcon}
        draggable
        eventHandlers={{
          dragend: (e: DragEndEvent) => {
            const marker = e.target as L.Marker;
            const { lat, lng } = marker.getLatLng();
            setMarkerPosition({ lat, lng });
            onChange({ lat, lng });
          },
        }}
      />
    );
  };

  /* ---------- SEARCH CONTROL ---------- */
  const SearchControl = () => {
    const map = useMap();

    useEffect(() => {
      const provider = new OpenStreetMapProvider();
      const GeoSearchControlClass = GeoSearchControl as unknown as GeoSearchControlConstructor;
      const searchControl = new GeoSearchControlClass({
        provider,
        style: "bar",
        showMarker: false,
        retainZoomLevel: false,
      } satisfies SearchControlConfig);

      map.addControl(searchControl);

      const handleSearch = (event: L.LeafletEvent) => {
        const geoEvent = event as Partial<GeoSearchShowLocationEvent>;
        const { location } = geoEvent;
        if (!location) return;
        const { y: lat, x: lng, label } = location;
        setMarkerPosition({ lat, lng });
        onChange({ lat, lng }, label);
        map.setView([lat, lng], 14);
      };

      map.on("geosearch/showlocation", handleSearch);

      return () => {
        map.off("geosearch/showlocation", handleSearch);
        map.removeControl(searchControl);
      };
    }, [map]);

    return null;
  };

  /* ---------- RENDER ---------- */
  return (
    <div className="rounded-2xl overflow-hidden border border-[#F2E3E7] shadow-sm z-10">
      <MapContainer
        center={markerPosition}
        zoom={13}
        scrollWheelZoom
        style={{ height: "400px", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        <SearchControl />
        <LocationMarker />
      </MapContainer>
    </div>
  );
}
