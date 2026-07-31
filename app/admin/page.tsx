"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Complaint = {
  _id: string;
  category: string;
  description: string;
  location: string;
  status: string;
  createdAt: string;
};

type Stats = {
  totalCitizens: number;
  totalComplaints: number;
  totalAppointments: number;
  totalPayments: number;
  totalDepartments: number;
};

export default function AdminPage() {
  const router = useRouter();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [activeTab, setActiveTab] = useState<'complaints' | 'overview'>('overview');

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }

    const user = JSON.parse(storedUser);
    if (user.role !== "admin") {
      router.push("/citizen");
      return;
    }

    fetchData();
  }, [router]);

  async function fetchData() {
    try {
      const token = localStorage.getItem("token");
      
      const complaintsRes = await fetch("/api/complaints", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const complaintsData = await complaintsRes.json();
      setComplaints(complaintsData);

      const statsRes = await fetch("/api/admin/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const statsData = await statsRes.json();
      setStats(statsData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(complaintId: string, newStatus: string) {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/complaints/${complaintId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error(data.message);
        return;
      }

      setComplaints((previousComplaints) =>
        previousComplaints.map((complaint) =>
          complaint._id === complaintId
            ? data.complaint
            : complaint
        )
      );
    } catch (error) {
      console.error("Error updating complaint status:", error);
    }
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

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold">Admin Dashboard</h1>
            <p className="mt-2 text-slate-400">
              Manage city operations, complaints, and users
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/users"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition flex items-center gap-2"
            >
              👥 Manage Users
            </Link>
            <Link
              href="/admin/departments"
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition flex items-center gap-2"
            >
              🏛️ Departments
            </Link>
            {/* ✅ ADDED: Assets Link */}
            <Link
              href="/admin/assets"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg transition flex items-center gap-2"
            >
              🏗️ Assets
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-slate-800 p-4 rounded-xl">
              <p className="text-sm text-slate-400">Citizens</p>
              <p className="text-2xl font-bold text-blue-400">
                {stats.totalCitizens?.toLocaleString() || 0}
              </p>
            </div>
            <div className="bg-slate-800 p-4 rounded-xl">
              <p className="text-sm text-slate-400">Complaints</p>
              <p className="text-2xl font-bold text-yellow-400">
                {stats.totalComplaints?.toLocaleString() || 0}
              </p>
            </div>
            <div className="bg-slate-800 p-4 rounded-xl">
              <p className="text-sm text-slate-400">Appointments</p>
              <p className="text-2xl font-bold text-green-400">
                {stats.totalAppointments?.toLocaleString() || 0}
              </p>
            </div>
            <div className="bg-slate-800 p-4 rounded-xl">
              <p className="text-sm text-slate-400">Payments</p>
              <p className="text-2xl font-bold text-purple-400">
                {stats.totalPayments?.toLocaleString() || 0}
              </p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-lg transition ${
              activeTab === 'overview'
                ? 'bg-blue-600'
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            📊 Overview
          </button>
          <button
            onClick={() => setActiveTab('complaints')}
            className={`px-4 py-2 rounded-lg transition ${
              activeTab === 'complaints'
                ? 'bg-blue-600'
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            📋 Complaints ({complaints.length})
          </button>
        </div>

        {/* Content */}
        {activeTab === 'overview' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Actions */}
            <div className="bg-slate-800 p-6 rounded-2xl">
              <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Link
                  href="/admin/users"
                  className="block w-full text-left px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg transition"
                >
                  👥 Manage Users
                </Link>
                <Link
                  href="/admin/departments"
                  className="block w-full text-left px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg transition"
                >
                  🏛️ Manage Departments
                </Link>
                {/* ✅ ADDED: Assets Link */}
                <Link
                  href="/admin/assets"
                  className="block w-full text-left px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg transition"
                >
                  🏗️ Manage Assets
                </Link>
                <Link
                  href="/admin/analytics"
                  className="block w-full text-left px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg transition"
                >
                  📊 View Analytics
                </Link>
                <Link
                  href="/admin/reports"
                  className="block w-full text-left px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg transition"
                >
                  📄 Generate Reports
                </Link>
                <Link
                  href="/gis"
                  className="block w-full text-left px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg transition"
                >
                  🗺️ GIS Dashboard
                </Link>
                <Link
                  href="/admin/emergency"
                  className="block w-full text-left px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg transition"
                >
                  🚨 Emergency Alerts
                </Link>
              </div>
            </div>

            {/* System Status */}
            <div className="bg-slate-800 p-6 rounded-2xl">
              <h2 className="text-xl font-semibold mb-4">System Status</h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Departments</span>
                  <span className="text-green-400">7 Active</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Users</span>
                  <span className="text-blue-400">
                    {stats?.totalCitizens || 0} Registered
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Pending Complaints</span>
                  <span className="text-yellow-400">
                    {complaints.filter(c => c.status !== 'Resolved').length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">System Health</span>
                  <span className="text-green-400">✅ Operational</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          // Complaints List
          <div className="space-y-4">
            {complaints.length === 0 ? (
              <p className="text-slate-400">No complaints found.</p>
            ) : (
              complaints.map((complaint) => (
                <div
                  key={complaint._id}
                  className="rounded-xl bg-slate-800 p-6"
                >
                  <div className="flex flex-col justify-between gap-4 md:flex-row">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-2 py-1 rounded text-xs ${getStatusColor(complaint.status)}`}>
                          {complaint.status}
                        </span>
                        <span className="text-xs text-slate-500">
                          ID: {complaint._id.slice(-8)}
                        </span>
                      </div>

                      <h2 className="text-xl font-semibold">
                        {complaint.category}
                      </h2>

                      <p className="mt-2 text-slate-300">
                        {complaint.description}
                      </p>

                      <p className="mt-2 text-sm text-slate-400">
                        📍 {complaint.location}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Submitted: {new Date(complaint.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-start">
                      <select
                        value={complaint.status}
                        onChange={(event) =>
                          updateStatus(complaint._id, event.target.value)
                        }
                        className="rounded-lg border border-slate-600 bg-slate-700 px-4 py-2 text-sm text-white outline-none focus:border-blue-500"
                      >
                        <option value="Submitted">Submitted</option>
                        <option value="Under Review">Under Review</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </main>
  );
}