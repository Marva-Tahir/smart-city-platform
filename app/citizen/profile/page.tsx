"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUser, 
  faEnvelope, 
  faIdCard, 
  faCalendarAlt,
  faArrowLeft,
  faEdit,
  faBuilding,
  faPhone
} from '@fortawesome/free-solid-svg-icons';

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  phone?: string;
  createdAt: string;
};

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
    } catch {
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      admin: 'bg-purple-600',
      citizen: 'bg-blue-600',
      department_head: 'bg-emerald-600',
      emergency_operator: 'bg-red-600',
    };
    return colors[role] || 'bg-gray-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Loading profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-400 text-xl">User not found</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen px-6 py-10">
      <div className="mx-auto max-w-3xl">
        {/* Back Button */}
        <Link
          href="/citizen"
          className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition mb-6"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="w-4 h-4" />
          Back to Dashboard
        </Link>

        {/* Profile Card */}
        <div className="bg-black/40 backdrop-blur-md rounded-2xl border border-white/10 shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600/30 to-purple-600/30 px-6 py-8 border-b border-white/10">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-blue-600/40 flex items-center justify-center border-2 border-white/20">
                <FontAwesomeIcon icon={faUser} className="w-10 h-10 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">{user.name}</h1>
                <p className="text-gray-300">{user.email}</p>
                <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-medium text-white ${getRoleBadge(user.role)}`}>
                  {user.role.replace('_', ' ').toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="px-6 py-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                <p className="text-sm text-gray-400 flex items-center gap-2">
                  <FontAwesomeIcon icon={faUser} className="w-4 h-4" />
                  Full Name
                </p>
                <p className="text-white font-medium mt-1">{user.name}</p>
              </div>

              {/* Email */}
              <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                <p className="text-sm text-gray-400 flex items-center gap-2">
                  <FontAwesomeIcon icon={faEnvelope} className="w-4 h-4" />
                  Email Address
                </p>
                <p className="text-white font-medium mt-1">{user.email}</p>
              </div>

              {/* Role */}
              <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                <p className="text-sm text-gray-400 flex items-center gap-2">
                  <FontAwesomeIcon icon={faIdCard} className="w-4 h-4" />
                  Role
                </p>
                <p className="text-white font-medium mt-1 capitalize">{user.role.replace('_', ' ')}</p>
              </div>

              {/* Department */}
              <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                <p className="text-sm text-gray-400 flex items-center gap-2">
                  <FontAwesomeIcon icon={faBuilding} className="w-4 h-4" />
                  Department
                </p>
                <p className="text-white font-medium mt-1 capitalize">{user.department || 'General'}</p>
              </div>

              {/* Member Since */}
              <div className="bg-white/5 rounded-xl p-4 border border-white/5 md:col-span-2">
                <p className="text-sm text-gray-400 flex items-center gap-2">
                  <FontAwesomeIcon icon={faCalendarAlt} className="w-4 h-4" />
                  Member Since
                </p>
                <p className="text-white font-medium mt-1">
                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  }) : 'N/A'}
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="pt-4 border-t border-white/10 flex flex-wrap gap-3">
              <Link
                href="/citizen"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium transition flex items-center gap-2"
              >
                <FontAwesomeIcon icon={faArrowLeft} className="w-4 h-4" />
                Go to Dashboard
              </Link>
              <button
                onClick={() => {
                  localStorage.removeItem("user");
                  localStorage.removeItem("token");
                  router.push("/login");
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white text-sm font-medium transition flex items-center gap-2"
              >
                <FontAwesomeIcon icon={faEdit} className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-gray-500">
          🇵🇰 Lahore Smart City Platform
        </div>
      </div>
    </main>
  );
}