"use client";

import dynamic from "next/dynamic";

const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
});

type LocationPickerProps = {
  value: string;
  onChange: (value: string, coordinates?: { lat: number; lng: number }) => void;
};

export default function LocationPicker({ value, onChange }: LocationPickerProps) {
  return <LeafletMap value={value} onChange={onChange} />;
}
