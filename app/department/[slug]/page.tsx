"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type DepartmentData = {
  name: string;
  status: string;
  stats: {
    total: number;
    resolved: number;
    pending: number;
    inProgress: number;
  };
  recentComplaints: any[];
};

export default function DepartmentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [data, setData] = useState<DepartmentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const departmentSlug = params.slug as string;

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }

    fetchDepartmentData();
  }, [departmentSlug]);

  async function fetchDepartmentData() {
    try {
      const token = localStorage.getItem("token");
      
      if (!token) {
        setError("Please login again");
        setLoading(false);
        return;
      }

      // ✅ CORRECT: /api/departments/ with token
      const response = await fetch(`/api/departments/${departmentSlug}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setData(data);
      } else {
        setError(`Failed to load department (Status: ${response.status})`);
      }
    } catch (error) {
      console.error("Error fetching department data:", error);
      setError("Failed to load department details");
    } finally {
      setLoading(false);
    }
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'Operational': 'text-green-400',
      'Stable': 'text-blue-400',
      'Monitoring': 'text-yellow-400',
      'Alert': 'text-red-400',
      'Emergency': 'text-red-400 animate-pulse',
    };
    return colors[status] || 'text-gray-400';
  };

  const getComplaintStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'Resolved': 'bg-green-600',
      'In Progress': 'bg-yellow-600',
      'Submitted': 'bg-blue-600',
      'Under Review': 'bg-purple-600',
    };
    return colors[status] || 'bg-gray-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-slate-400">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-red-400">Department not found</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <Link href="/department" className="text-blue-400 hover:text-blue-300 text-sm">
              ← Back to Departments
            </Link>
            <h1 className="text-3xl font-bold mt-2">{data.name}</h1>
            <p className="text-slate-400">
              Status: <span className={getStatusColor(data.status)}>{data.status}</span>
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-slate-800 p-6 rounded-2xl">
            <p className="text-slate-400 text-sm">Total Complaints</p>
            <p className="text-2xl font-bold text-blue-400">{data.stats.total}</p>
          </div>
          <div className="bg-slate-800 p-6 rounded-2xl">
            <p className="text-slate-400 text-sm">Resolved</p>
            <p className="text-2xl font-bold text-green-400">{data.stats.resolved}</p>
          </div>
          <div className="bg-slate-800 p-6 rounded-2xl">
            <p className="text-slate-400 text-sm">In Progress</p>
            <p className="text-2xl font-bold text-yellow-400">{data.stats.inProgress}</p>
          </div>
          <div className="bg-slate-800 p-6 rounded-2xl">
            <p className="text-slate-400 text-sm">Pending</p>
            <p className="text-2xl font-bold text-orange-400">{data.stats.pending}</p>
          </div>
        </div>

        {/* Recent Complaints */}
        <div className="bg-slate-800 p-6 rounded-2xl">
          <h2 className="text-xl font-semibold mb-4">Recent Complaints</h2>
          {data.recentComplaints?.length > 0 ? (
            <div className="space-y-3">
              {data.recentComplaints.map((complaint: any) => (
                <div key={complaint._id} className="border-b border-slate-700 pb-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-slate-300">{complaint.category}</p>
                      <p className="text-sm text-slate-500">{complaint.description?.slice(0, 100)}...</p>
                      <p className="text-xs text-slate-600 mt-1">
                        📍 {complaint.location}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${getComplaintStatusColor(complaint.status)}`}>
                      {complaint.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400">No complaints for this department</p>
          )}
        </div>
      </div>
    </main>
  );
}