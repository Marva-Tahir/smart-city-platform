"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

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
    accent: "bg-blue-600 hover:bg-blue-700",
  },
  {
    title: "My Complaints",
    description: "Track the progress of your submitted complaints and view their current status.",
    action: "View My Complaints",
    href: "/citizen/my-complaints",
    accent: "bg-emerald-600 hover:bg-emerald-700",
  },
  {
  title: "Service Requests",
  description: "Request municipal services, repairs, and public support in a few clicks.",
  action: "Open Service Requests",
  href: "/citizen/service-requests", 
  accent: "bg-violet-600 hover:bg-violet-700",
},
  {
    title: "Online Payments",
    description: "Preview and manage digital payments for civic services and appointment fees.",
    action: "View Payments",
    href: "/citizen/payments",
    accent: "bg-rose-600 hover:bg-rose-700",
  },
  {
    title: "Appointment Booking",
    description: "Book appointments with departments and service centers without visiting in person.",
    action: "Book Appointment",
    href: "/citizen/appointments",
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
      
      // Fetch complaints
      const complaintsRes = await fetch(`/api/complaints/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const complaintsData = await complaintsRes.json();
      setComplaints(complaintsData || []);

      // Fetch appointments
      const appointmentsRes = await fetch(`/api/appointments/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const appointmentsData = await appointmentsRes.json();
      setAppointments(appointmentsData || []);

      // Fetch payments
      const paymentsRes = await fetch(`/api/payments/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const paymentsData = await paymentsRes.json();
      setPayments(paymentsData || []);

      // Calculate stats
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
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-400">Citizen Portal</p>
            <h1 className="mt-2 text-3xl font-bold">
              Welcome, {user?.name || 'Citizen'}! 👋
            </h1>
            <p className="text-slate-400">Your digital gateway to city services in Lahore</p>
          </div>
          <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-lg">
            <span className="text-sm text-slate-400">Role:</span>
            <span className="text-sm font-semibold text-blue-400 capitalize">{user?.role || 'Citizen'}</span>
          </div>
        </div>

        {/* Stats Cards - Only NEW part */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
          <div className="bg-slate-800 p-4 rounded-xl">
            <p className="text-sm text-slate-400">Total Complaints</p>
            <p className="text-2xl font-bold text-blue-400">{stats.totalComplaints}</p>
          </div>
          <div className="bg-slate-800 p-4 rounded-xl">
            <p className="text-sm text-slate-400">Pending</p>
            <p className="text-2xl font-bold text-yellow-400">{stats.pendingComplaints}</p>
          </div>
          <div className="bg-slate-800 p-4 rounded-xl">
            <p className="text-sm text-slate-400">Resolved</p>
            <p className="text-2xl font-bold text-green-400">{stats.resolvedComplaints}</p>
          </div>
          <div className="bg-slate-800 p-4 rounded-xl">
            <p className="text-sm text-slate-400">Appointments</p>
            <p className="text-2xl font-bold text-cyan-400">{stats.totalAppointments}</p>
          </div>
          <div className="bg-slate-800 p-4 rounded-xl">
            <p className="text-sm text-slate-400">Payments</p>
            <p className="text-2xl font-bold text-purple-400">{stats.totalPayments}</p>
          </div>
        </div>

        {/* Original Services Grid - UNCHANGED */}
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
            <div key={service.title} className="rounded-2xl bg-slate-800 p-8 shadow-lg">
              <h2 className="text-2xl font-semibold">{service.title}</h2>
              <p className="mt-3 text-slate-400">{service.description}</p>
              <button
                onClick={() => router.push(service.href)}
                className={`mt-6 rounded-lg px-6 py-3 font-semibold transition ${service.accent}`}
              >
                {service.action}
              </button>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}