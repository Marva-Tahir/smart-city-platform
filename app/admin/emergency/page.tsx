"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type EmergencyAlert = {
  _id: string;
  title: string;
  description: string;
  type: string;
  priority: string;
  location: string;
  coordinates: { lat: number; lng: number };
  status: string;
  department: string;
  createdAt: string;
  resolvedAt?: string;
};

const ALERT_TYPES = [
  { value: 'fire', label: '🔥 Fire', color: 'bg-red-600' },
  { value: 'medical', label: '🚑 Medical', color: 'bg-green-600' },
  { value: 'accident', label: '🚗 Accident', color: 'bg-orange-600' },
  { value: 'flood', label: '🌊 Flood', color: 'bg-blue-600' },
  { value: 'security', label: '🚨 Security', color: 'bg-purple-600' },
  { value: 'natural_disaster', label: '🌪️ Natural Disaster', color: 'bg-yellow-600' },
  { value: 'other', label: '📢 Other', color: 'bg-gray-600' },
];

const DEPARTMENTS = [
  { slug: 'health', name: 'Health Department' },
  { slug: 'education', name: 'Education Department' },
  { slug: 'transport', name: 'Transport Department' },
  { slug: 'water', name: 'Water Authority' },
  { slug: 'electricity', name: 'Electricity Authority' },
  { slug: 'municipal', name: 'Municipal Services' },
  { slug: 'emergency', name: 'Emergency Services' },
];

export default function EmergencyPage() {
  const router = useRouter();
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newAlert, setNewAlert] = useState({
    title: '',
    description: '',
    type: 'fire',
    priority: 'high',
    location: '',
    department: 'emergency',
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }

    const user = JSON.parse(storedUser);
    if (user.role !== "admin" && user.role !== "emergency_operator") {
      router.push("/citizen");
      return;
    }

    fetchAlerts();
    // Auto-refresh every 10 seconds
    const interval = setInterval(fetchAlerts, 10000);
    return () => clearInterval(interval);
  }, [router]);

  async function fetchAlerts() {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/emergency/alerts", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch alerts");
      }

      const data = await response.json();
      setAlerts(data);
    } catch (error) {
      console.error("Error fetching alerts:", error);
    } finally {
      setLoading(false);
    }
  }

  async function createAlert(e: React.FormEvent) {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/emergency/alerts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newAlert),
      });

      if (!response.ok) {
        throw new Error("Failed to create alert");
      }

      setShowForm(false);
      setNewAlert({
        title: '',
        description: '',
        type: 'fire',
        priority: 'high',
        location: '',
        department: 'emergency',
      });
      await fetchAlerts();
    } catch (error) {
      console.error("Error creating alert:", error);
      alert("Failed to create emergency alert");
    }
  }

  async function resolveAlert(alertId: string) {
    if (!confirm("Mark this alert as resolved?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/emergency/alerts/${alertId}/resolve`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to resolve alert");
      }

      await fetchAlerts();
    } catch (error) {
      console.error("Error resolving alert:", error);
      alert("Failed to resolve alert");
    }
  }

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      high: 'bg-red-600 animate-pulse',
      medium: 'bg-yellow-600',
      low: 'bg-blue-600',
    };
    return colors[priority] || 'bg-gray-600';
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      active: 'bg-red-600 animate-pulse',
      resolved: 'bg-green-600',
      cancelled: 'bg-gray-600',
    };
    return colors[status] || 'bg-gray-600';
  };

  const activeAlerts = alerts.filter(a => a.status === 'active');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading emergency dashboard...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">🚨 Emergency Dashboard</h1>
            <p className="text-slate-400 mt-1">
              Manage city-wide emergency alerts and responses
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition"
            >
              🚨 New Emergency Alert
            </button>
            <Link
              href="/admin"
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition"
            >
              ← Back
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-800 p-6 rounded-2xl border border-red-600/30">
            <p className="text-sm text-slate-400">Active Emergencies</p>
            <p className="text-3xl font-bold text-red-400">{activeAlerts.length}</p>
          </div>
          <div className="bg-slate-800 p-6 rounded-2xl">
            <p className="text-sm text-slate-400">Total Alerts Today</p>
            <p className="text-3xl font-bold text-blue-400">
              {alerts.filter(a => new Date(a.createdAt).toDateString() === new Date().toDateString()).length}
            </p>
          </div>
          <div className="bg-slate-800 p-6 rounded-2xl">
            <p className="text-sm text-slate-400">Resolved Today</p>
            <p className="text-3xl font-bold text-green-400">
              {alerts.filter(a => 
                a.status === 'resolved' && 
                new Date(a.resolvedAt || a.createdAt).toDateString() === new Date().toDateString()
              ).length}
            </p>
          </div>
        </div>

        {/* Active Alerts */}
        {activeAlerts.length > 0 && (
          <div className="bg-red-600/10 border border-red-600/30 rounded-2xl p-6 mb-8">
            <h2 className="text-lg font-semibold text-red-400 mb-4">🔴 Active Emergencies</h2>
            <div className="space-y-3">
              {activeAlerts.map((alert) => (
                <div key={alert._id} className="bg-slate-800 p-4 rounded-xl border border-red-600/20">
                  <div className="flex flex-col md:flex-row justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className={`px-2 py-1 rounded text-xs ${getPriorityColor(alert.priority)}`}>
                          {alert.priority.toUpperCase()}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs ${getStatusBadge(alert.status)}`}>
                          {alert.status.toUpperCase()}
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(alert.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold">{alert.title}</h3>
                      <p className="text-slate-300 text-sm">{alert.description}</p>
                      <p className="text-sm text-slate-400 mt-1">📍 {alert.location}</p>
                      <p className="text-sm text-slate-400">
                        Department: {DEPARTMENTS.find(d => d.slug === alert.department)?.name || alert.department}
                      </p>
                    </div>
                    <div className="flex items-start gap-2">
                      <button
                        onClick={() => resolveAlert(alert._id)}
                        className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded-lg text-sm transition"
                      >
                        ✓ Resolve
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Alerts List */}
        <div className="bg-slate-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-4">📋 All Emergency Alerts</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left py-3 px-4 text-sm text-slate-400">Type</th>
                  <th className="text-left py-3 px-4 text-sm text-slate-400">Title</th>
                  <th className="text-left py-3 px-4 text-sm text-slate-400">Status</th>
                  <th className="text-left py-3 px-4 text-sm text-slate-400">Priority</th>
                  <th className="text-left py-3 px-4 text-sm text-slate-400">Location</th>
                  <th className="text-left py-3 px-4 text-sm text-slate-400">Time</th>
                  <th className="text-left py-3 px-4 text-sm text-slate-400">Action</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((alert) => (
                  <tr key={alert._id} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                    <td className="py-3 px-4">
                      <span className="text-sm">
                        {ALERT_TYPES.find(t => t.value === alert.type)?.label || alert.type}
                      </span>
                    </td>
                    <td className="py-3 px-4">{alert.title}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs ${getStatusBadge(alert.status)}`}>
                        {alert.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs ${getPriorityColor(alert.priority)}`}>
                        {alert.priority}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-300">{alert.location}</td>
                    <td className="py-3 px-4 text-sm text-slate-400">
                      {new Date(alert.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      {alert.status === 'active' && (
                        <button
                          onClick={() => resolveAlert(alert._id)}
                          className="text-sm text-green-400 hover:text-green-300"
                        >
                          Resolve
                        </button>
                      )}
                      {alert.status === 'resolved' && (
                        <span className="text-sm text-slate-400">✓ Done</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* New Alert Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4 text-red-400">🚨 New Emergency Alert</h2>
            <form onSubmit={createAlert} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Alert Type</label>
                <select
                  value={newAlert.type}
                  onChange={(e) => setNewAlert({ ...newAlert, type: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600"
                  required
                >
                  {ALERT_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Priority</label>
                <select
                  value={newAlert.priority}
                  onChange={(e) => setNewAlert({ ...newAlert, priority: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600"
                  required
                >
                  <option value="high">🔴 High</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="low">🟢 Low</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Department</label>
                <select
                  value={newAlert.department}
                  onChange={(e) => setNewAlert({ ...newAlert, department: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600"
                  required
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept.slug} value={dept.slug}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  type="text"
                  value={newAlert.title}
                  onChange={(e) => setNewAlert({ ...newAlert, title: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600"
                  placeholder="e.g., Fire in Gulberg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={newAlert.description}
                  onChange={(e) => setNewAlert({ ...newAlert, description: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 h-24"
                  placeholder="Detailed description of the emergency"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Location</label>
                <input
                  type="text"
                  value={newAlert.location}
                  onChange={(e) => setNewAlert({ ...newAlert, location: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600"
                  placeholder="e.g., Gulberg, Lahore"
                  required
                />
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition"
                >
                  🚨 Send Alert
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 px-4 py-2 bg-slate-600 hover:bg-slate-700 rounded-lg transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}