"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type User = {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: string;
  department: string;
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
  phone?: string;
};

type Complaint = {
  _id: string;
  category: string;
  description: string;
  location: string;
  status: string;
  createdAt: string;
  user: string;
};

const DEPARTMENTS = [
  { slug: 'health', name: 'Health Department' },
  { slug: 'education', name: 'Education Department' },
  { slug: 'municipal', name: 'Municipal Services' },
  { slug: 'transport', name: 'Transport Department' },
  { slug: 'water', name: 'Water Authority' },
  { slug: 'electricity', name: 'Electricity Authority' },
  { slug: 'emergency', name: 'Emergency Services' },
];

const ROLES = [
  { value: 'citizen', label: 'Citizen' },
  { value: 'department_head', label: 'Department Head' },
  { value: 'emergency_operator', label: 'Emergency Operator' },
  { value: 'admin', label: 'Admin' },
];

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<'users' | 'complaints'>('users');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newHead, setNewHead] = useState({
    name: "",
    email: "",
    password: "",
    department: "",
  });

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
      
      // Fetch users
      const usersRes = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData);
      }

      // Fetch complaints
      const complaintsRes = await fetch("/api/complaints", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (complaintsRes.ok) {
        const complaintsData = await complaintsRes.json();
        setComplaints(complaintsData);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Failed to load data");
    } finally {
      setLoading(false);
    }
  }

  async function updateUser(userId: string, updates: Partial<User>) {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error("Failed to update user");
      }

      await fetchData();
    } catch (error) {
      console.error("Error updating user:", error);
      alert("Failed to update user");
    }
  }

  async function updateComplaintStatus(complaintId: string, newStatus: string) {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/complaints/${complaintId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Failed to update complaint");
      }

      await fetchData();
    } catch (error) {
      console.error("Error updating complaint:", error);
      alert("Failed to update complaint");
    }
  }

  async function deleteUser(userId: string) {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error("Failed to delete user");
      }

      await fetchData();
    } catch (error) {
      console.error("Error deleting user:", error);
      alert("Failed to delete user");
    }
  }

  async function createDepartmentHead(e: React.FormEvent) {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin/department-head", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newHead),
      });

      if (!response.ok) {
        throw new Error("Failed to create department head");
      }

      setShowAddModal(false);
      setNewHead({ name: "", email: "", password: "", department: "" });
      await fetchData();
    } catch (error) {
      console.error("Error creating department head:", error);
      alert("Failed to create department head");
    }
  }

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      admin: "bg-purple-600",
      department_head: "bg-blue-600",
      citizen: "bg-green-600",
      emergency_operator: "bg-red-600",
    };
    return colors[role] || "bg-gray-600";
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      'Submitted': 'bg-yellow-600',
      'Under Review': 'bg-blue-600',
      'In Progress': 'bg-orange-600',
      'Resolved': 'bg-green-600',
    };
    return colors[status] || 'bg-gray-600';
  };

  const getDepartmentName = (slug: string) => {
    const dept = DEPARTMENTS.find(d => d.slug === slug);
    return dept ? dept.name : slug;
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
      <div className="mx-auto max-w-7xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">User & Complaint Management</h1>
            <p className="text-slate-400 mt-1">
              Manage users and review citizen complaints
            </p>
          </div>
          <Link
            href="/admin"
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition"
          >
            ← Back to Dashboard
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-lg transition ${
              activeTab === 'users'
                ? 'bg-blue-600'
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            👥 Users ({users.length})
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

        {error && (
          <div className="bg-red-600/20 border border-red-600 rounded-lg p-4 mb-6 text-red-400">
            {error}
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <>
            <div className="flex justify-end mb-4">
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition"
              >
                + Add Department Head
              </button>
            </div>

            <div className="bg-slate-800 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="text-left py-4 px-6 text-sm font-medium text-slate-400">Name</th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-slate-400">Email</th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-slate-400">Role</th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-slate-400">Department</th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-slate-400">Status</th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-slate-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user._id || user.id} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                        <td className="py-4 px-6">{user.name}</td>
                        <td className="py-4 px-6 text-slate-300">{user.email}</td>
                        <td className="py-4 px-6">
                          <span className={`px-2 py-1 rounded text-xs ${getRoleBadge(user.role)}`}>
                            {user.role.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-slate-300">
                          {getDepartmentName(user.department)}
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-2 py-1 rounded text-xs ${user.isActive ? 'bg-green-600' : 'bg-red-600'}`}>
                            {user.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex gap-2 flex-wrap">
                            <button
                              onClick={() => updateUser(user._id || user.id!, { isActive: !user.isActive })}
                              className="text-sm text-blue-400 hover:text-blue-300"
                            >
                              {user.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            <select
                              value={user.role}
                              onChange={(e) => updateUser(user._id || user.id!, { role: e.target.value })}
                              className="bg-slate-700 text-xs rounded px-2 py-1 border border-slate-600"
                            >
                              {ROLES.map((role) => (
                                <option key={role.value} value={role.value}>
                                  {role.label}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => deleteUser(user._id || user.id!)}
                              className="text-sm text-red-400 hover:text-red-300"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* COMPLAINTS TAB */}
        {activeTab === 'complaints' && (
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
                        <span className={`px-2 py-1 rounded text-xs ${getStatusBadge(complaint.status)}`}>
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
                          updateComplaintStatus(complaint._id, event.target.value)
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

      {/* Add Department Head Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-2xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Add Department Head</h2>
            <form onSubmit={createDepartmentHead} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  value={newHead.name}
                  onChange={(e) => setNewHead({ ...newHead, name: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={newHead.email}
                  onChange={(e) => setNewHead({ ...newHead, email: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <input
                  type="password"
                  value={newHead.password}
                  onChange={(e) => setNewHead({ ...newHead, password: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Department</label>
                <select
                  value={newHead.department}
                  onChange={(e) => setNewHead({ ...newHead, department: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600"
                  required
                >
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept.slug} value={dept.slug}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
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