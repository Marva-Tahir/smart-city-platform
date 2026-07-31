"use client";

import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const defaultPosition: [number, number] = [40.7128, -74.006];

// Fix for marker icons
delete (L.Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

type LeafletMapProps = {
  value: string;
  onChange: (value: string, coordinates?: { lat: number; lng: number }) => void;
};

// ✅ FIX: Separate component for map events
function LocationSelector({ onChange }: { onChange: (value: string, coordinates?: { lat: number; lng: number }) => void }) {
  const map = useMapEvents({
    click(e) {
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;
      onChange(`Pinned at ${lat.toFixed(4)}, ${lng.toFixed(4)}`, { lat, lng });
    },
  });

  useEffect(() => {
    // Try to locate the user, but don't force setView if it fails
    map.locate({ setView: true, maxZoom: 15 });
  }, [map]);

  return null;
}

// ✅ FIX: MapMover with proper dependencies
function MapMover({ position }: { position: [number, number] }) {
  const map = useMap();

  useEffect(() => {
    if (map && position) {
      map.flyTo(position, 13, { duration: 1.2 });
    }
  }, [map, position]);

  return null;
}

export default function LeafletMap({ value, onChange }: LeafletMapProps) {
  const [position, setPosition] = useState<[number, number]>(defaultPosition);
  const [searchText, setSearchText] = useState(value);

  const placeholderText = useMemo(() => {
    if (value) return value;
    return "Search location or tap on the map";
  }, [value]);

  async function handleSearch() {
    const cleaned = searchText.trim();
    if (!cleaned) return;

    // Check if it's already coordinates
    const [latText, lngText] = cleaned.split(",").map((item) => Number(item.trim()));
    if (!Number.isNaN(latText) && !Number.isNaN(lngText)) {
      const lat = latText;
      const lng = lngText;
      setPosition([lat, lng]);
      onChange(`Pinned at ${lat.toFixed(4)}, ${lng.toFixed(4)}`, { lat, lng });
      return;
    }

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cleaned)}&limit=1`,
        {
          headers: {
            "Accept-Language": "en",
          },
        }
      );

      const data = await response.json();

      if (data && data[0]) {
        const lat = Number(data[0].lat);
        const lng = Number(data[0].lon);
        setPosition([lat, lng]);
        onChange(`${data[0].display_name}`, { lat, lng });
      } else {
        onChange(cleaned);
      }
    } catch (error) {
      console.error("Geocoding failed", error);
      onChange(cleaned);
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-slate-600 bg-slate-700 p-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={searchText}
          onChange={(event) => {
            setSearchText(event.target.value);
            if (!event.target.value) {
              onChange("");
            }
          }}
          placeholder={placeholderText}
          className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white outline-none"
        />
        <button
          type="button"
          onClick={handleSearch}
          className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Search
        </button>
      </div>

      <div className="h-72 overflow-hidden rounded-xl border border-slate-600">
        <MapContainer 
          center={position} 
          zoom={13} 
          style={{ height: "100%", width: "100%" }}
          // ✅ Add these props to fix common issues
          zoomControl={true}
          scrollWheelZoom={true}
          dragging={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationSelector
            onChange={(nextValue, coordinates) => {
              if (coordinates) {
                setPosition([coordinates.lat, coordinates.lng]);
              }
              setSearchText(nextValue);
              onChange(nextValue, coordinates);
            }}
          />
          <MapMover position={position} />
          <Marker position={position}>
            <Popup>{value || "Selected location"}</Popup>
          </Marker>
        </MapContainer>
      </div>

      <p className="text-sm text-slate-300">
        {value || "Search for a place or tap on the map to choose the complaint location."}
      </p>
    </div>
  );
}