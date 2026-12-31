"use client";

import { MapContainer, Marker, TileLayer } from "react-leaflet";
import L from "leaflet";

import "leaflet/dist/leaflet.css";

type AccidentDetailMapPreviewProps = {
  lat: number;
  lng: number;
};

const markerIcon = L.icon({
  iconUrl: "/icons/accidents/detail-pin.svg",
  iconSize: [32, 40],
  iconAnchor: [16, 40],
});

export function AccidentDetailMapPreview({
  lat,
  lng,
}: AccidentDetailMapPreviewProps) {
  return (
    <MapContainer
      center={[lat, lng]}
      zoom={14}
      className="h-full w-full"
      scrollWheelZoom={false}
      dragging
      zoomControl
      attributionControl={false}
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[lat, lng]} icon={markerIcon} />
    </MapContainer>
  );
}
