"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

// ✅ Import CSS directly (it's safe)
import "leaflet/dist/leaflet.css";

// Dynamically import map components (no SSR)
const MapContainer = dynamic(
  () => import("react-leaflet").then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((mod) => mod.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import("react-leaflet").then((mod) => mod.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import("react-leaflet").then((mod) => mod.Popup),
  { ssr: false }
);

// ✅ Import Leaflet only on client side (without CSS)
let L: any = null;
if (typeof window !== 'undefined') {
  L = require('leaflet');
}

type Complaint = {
  _id: string;
  category: string;
  description: string;
  location: string;
  status: string;
  createdAt: string;
  user: string;
};

type Department = {
  slug: string;
  name: string;
  category: string;
};

const DEPARTMENTS: Department[] = [
  { slug: 'health', name: 'Health Department', category: 'health' },
  { slug: 'education', name: 'Education Department', category: 'education' },
  { slug: 'transport', name: 'Transport Department', category: 'transport' },
  { slug: 'water', name: 'Water Authority', category: 'water' },
  { slug: 'electricity', name: 'Electricity Authority', category: 'electricity' },
  { slug: 'municipal', name: 'Municipal Services', category: 'municipal' },
  { slug: 'emergency', name: 'Emergency Services', category: 'emergency' },
];

const STATUSES = ['All', 'Submitted', 'Under Review', 'In Progress', 'Resolved'];

// Lahore center coordinates
const LAHORE_CENTER: [number, number] = [31.5204, 74.3587];

// Helper to get coordinates from location string
function getCoordinates(location: string): [number, number] | null {
  if (!location) return null;

  // Try to parse "lat, lng" format
  const parts = location.split(',').map(s => parseFloat(s.trim()));
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
    return [parts[0], parts[1]];
  }
  
  // Try to find lat/lng in "Pinned at 33.6177, 73.0145" format
  const pinnedMatch = location.match(/Pinned at ([\d.-]+),\s*([\d.-]+)/i);
  if (pinnedMatch) {
    return [parseFloat(pinnedMatch[1]), parseFloat(pinnedMatch[2])];
  }
  
  // Try to find lat/lng in "lat: 33.6177, lng: 73.0145" format
  const latLngMatch = location.match(/lat:\s*([\d.-]+).*lng:\s*([\d.-]+)/i);
  if (latLngMatch) {
    return [parseFloat(latLngMatch[1]), parseFloat(latLngMatch[2])];
  }
  
  // ✅ NEW: Try to extract numbers from the location string
  const numbers = location.match(/[\d.-]+/g);
  if (numbers && numbers.length >= 2) {
    const lat = parseFloat(numbers[0]);
    const lng = parseFloat(numbers[1]);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return [lat, lng];
    }
  }
  
  // If no coordinates found, return null
  return null;
}

export default function GISPage() {
  const router = useRouter();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [filteredComplaints, setFilteredComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDepartment, setSelectedDepartment] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [isMounted, setIsMounted] = useState(false);
  const [leafletLoaded, setLeafletLoaded] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    
    // Fix for Leaflet default markers - run only on client side
    if (typeof window !== 'undefined' && L) {
      try {
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
          iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
          shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        });
        setLeafletLoaded(true);
      } catch (error) {
        console.error('Failed to load Leaflet:', error);
      }
    }
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }

    fetchComplaints();
  }, [router]);

  useEffect(() => {
    filterComplaints();
  }, [complaints, selectedDepartment, selectedStatus]);

  async function fetchComplaints() {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/complaints", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch complaints");
      }

      const data = await response.json();
      console.log("📊 Complaints fetched:", data.length);
      setComplaints(data);
    } catch (error) {
      console.error("Error fetching complaints:", error);
    } finally {
      setLoading(false);
    }
  }

  function filterComplaints() {
    let filtered = complaints;

    if (selectedDepartment !== "All") {
      filtered = filtered.filter(c => c.category === selectedDepartment);
    }

    if (selectedStatus !== "All") {
      filtered = filtered.filter(c => c.status === selectedStatus);
    }

    console.log("🔍 Filtered complaints:", filtered.length);
    setFilteredComplaints(filtered);
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'Submitted': 'bg-yellow-600',
      'Under Review': 'bg-blue-600',
      'In Progress': 'bg-orange-600',
      'Resolved': 'bg-green-600',
    };
    return colors[status] || 'bg-gray-600';
  };

  const getMarkerColor = (status: string) => {
    const colors: Record<string, string> = {
      'Submitted': '#eab308',
      'Under Review': '#3b82f6',
      'In Progress': '#f97316',
      'Resolved': '#22c55e',
    };
    return colors[status] || '#6b7280';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading map data...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold">🗺️ GIS Dashboard - Lahore</h1>
            <p className="text-slate-400 mt-1">
              View all complaints on an interactive map of Lahore
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/admin"
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition"
            >
              ← Back
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div>
            <label className="text-sm text-slate-400 block mb-1">Department</label>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white"
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept.slug} value={dept.category}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm text-slate-400 block mb-1">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white"
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <div className="px-4 py-2 bg-slate-800 rounded-lg">
              <span className="text-sm text-slate-400">Showing: </span>
              <span className="font-semibold text-blue-400">{filteredComplaints.length}</span>
              <span className="text-sm text-slate-400"> complaints</span>
            </div>
          </div>
        </div>

        {/* Map - Reduced height */}
        <div className="bg-slate-800 rounded-2xl overflow-hidden h-[400px] relative border border-slate-700">
          {isMounted && leafletLoaded && (
            <MapContainer
              center={LAHORE_CENTER}
              zoom={13}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {filteredComplaints.map((complaint) => {
                const coords = getCoordinates(complaint.location);
                if (!coords) return null;
                return (
                  <Marker
                    key={complaint._id}
                    position={coords}
                  >
                    <Popup>
                      <div className="text-black">
                        <h3 className="font-bold">{complaint.category}</h3>
                        <p className="text-sm">{complaint.description}</p>
                        <p className="text-sm mt-1">
                          <span className="font-semibold">Status:</span>{" "}
                          <span className={getStatusColor(complaint.status)}>
                            {complaint.status}
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold">Location:</span> {complaint.location}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(complaint.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          )}
          {isMounted && !leafletLoaded && (
            <div className="flex items-center justify-center h-full">
              <p className="text-slate-400">Loading map...</p>
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap gap-4">
          <div className="bg-slate-800 rounded-lg px-4 py-2">
            <span className="text-sm text-slate-400 mr-3">Legend:</span>
            {STATUSES.filter(s => s !== 'All').map((status) => (
              <span key={status} className="inline-flex items-center mr-3">
                <span
                  className="w-3 h-3 rounded-full mr-1"
                  style={{ backgroundColor: getMarkerColor(status) }}
                />
                <span className="text-sm">{status}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}