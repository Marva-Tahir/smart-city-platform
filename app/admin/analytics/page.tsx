"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Pie, Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

type AnalyticsData = {
  totalComplaints: number;
  resolvedComplaints: number;
  pendingComplaints: number;
  inProgressComplaints: number;
  resolutionRate: number;
  avgResponseTime: string;
  complaintsByDepartment: Record<string, number>;
  complaintsByStatus: Record<string, number>;
  complaintsByMonth: any[];
  departmentPerformance: {
    department: string;
    total: number;
    resolved: number;
    rate: number;
  }[];
  slaCompliance: {
    total: number;
    breached: number;
    complianceRate: number;
  };
  citizenSatisfaction: {
    averageRating: number;
    totalRatings: number;
  };
  assetHealth?: {
    totalAssets: number;
    excellent: number;
    good: number;
    fair: number;
    poor: number;
    critical: number;
    averageHealth: number;
  };
};

const departmentNames: Record<string, string> = {
  health: 'Health',
  education: 'Education',
  transport: 'Transport',
  water: 'Water',
  electricity: 'Electricity',
  municipal: 'Municipal',
  emergency: 'Emergency',
};

export default function AnalyticsPage() {
  const router = useRouter();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    console.log("🔍 Stored user:", storedUser);
    
    if (!storedUser) {
      router.push("/login");
      return;
    }

    try {
      const user = JSON.parse(storedUser);
      console.log("🔍 Parsed user:", user);
      console.log("🔍 User role:", user.role);
      
      if (user.role?.toLowerCase() !== "admin") {
        console.log("❌ Not admin, redirecting to citizen");
        router.push("/citizen");
        return;
      }
      
      console.log("✅ Admin confirmed, fetching analytics");
      fetchAnalytics();
    } catch (error) {
      console.error("Error parsing user:", error);
      router.push("/login");
    }
  }, [router]);

  async function fetchAnalytics() {
    try {
      const token = localStorage.getItem("token");
      console.log("🔍 Token:", token);
      
      const response = await fetch("/api/admin/analytics", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("🔍 Response status:", response.status);

      if (!response.ok) {
        throw new Error("Failed to fetch analytics");
      }

      const analyticsData = await response.json();
      console.log("✅ Analytics data:", analyticsData);
      setData(analyticsData);
    } catch (error) {
      console.error("❌ Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading analytics...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-red-400 text-xl">Failed to load analytics</div>
      </div>
    );
  }

  // Prepare chart data
  const statusColors = {
    'Submitted': '#eab308',
    'Under Review': '#3b82f6',
    'In Progress': '#f97316',
    'Resolved': '#22c55e',
  };

  const statusChartData = {
    labels: Object.keys(data.complaintsByStatus),
    datasets: [
      {
        label: 'Complaints by Status',
        data: Object.values(data.complaintsByStatus),
        backgroundColor: Object.keys(data.complaintsByStatus).map(
          status => statusColors[status as keyof typeof statusColors] || '#6b7280'
        ),
      },
    ],
  };

  const departmentChartData = {
    labels: Object.keys(data.complaintsByDepartment).map(
      dept => departmentNames[dept] || dept
    ),
    datasets: [
      {
        label: 'Complaints by Department',
        data: Object.values(data.complaintsByDepartment),
        backgroundColor: [
          '#3b82f6', '#22c55e', '#eab308', '#f97316',
          '#8b5cf6', '#ec4899', '#14b8a6',
        ],
      },
    ],
  };

  const departmentPerformanceData = {
    labels: data.departmentPerformance.map(
      d => departmentNames[d.department] || d.department
    ),
    datasets: [
      {
        label: 'Resolution Rate (%)',
        data: data.departmentPerformance.map(d => d.rate),
        backgroundColor: data.departmentPerformance.map(d =>
          d.rate >= 80 ? '#22c55e' :
          d.rate >= 50 ? '#eab308' : '#ef4444'
        ),
      },
    ],
  };

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthData = data.complaintsByMonth || [];
  const trendData = {
    labels: monthData.map((d: any) => months[d._id - 1] || ''),
    datasets: [
      {
        label: 'Complaints',
        data: monthData.map((d: any) => d.count),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  // SLA Compliance rating
  const getSLAStatus = (rate: number) => {
    if (rate >= 90) return { text: '✅ Excellent', color: 'text-green-400' };
    if (rate >= 70) return { text: '⚠️ Good', color: 'text-yellow-400' };
    return { text: '🔴 Needs Improvement', color: 'text-red-400' };
  };

  const slaStatus = getSLAStatus(data.slaCompliance?.complianceRate || 0);

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">📊 Analytics Dashboard</h1>
            <p className="text-slate-400 mt-1">
              City-wide performance metrics and trends
            </p>
          </div>
          <Link
            href="/admin"
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition"
          >
            ← Back to Dashboard
          </Link>
        </div>

        {/* Key Metrics - Updated with SLA, Satisfaction, and Asset Health */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-slate-800 p-6 rounded-2xl">
            <p className="text-sm text-slate-400">Total Complaints</p>
            <p className="text-3xl font-bold text-blue-400">
              {data.totalComplaints.toLocaleString()}
            </p>
          </div>
          <div className="bg-slate-800 p-6 rounded-2xl">
            <p className="text-sm text-slate-400">Resolution Rate</p>
            <p className="text-3xl font-bold text-green-400">
              {data.resolutionRate}%
            </p>
          </div>
          <div className="bg-slate-800 p-6 rounded-2xl">
            <p className="text-sm text-slate-400">SLA Compliance</p>
            <p className={`text-3xl font-bold ${
              data.slaCompliance?.complianceRate >= 90 ? 'text-green-400' :
              data.slaCompliance?.complianceRate >= 70 ? 'text-yellow-400' : 'text-red-400'
            }`}>
              {data.slaCompliance?.complianceRate || 0}%
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {data.slaCompliance?.breached || 0} breached out of {data.slaCompliance?.total || 0}
            </p>
          </div>
          <div className="bg-slate-800 p-6 rounded-2xl">
            <p className="text-sm text-slate-400">Citizen Satisfaction</p>
            <p className="text-3xl font-bold text-purple-400">
              ⭐ {data.citizenSatisfaction?.averageRating || 0}/5
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {data.citizenSatisfaction?.totalRatings || 0} ratings
            </p>
          </div>
          <div className="bg-slate-800 p-6 rounded-2xl">
            <p className="text-sm text-slate-400">Asset Health</p>
            <p className={`text-3xl font-bold ${
              (data.assetHealth?.averageHealth || 0) >= 80 ? 'text-emerald-400' :
              (data.assetHealth?.averageHealth || 0) >= 60 ? 'text-yellow-400' : 'text-red-400'
            }`}>
              {data.assetHealth?.averageHealth || 0}%
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {data.assetHealth?.totalAssets || 0} assets tracked
            </p>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Complaint Trends */}
          <div className="bg-slate-800 p-6 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4">📈 Complaint Trends</h2>
            <div className="h-64">
              <Line
                data={trendData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { labels: { color: '#94a3b8' } },
                  },
                  scales: {
                    y: { ticks: { color: '#94a3b8' } },
                    x: { ticks: { color: '#94a3b8' } },
                  },
                }}
              />
            </div>
          </div>

          {/* Status Distribution */}
          <div className="bg-slate-800 p-6 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4">🥧 Status Distribution</h2>
            <div className="h-64">
              <Doughnut
                data={statusChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: { color: '#94a3b8' },
                    },
                  },
                }}
              />
            </div>
          </div>

          {/* Department Performance */}
          <div className="bg-slate-800 p-6 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4">📊 Department Performance</h2>
            <div className="h-64">
              <Bar
                data={departmentPerformanceData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { labels: { color: '#94a3b8' } },
                  },
                  scales: {
                    y: {
                      ticks: { color: '#94a3b8' },
                      max: 100,
                    },
                    x: { ticks: { color: '#94a3b8' } },
                  },
                }}
              />
            </div>
          </div>

          {/* Complaints by Department */}
          <div className="bg-slate-800 p-6 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4">📋 Complaints by Department</h2>
            <div className="h-64">
              <Bar
                data={departmentChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { labels: { color: '#94a3b8' } },
                  },
                  scales: {
                    y: { ticks: { color: '#94a3b8' } },
                    x: { ticks: { color: '#94a3b8' } },
                  },
                }}
              />
            </div>
          </div>
        </div>

        {/* Asset Health Summary */}
        {data.assetHealth && (
          <div className="mt-8 bg-slate-800 p-6 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4">🏗️ Asset Health Summary</h2>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-400">{data.assetHealth.excellent || 0}</p>
                <p className="text-xs text-slate-400">Excellent</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-400">{data.assetHealth.good || 0}</p>
                <p className="text-xs text-slate-400">Good</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-yellow-400">{data.assetHealth.fair || 0}</p>
                <p className="text-xs text-slate-400">Fair</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-orange-400">{data.assetHealth.poor || 0}</p>
                <p className="text-xs text-slate-400">Poor</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-400">{data.assetHealth.critical || 0}</p>
                <p className="text-xs text-slate-400">Critical</p>
              </div>
              <div className="text-center border-l border-slate-700 pl-4">
                <p className="text-2xl font-bold text-emerald-400">{data.assetHealth.averageHealth || 0}%</p>
                <p className="text-xs text-slate-400">Average Health</p>
              </div>
            </div>
          </div>
        )}

        {/* SLA Compliance Details */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-800 p-6 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4">✅ SLA Compliance Details</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Total SLA Tracked</span>
                <span className="font-semibold">{data.slaCompliance?.total || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Breached SLA</span>
                <span className="font-semibold text-red-400">{data.slaCompliance?.breached || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Compliance Rate</span>
                <span className={`font-semibold ${
                  data.slaCompliance?.complianceRate >= 90 ? 'text-green-400' :
                  data.slaCompliance?.complianceRate >= 70 ? 'text-yellow-400' : 'text-red-400'
                }`}>
                  {data.slaCompliance?.complianceRate || 0}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Status</span>
                <span className={slaStatus.color}>{slaStatus.text}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-800 p-6 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4">⭐ Citizen Satisfaction Details</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Average Rating</span>
                <span className="text-2xl font-bold text-purple-400">
                  {data.citizenSatisfaction?.averageRating || 0}/5
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Total Ratings</span>
                <span className="font-semibold">{data.citizenSatisfaction?.totalRatings || 0}</span>
              </div>
              <div className="mt-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-400">Rating Distribution:</span>
                </div>
                <div className="flex items-center gap-1 mt-2">
                  {[5, 4, 3, 2, 1].map((star) => (
                    <div key={star} className="flex-1">
                      <div className="text-xs text-slate-500 text-center">{star}⭐</div>
                      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-purple-500 rounded-full"
                          style={{ width: '0%' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Department Performance Table */}
        <div className="mt-8 bg-slate-800 p-6 rounded-2xl">
          <h2 className="text-lg font-semibold mb-4">🏛️ Department Performance</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left py-3 px-4 text-sm text-slate-400">Department</th>
                  <th className="text-left py-3 px-4 text-sm text-slate-400">Total</th>
                  <th className="text-left py-3 px-4 text-sm text-slate-400">Resolved</th>
                  <th className="text-left py-3 px-4 text-sm text-slate-400">Rate</th>
                  <th className="text-left py-3 px-4 text-sm text-slate-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.departmentPerformance.map((dept) => (
                  <tr key={dept.department} className="border-b border-slate-700/50">
                    <td className="py-3 px-4 capitalize">{departmentNames[dept.department] || dept.department}</td>
                    <td className="py-3 px-4">{dept.total}</td>
                    <td className="py-3 px-4">{dept.resolved}</td>
                    <td className="py-3 px-4 font-semibold">
                      <span className={dept.rate >= 80 ? 'text-green-400' : dept.rate >= 50 ? 'text-yellow-400' : 'text-red-400'}>
                        {dept.rate}%
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs ${
                        dept.rate >= 80 ? 'bg-green-600' :
                        dept.rate >= 50 ? 'bg-yellow-600' : 'bg-red-600'
                      }`}>
                        {dept.rate >= 80 ? '✅ Good' : dept.rate >= 50 ? '⚡ Needs Work' : '🔴 Needs Attention'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pakistan-Specific Info */}
        <div className="mt-6 bg-blue-600/10 border border-blue-600/30 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-blue-400">🇵🇰 Pakistan Overview</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <div>
              <p className="text-sm text-slate-400">Active Complaints</p>
              <p className="text-xl font-bold text-yellow-400">
                {data.pendingComplaints + data.inProgressComplaints}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-400">City Coverage</p>
              <p className="text-xl font-bold text-blue-400">7 Cities</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Citizens Served</p>
              <p className="text-xl font-bold text-green-400">8M+</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Departments</p>
              <p className="text-xl font-bold text-purple-400">7</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}