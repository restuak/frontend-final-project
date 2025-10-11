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
import L, {
  LeafletMouseEvent,
  DragEndEvent,
  LeafletEventHandlerFn,
} from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-geosearch/dist/geosearch.css";

/* ---------- ICON ---------- */
const markerIcon = L.icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
});

/* ---------- TYPES ---------- */
export interface MapPickerProps {
  position?: { lat: number; lng: number };
  onChange: (pos: { lat: number; lng: number }, addr?: string) => void;
}

interface GeoSearchShowLocationEvent extends L.LeafletEvent {
  location: {
    x: number; // longitude
    y: number; // latitude
    label?: string;
  };
}

/* ---------- COMPONENT ---------- */
export default function MapPicker({
  position = { lat: -7.7956, lng: 110.3695 },
  onChange,
}: MapPickerProps) {
  const [markerPosition, setMarkerPosition] = useState(position);

  /* ---------- Marker interaction ---------- */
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

  /* ---------- Search Control ---------- */
  const SearchControl = (): null => {
    const map = useMap();

    useEffect(() => {
      const provider = new OpenStreetMapProvider();
      const searchControl = GeoSearchControl({
        provider,
        style: "bar",
        showMarker: false,
        retainZoomLevel: false,
      });

      map.addControl(searchControl);

      const handleSearch: LeafletEventHandlerFn = (event) => {
        const ev = event as Partial<GeoSearchShowLocationEvent>;
        if (!ev.location) return;
        const { y: lat, x: lng, label } = ev.location;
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

  return (
    <div className="rounded-2xl overflow-hidden border border-[#F2E3E7] shadow-sm">
      <MapContainer
        center={markerPosition}
        zoom={13}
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
