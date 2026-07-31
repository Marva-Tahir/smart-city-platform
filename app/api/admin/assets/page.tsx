"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Asset = {
  _id: string;
  name: string;
  type: string;
  category: string;
  location: string;
  coordinates: { lat: number; lng: number };
  department: string;
  status: string;
  condition: string;
  health: number;
  installedDate: string;
  lifespan: number;
  manufacturer: string;
  model: string;
  serialNumber: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

const ASSET_TYPES = [
  { value: 'road', label: '🛣️ Road' },
  { value: 'street_light', label: '💡 Street Light' },
  { value: 'park', label: '🌳 Park' },
  { value: 'building', label: '🏗️ Building' },
  { value: 'vehicle', label: '🚗 Vehicle' },
  { value: 'water_pipeline', label: '💧 Water Pipeline' },
  { value: 'utility_equipment', label: '⚡ Utility Equipment' },
];

const CONDITIONS = ['Excellent', 'Good', 'Fair', 'Poor', 'Critical'];
const STATUSES = ['Operational', 'Maintenance', 'Repair', 'Out of Service'];

export default function AdminAssetsPage() {
  const router = useRouter();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    category: '',
    location: '',
    coordinates: { lat: 0, lng: 0 },
    department: 'general',
    condition: 'Good',
    status: 'Operational',
    installedDate: '',
    lifespan: 10,
    manufacturer: '',
    model: '',
    serialNumber: '',
    notes: '',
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

    fetchAssets();
  }, [router]);

  async function fetchAssets() {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin/assets", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch assets");
      }

      const data = await response.json();
      setAssets(data);
    } catch (error) {
      console.error("Error fetching assets:", error);
      setError("Failed to load assets");
    } finally {
      setLoading(false);
    }
  }

  async function createAsset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin/assets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to create asset");
      }

      setSuccess("✅ Asset created successfully!");
      setShowForm(false);
      resetForm();
      await fetchAssets();
    } catch (error) {
      console.error("Error creating asset:", error);
      setError("Failed to create asset");
    }
  }

  async function updateAsset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/admin/assets/${editingAsset?._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to update asset");
      }

      setSuccess("✅ Asset updated successfully!");
      setEditingAsset(null);
      resetForm();
      await fetchAssets();
    } catch (error) {
      console.error("Error updating asset:", error);
      setError("Failed to update asset");
    }
  }

  async function deleteAsset(assetId: string) {
    if (!confirm("Are you sure you want to delete this asset?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/admin/assets/${assetId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete asset");
      }

      setSuccess("✅ Asset deleted successfully!");
      await fetchAssets();
    } catch (error) {
      console.error("Error deleting asset:", error);
      setError("Failed to delete asset");
    }
  }

  function resetForm() {
    setFormData({
      name: '',
      type: '',
      category: '',
      location: '',
      coordinates: { lat: 0, lng: 0 },
      department: 'general',
      condition: 'Good',
      status: 'Operational',
      installedDate: '',
      lifespan: 10,
      manufacturer: '',
      model: '',
      serialNumber: '',
      notes: '',
    });
  }

  function editAsset(asset: Asset) {
    setEditingAsset(asset);
    setFormData({
      name: asset.name,
      type: asset.type,
      category: asset.category,
      location: asset.location,
      coordinates: asset.coordinates || { lat: 0, lng: 0 },
      department: asset.department,
      condition: asset.condition,
      status: asset.status,
      installedDate: asset.installedDate ? new Date(asset.installedDate).toISOString().split('T')[0] : '',
      lifespan: asset.lifespan,
      manufacturer: asset.manufacturer || '',
      model: asset.model || '',
      serialNumber: asset.serialNumber || '',
      notes: asset.notes || '',
    });
    setShowForm(true);
  }

  const getConditionColor = (condition: string) => {
    const colors: Record<string, string> = {
      'Excellent': 'bg-green-600',
      'Good': 'bg-blue-600',
      'Fair': 'bg-yellow-600',
      'Poor': 'bg-orange-600',
      'Critical': 'bg-red-600',
    };
    return colors[condition] || 'bg-gray-600';
  };

  const getHealthColor = (health: number) => {
    if (health >= 80) return 'text-green-400';
    if (health >= 60) return 'text-yellow-400';
    if (health >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading assets...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">🏗️ Asset Management</h1>
            <p className="text-slate-400 mt-1">
              Track and manage city assets
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/admin"
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition"
            >
              ← Back
            </Link>
            <button
              onClick={() => {
                setEditingAsset(null);
                resetForm();
                setShowForm(!showForm);
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition"
            >
              + Add Asset
            </button>
          </div>
        </div>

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

        {/* Form */}
        {showForm && (
          <div className="bg-slate-800 rounded-2xl p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">
              {editingAsset ? 'Edit Asset' : 'New Asset'}
            </h2>
            <form onSubmit={editingAsset ? updateAsset : createAsset} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Asset Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Type *</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
                  required
                >
                  <option value="">Select Type</option>
                  {ASSET_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => {
                    const category = e.target.value;
                    setFormData({ ...formData, category });
                  }}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
                  required
                >
                  <option value="">Select Category</option>
                  <option value="infrastructure">Infrastructure</option>
                  <option value="transportation">Transportation</option>
                  <option value="utilities">Utilities</option>
                  <option value="public_space">Public Space</option>
                  <option value="equipment">Equipment</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Location *</label>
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
                <label className="block text-sm font-medium text-slate-400 mb-1">Department</label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
                >
                  <option value="health">Health</option>
                  <option value="education">Education</option>
                  <option value="transport">Transport</option>
                  <option value="water">Water</option>
                  <option value="electricity">Electricity</option>
                  <option value="municipal">Municipal</option>
                  <option value="emergency">Emergency</option>
                  <option value="general">General</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Condition</label>
                <select
                  value={formData.condition}
                  onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
                >
                  {CONDITIONS.map((condition) => (
                    <option key={condition} value={condition}>{condition}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Installed Date</label>
                <input
                  type="date"
                  value={formData.installedDate}
                  onChange={(e) => setFormData({ ...formData, installedDate: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Lifespan (years)</label>
                <input
                  type="number"
                  value={formData.lifespan}
                  onChange={(e) => setFormData({ ...formData, lifespan: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-400 mb-1">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white h-20"
                />
              </div>
              <div className="md:col-span-2 flex gap-3">
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition"
                >
                  {editingAsset ? 'Update Asset' : 'Create Asset'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingAsset(null);
                    resetForm();
                  }}
                  className="px-6 py-2 bg-slate-600 hover:bg-slate-700 rounded-lg transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Assets Table */}
        <div className="bg-slate-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-4">
            City Assets ({assets.length})
          </h2>

          {assets.length === 0 ? (
            <p className="text-slate-400 text-center py-8">No assets added yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="text-left py-3 px-4 text-sm text-slate-400">Name</th>
                    <th className="text-left py-3 px-4 text-sm text-slate-400">Type</th>
                    <th className="text-left py-3 px-4 text-sm text-slate-400">Location</th>
                    <th className="text-left py-3 px-4 text-sm text-slate-400">Condition</th>
                    <th className="text-left py-3 px-4 text-sm text-slate-400">Health</th>
                    <th className="text-left py-3 px-4 text-sm text-slate-400">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map((asset) => (
                    <tr key={asset._id} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                      <td className="py-3 px-4 font-medium">{asset.name}</td>
                      <td className="py-3 px-4 text-sm text-slate-300">
                        {ASSET_TYPES.find(t => t.value === asset.type)?.label || asset.type}
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-300">{asset.location}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs ${getConditionColor(asset.condition)}`}>
                          {asset.condition}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`font-semibold ${getHealthColor(asset.health)}`}>
                          {asset.health}%
                        </span>
                        <div className="w-20 h-1.5 bg-slate-700 rounded-full overflow-hidden mt-1">
                          <div 
                            className={`h-full rounded-full ${
                              asset.health >= 80 ? 'bg-green-500' :
                              asset.health >= 60 ? 'bg-yellow-500' :
                              asset.health >= 40 ? 'bg-orange-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${asset.health}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => editAsset(asset)}
                            className="text-sm text-blue-400 hover:text-blue-300"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteAsset(asset._id)}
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
          )}
        </div>
      </div>
    </main>
  );
}