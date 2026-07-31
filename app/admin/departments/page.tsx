"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Department = {
  slug: string;
  name: string;
  category: string;
  status: string;
  stats: {
    total: number;
    resolved: number;
    pending: number;
    inProgress: number;
  };
};

export default function AdminDepartmentsPage() {
  const router = useRouter();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }

    try {
      const user = JSON.parse(storedUser);
      if (user.role !== "admin") {
        router.push("/citizen");
        return;
      }
    } catch {
      router.push("/login");
      return;
    }

    fetchDepartments();
  }, [router]);

  async function fetchDepartments() {
    try {
      const token = localStorage.getItem("token");
      
      if (!token) {
        setError("Please login again");
        setLoading(false);
        return;
      }

      const response = await fetch("/api/departments", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch departments: ${response.status}`);
      }

      const data = await response.json();
      console.log("📊 Departments data:", data); // Debug log
      setDepartments(data);
    } catch (error) {
      console.error("Error fetching departments:", error);
      setError("Failed to load departments");
    } finally {
      setLoading(false);
    }
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'Operational': 'bg-green-600',
      'Stable': 'bg-blue-600',
      'Monitoring': 'bg-yellow-600',
      'Alert': 'bg-red-600',
      'Emergency': 'bg-red-700 animate-pulse',
    };
    return colors[status] || 'bg-gray-600';
  };

  // Helper to get slug from department
  const getDepartmentSlug = (dept: Department) => {
    return dept.slug || dept.category || dept.name.toLowerCase().replace(/\s+/g, '');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading departments...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-red-400 text-xl">{error}</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Department Management</h1>
            <p className="text-slate-400 mt-1">
              View and manage all city departments
            </p>
          </div>
          <Link
            href="/admin"
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition"
          >
            ← Back to Dashboard
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((dept, index) => {
            const slug = getDepartmentSlug(dept);
            return (
              <div
                key={dept.slug || index}
                className="bg-slate-800 rounded-2xl p-6 border border-slate-700 hover:border-slate-500 transition"
              >
                <div className="flex justify-between items-start">
                  <h2 className="text-xl font-semibold">{dept.name}</h2>
                  <span className={`px-2 py-1 rounded text-xs ${getStatusColor(dept.status)}`}>
                    {dept.status}
                  </span>
                </div>
                
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div>
                    <p className="text-xs text-slate-400">Total</p>
                    <p className="text-lg font-semibold text-blue-400">
                      {dept.stats?.total || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Resolved</p>
                    <p className="text-lg font-semibold text-green-400">
                      {dept.stats?.resolved || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Pending</p>
                    <p className="text-lg font-semibold text-yellow-400">
                      {dept.stats?.pending || 0}
                    </p>
                  </div>
                </div>

                <Link
                  href={`/department/${slug}`}
                  className="mt-4 block text-center text-sm text-blue-400 hover:text-blue-300 transition"
                >
                  View Details →
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}