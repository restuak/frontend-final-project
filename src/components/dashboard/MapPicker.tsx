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
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-geosearch/dist/geosearch.css";

const markerIcon = L.icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
});

export default function MapPicker({
  onChange,
  initialPosition = { lat: -7.7956, lng: 110.3695 }, // default: Yogyakarta
}: {
  onChange: (pos: { lat: number; lng: number }) => void;
  initialPosition?: { lat: number; lng: number };
}) {
  const [position, setPosition] = useState(initialPosition);

  // 🧭 Map event: klik untuk ubah posisi
  const LocationMarker = () => {
    useMapEvents({
      click(e) {
        setPosition(e.latlng);
        onChange(e.latlng);
      },
    });

    return (
      <Marker
        position={position}
        icon={markerIcon}
        draggable
        eventHandlers={{
          dragend(e) {
            const { lat, lng } = e.target.getLatLng();
            setPosition({ lat, lng });
            onChange({ lat, lng });
          },
        }}
      />
    );
  };

  // 🔍 Tambahkan Search Control
  const SearchControl = () => {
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
      map.on("geosearch/showlocation", (e: any) => {
        const { y: lat, x: lng } = e.location;
        setPosition({ lat, lng });
        onChange({ lat, lng });
        map.setView([lat, lng], 14);
      });

      return () => {
        map.removeControl(searchControl);
      };
    }, [map]);

    return null;
  };

  return (
    <div className="rounded-2xl overflow-hidden border">
      <MapContainer
        center={position}
        zoom={13}
        style={{ height: "400px", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />
        <SearchControl />
        <LocationMarker />
      </MapContainer>
    </div>
  );
}
