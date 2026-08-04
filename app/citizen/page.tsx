"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faFileAlt, 
  faClipboardList, 
  faCalendarAlt, 
  faCreditCard, 
  faUser, 
  faHands,
} from '@fortawesome/free-solid-svg-icons';

type Complaint = {
  _id: string;
  category: string;
  description: string;
  location: string;
  status: string;
  createdAt: string;
};

type Appointment = {
  _id: string;
  departmentLabel: string;
  facility: string;
  serviceType: string;
  date: string;
  amount: number;
  paymentStatus: string;
};

type Payment = {
  _id: string;
  amount: number;
  method: string;
  date: string;
  status: string;
};

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

const services = [
  {
    title: "Complaint Submission",
    description: "Report civic issues such as roads, lights, water, and waste with live location support.",
    action: "Submit Complaint",
    href: "/citizen/complaints",
    icon: faFileAlt,
    accent: "bg-blue-600 hover:bg-blue-700",
  },
  {
    title: "My Complaints",
    description: "Track the progress of your submitted complaints and view their current status.",
    action: "View My Complaints",
    href: "/citizen/my-complaints",  // ✅ FIXED: Now points to history page
    icon: faClipboardList,
    accent: "bg-emerald-600 hover:bg-emerald-700",
  },
  {
    title: "Service Requests",
    description: "Request municipal services, repairs, and public support in a few clicks.",
    action: "Open Service Requests",
    href: "/citizen/service-requests",
    icon: faHands,
    accent: "bg-violet-600 hover:bg-violet-700",
  },
  {
    title: "Online Payments",
    description: "Preview and manage digital payments for civic services and appointment fees.",
    action: "View Payments",
    href: "/citizen/payments",
    icon: faCreditCard,
    accent: "bg-rose-600 hover:bg-rose-700",
  },
  {
    title: "Appointment Booking",
    description: "Book appointments with departments and service centers without visiting in person.",
    action: "Book Appointment",
    href: "/citizen/appointments",
    icon: faCalendarAlt,
    accent: "bg-cyan-600 hover:bg-cyan-700",
  },
];

export default function CitizenDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalComplaints: 0,
    pendingComplaints: 0,
    resolvedComplaints: 0,
    totalAppointments: 0,
    totalPayments: 0,
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);

    fetchCitizenData(parsedUser.id);
  }, [router]);

  async function fetchCitizenData(userId: string) {
    try {
      const token = localStorage.getItem("token");
      
      const complaintsRes = await fetch(`/api/complaints/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const complaintsData = await complaintsRes.json();
      setComplaints(complaintsData || []);

      const appointmentsRes = await fetch(`/api/appointments/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const appointmentsData = await appointmentsRes.json();
      setAppointments(appointmentsData || []);

      const paymentsRes = await fetch(`/api/payments/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const paymentsData = await paymentsRes.json();
      setPayments(paymentsData || []);

      const pending = complaintsData.filter((c: Complaint) => c.status !== 'Resolved').length;
      const resolved = complaintsData.filter((c: Complaint) => c.status === 'Resolved').length;
      
      setStats({
        totalComplaints: complaintsData.length || 0,
        pendingComplaints: pending,
        resolvedComplaints: resolved,
        totalAppointments: appointmentsData.length || 0,
        totalPayments: paymentsData.length || 0,
      });
    } catch (error) {
      console.error("Error fetching citizen data:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen px-6 py-10">
      <div className="mx-auto max-w-7xl">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-400">Citizen Portal</p>
            <h1 className="mt-2 text-3xl font-bold text-white drop-shadow-lg">
              Welcome, {user?.name || 'Citizen'}!
            </h1>
            <p className="text-gray-300 drop-shadow-md">Your digital gateway to city services in Lahore</p>
          </div>
          <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-2 rounded-lg border border-white/10 shadow-lg">
            <FontAwesomeIcon icon={faUser} className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-300">Role:</span>
            <span className="text-sm font-semibold text-blue-400 capitalize">{user?.role || 'Citizen'}</span>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
          <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-lg">
            <p className="text-sm text-gray-300">Total Complaints</p>
            <p className="text-2xl font-bold text-blue-400">{stats.totalComplaints}</p>
          </div>
          <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-lg">
            <p className="text-sm text-gray-300">Pending</p>
            <p className="text-2xl font-bold text-yellow-400">{stats.pendingComplaints}</p>
          </div>
          <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-lg">
            <p className="text-sm text-gray-300">Resolved</p>
            <p className="text-2xl font-bold text-emerald-400">{stats.resolvedComplaints}</p>
          </div>
          <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-lg">
            <p className="text-sm text-gray-300">Appointments</p>
            <p className="text-2xl font-bold text-cyan-400">{stats.totalAppointments}</p>
          </div>
          <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-lg">
            <p className="text-sm text-gray-300">Payments</p>
            <p className="text-2xl font-bold text-purple-400">{stats.totalPayments}</p>
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <div key={service.title} className="bg-black/40 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-blue-600/30 flex items-center justify-center text-blue-400">
                  <FontAwesomeIcon icon={service.icon} className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-semibold text-white">{service.title}</h2>
              </div>
              <p className="text-sm text-gray-300">{service.description}</p>
              <button
                onClick={() => router.push(service.href)}
                className={`mt-4 w-full rounded-lg px-4 py-2 font-semibold transition text-white ${service.accent}`}
              >
                {service.action}
              </button>
            </div>
          ))}
        </div>

        {/* Lahore Footer */}
        <div className="mt-8 text-center text-sm text-gray-400 border-t border-gray-700/50 pt-6">
          🇵🇰 Lahore Smart City Platform - Serving the citizens of Lahore
        </div>
      </div>
    </main>
  );
}