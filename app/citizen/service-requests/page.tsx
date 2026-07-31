"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type ServiceRequest = {
  _id: string;
  serviceType: string;
  description: string;
  location: string;
  priority: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

const SERVICE_TYPES = [
  { value: 'road_repair', label: '🛣️ Road Repair' },
  { value: 'street_light', label: '💡 Street Light Repair' },
  { value: 'waste_collection', label: '🗑️ Waste Collection' },
  { value: 'drainage', label: '🌊 Drainage Cleaning' },
  { value: 'park_maintenance', label: '🌳 Park Maintenance' },
  { value: 'building_repair', label: '🏗️ Building Repair' },
  { value: 'water_supply', label: '💧 Water Supply Issue' },
  { value: 'electricity', label: '⚡ Electricity Issue' },
  { value: 'other', label: '📋 Other' },
];

const PRIORITIES = [
  { value: 'low', label: '🟢 Low', color: 'bg-green-600' },
  { value: 'medium', label: '🟡 Medium', color: 'bg-yellow-600' },
  { value: 'high', label: '🔴 High', color: 'bg-red-600' },
];

export default function ServiceRequestsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form state
  const [formData, setFormData] = useState({
    serviceType: '',
    description: '',
    location: '',
    priority: 'medium',
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);
    fetchRequests(parsedUser.id);
  }, [router]);

  async function fetchRequests(userId: string) {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/service-requests/user/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setRequests(data);
      }
    } catch (error) {
      console.error("Error fetching service requests:", error);
    } finally {
      setLoading(false);
    }
  }

  async function submitRequest(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/service-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          user: user?.id,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit service request");
      }

      const data = await response.json();
      setSuccess("✅ Service request submitted successfully!");
      setRequests([data.request, ...requests]);
      setShowForm(false);
      setFormData({
        serviceType: '',
        description: '',
        location: '',
        priority: 'medium',
      });
    } catch (error) {
      console.error("Error submitting request:", error);
      setError("Failed to submit service request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'Pending': 'bg-yellow-600',
      'In Progress': 'bg-blue-600',
      'Completed': 'bg-green-600',
      'Cancelled': 'bg-red-600',
    };
    return colors[status] || 'bg-gray-600';
  };

  const getPriorityBadge = (priority: string) => {
    const colors: Record<string, string> = {
      'low': 'bg-green-600',
      'medium': 'bg-yellow-600',
      'high': 'bg-red-600',
    };
    return colors[priority] || 'bg-gray-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-400">Service Requests</p>
            <h1 className="mt-2 text-3xl font-bold">Request City Services</h1>
            <p className="mt-2 text-slate-400">
              Submit and track service requests for municipal services
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/citizen"
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition"
            >
              ← Back
            </Link>
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition"
            >
              {showForm ? '✕ Close' : '+ New Request'}
            </button>
          </div>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className="bg-red-600/20 border border-red-600 rounded-lg p-4 mb-4 text-red-400">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-600/20 border border-green-600 rounded-lg p-4 mb-4 text-green-400">
            {success}
          </div>
        )}

        {/* Submit Form */}
        {showForm && (
          <div className="bg-slate-800 rounded-2xl p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">New Service Request</h2>
            <form onSubmit={submitRequest} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">
                  Service Type *
                </label>
                <select
                  value={formData.serviceType}
                  onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
                  required
                >
                  <option value="">Select Service Type</option>
                  {SERVICE_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">
                  Location *
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g., Gulberg, Lahore"
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the service needed..."
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white h-32"
                  required
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-2 bg-slate-600 hover:bg-slate-700 rounded-lg transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Requests List */}
        <div className="bg-slate-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-4">
            Your Service Requests ({requests.length})
          </h2>

          {requests.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-4xl mb-4">📋</p>
              <p className="text-slate-400">No service requests yet</p>
              <button
                onClick={() => setShowForm(true)}
                className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition"
              >
                Submit Your First Request
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <div
                  key={request._id}
                  className="border border-slate-700 rounded-xl p-4 hover:bg-slate-700/30 transition"
                >
                  <div className="flex flex-col md:flex-row justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-2 py-1 rounded text-xs ${getPriorityBadge(request.priority)}`}>
                          {request.priority}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs ${getStatusColor(request.status)}`}>
                          {request.status}
                        </span>
                        <span className="text-xs text-slate-500">
                          {new Date(request.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="font-semibold">
                        {SERVICE_TYPES.find(t => t.value === request.serviceType)?.label || request.serviceType}
                      </h3>
                      <p className="text-sm text-slate-300 mt-1">{request.description}</p>
                      <p className="text-sm text-slate-400 mt-1">📍 {request.location}</p>
                    </div>
                    <div className="flex items-start">
                      <Link
                        href={`/citizen/service-requests/${request._id}`}
                        className="text-sm text-blue-400 hover:text-blue-300"
                      >
                        View Details →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}