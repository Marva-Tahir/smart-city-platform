"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import LocationPicker from "@/components/LocationPicker";
import VoiceAssistant from "@/components/VoiceAssistant";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faMapMarkerAlt, faClock } from '@fortawesome/free-solid-svg-icons';


export default function ComplaintsPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    category: '',
    description: '',
    location: '',
    coordinates: { lat: 0, lng: 0 },
    priority: 'Medium',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleLocationSelect = (location: string, coordinates: { lat: number; lng: number }) => {
    setFormData(prev => ({
      ...prev,
      location: location,
      coordinates: coordinates,
    }));
  };

  const handleVoiceInput = (text: string) => {
    setFormData(prev => ({
      ...prev,
      description: text,
    }));
  };

  const handleCategoryDetection = (category: string) => {
    const categoryNames: Record<string, string> = {
      health: 'Health Department',
      transport: 'Transport Department',
      water: 'Water Authority',
      electricity: 'Electricity Authority',
      municipal: 'Municipal Services',
      emergency: 'Emergency Services',
    };
    setFormData(prev => ({
      ...prev,
      category: categoryNames[category] || prev.category,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const token = localStorage.getItem("token");
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      // Get coordinates from location string
      let coords = { lat: 0, lng: 0 };
      const coordMatch = formData.location.match(/[\d.-]+,\s*[\d.-]+/);
      if (coordMatch) {
        const parts = coordMatch[0].split(',').map(s => parseFloat(s.trim()));
        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
          coords = { lat: parts[0], lng: parts[1] };
        }
      }

      const response = await fetch("/api/complaints", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          user: user.id,
          coordinates: coords,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Failed to submit complaint");
        return;
      }

      setMessage("✅ Complaint submitted successfully!");
      setFormData({
        category: '',
        description: '',
        location: '',
        coordinates: { lat: 0, lng: 0 },
        priority: 'Medium',
      });

      setTimeout(() => router.push("/citizen"), 2000);
    } catch (error) {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/citizen"
          className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition mb-6"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="bg-slate-800/60 backdrop-blur-md rounded-2xl p-8 border border-slate-700 shadow-2xl">
          <h1 className="text-2xl font-bold text-white">Submit Complaint</h1>
          <p className="text-gray-300 mt-2">Report civic issues in Lahore</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-300">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-blue-500"
                required
              >
                <option value="">Select Category</option>
                <option value="Health Department">Health</option>
                <option value="Transport Department">Transport</option>
                <option value="Water Authority">Water</option>
                <option value="Electricity Authority">Electricity</option>
                <option value="Municipal Services">Municipal</option>
                <option value="Emergency Services">Emergency</option>
              </select>
            </div>

            {/* Description with Voice Assistant */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Description
                <span className="text-gray-500 text-xs ml-2">(or speak it 🎤)</span>
              </label>
              
              <VoiceAssistant 
                onTranscript={handleVoiceInput}
                onCategory={handleCategoryDetection}
                disabled={loading}
              />

              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your complaint..."
                className="w-full mt-2 px-4 py-3 rounded-lg bg-slate-700/50 border border-slate-600 text-white h-32 resize-none focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            {/* Location Picker */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <FontAwesomeIcon icon={faMapMarkerAlt} className="w-4 h-4 mr-2 text-blue-400" />
                Location
              </label>
              <LocationPicker 
  onLocationSelect={handleLocationSelect}
  initialValue={formData.location}
  placeholder="Search for a location in Lahore..."
/>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-gray-300">
                <FontAwesomeIcon icon={faClock} className="w-4 h-4 mr-2 text-orange-400" />
                Priority
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full mt-1 px-4 py-3 rounded-lg bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>

            {message && (
              <p className={`text-sm ${message.includes('✅') ? 'text-green-400' : 'text-red-400'}`}>
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-semibold text-white transition disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}