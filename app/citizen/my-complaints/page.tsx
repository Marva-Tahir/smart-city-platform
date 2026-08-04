"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';

type Complaint = {
  _id: string;
  category: string;
  description: string;
  location: string;
  status?: string;
  createdAt: string;
};

export default function MyComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchComplaints() {
      try {
        setError("");

        const storedUser = localStorage.getItem("user");

        if (!storedUser) {
          setError("No logged-in user found.");
          setLoading(false);
          return;
        }

        const user = JSON.parse(storedUser);
        const token = localStorage.getItem("token");

        const response = await fetch(`/api/complaints/user/${user.id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.message || "Failed to load complaints.");
          return;
        }

        setComplaints(data);
      } catch (error) {
        console.error("Error fetching complaints:", error);
        setError("Failed to load your complaints.");
      } finally {
        setLoading(false);
      }
    }

    fetchComplaints();
  }, []);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'Resolved': 'bg-green-600',
      'Under Review': 'bg-amber-600',
      'In Progress': 'bg-purple-600',
      'Submitted': 'bg-blue-600',
    };
    return colors[status] || 'bg-blue-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading your complaints...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/citizen"
          className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition mb-4"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <h1 className="text-4xl font-bold">My Complaints</h1>
        <p className="mt-2 text-slate-400">
          Track the status of your submitted complaints.
        </p>

        {error ? (
          <p className="mt-8 text-red-400">{error}</p>
        ) : complaints.length === 0 ? (
          <div className="mt-8 text-center">
            <p className="text-slate-400 text-lg">No complaints found</p>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {complaints.map((complaint) => (
              <div
                key={complaint._id}
                className="rounded-xl bg-slate-800 p-6 border border-slate-700"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row">
                  <div>
                    <p className="text-sm text-slate-400">
                      ID: {complaint._id.slice(-8)}
                    </p>
                    <h2 className="mt-1 text-xl font-semibold">
                      {complaint.category}
                    </h2>
                    <p className="mt-2 text-slate-300">
                      {complaint.description}
                    </p>
                    <p className="mt-2 text-slate-400">
                      📍 {complaint.location}
                    </p>
                    <p className="mt-2 text-sm text-slate-500">
                      Submitted: {new Date(complaint.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 md:items-end">
                    <span
                      className={`rounded-full px-4 py-2 text-sm ${getStatusColor(complaint.status || 'Submitted')}`}
                    >
                      {complaint.status || "Submitted"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}