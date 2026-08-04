"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft, 
  faCalendarAlt, 
  faSearch,
  faEye,
  faCheckCircle,
  faClock,
  faTimesCircle,
  faDownload,
  faPrint
} from '@fortawesome/free-solid-svg-icons';

type Appointment = {
  _id: string;
  departmentLabel: string;
  facility: string;
  subDepartment: string;
  serviceType: string;
  date: string;
  amount: number;
  user: string;
  paymentStatus: string;
  createdAt: string;
};

type User = {
  _id: string;
  name: string;
  email: string;
};

export default function AdminAppointmentsPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>([]);
  const [users, setUsers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterDepartment, setFilterDepartment] = useState("All");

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

      const appointmentsRes = await fetch("/api/admin/appointments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (appointmentsRes.ok) {
        const data = await appointmentsRes.json();
        setAppointments(data);
        setFilteredAppointments(data);
      }

      const usersRes = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        const userMap: Record<string, string> = {};
        usersData.forEach((u: User) => {
          userMap[u._id] = u.name;
        });
        setUsers(userMap);
      }
    } catch (error) {
      console.error("Error fetching appointments:", error);
    } finally {
      setLoading(false);
    }
  }

  const applyFilters = () => {
    let filtered = appointments;

    if (searchTerm) {
      filtered = filtered.filter(a =>
        a.departmentLabel.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.serviceType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.facility.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== "All") {
      filtered = filtered.filter(a => a.paymentStatus === filterStatus);
    }

    if (filterDepartment !== "All") {
      filtered = filtered.filter(a => a.departmentLabel === filterDepartment);
    }

    setFilteredAppointments(filtered);
  };

  useEffect(() => {
    applyFilters();
  }, [searchTerm, filterStatus, filterDepartment, appointments]);

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      'Paid': 'bg-green-600',
      'Pending': 'bg-yellow-600',
      'Cancelled': 'bg-red-600',
    };
    return colors[status] || 'bg-gray-600';
  };

  const getStatusIcon = (status: string) => {
    if (status === 'Paid') return faCheckCircle;
    if (status === 'Pending') return faClock;
    return faTimesCircle;
  };

  const getDepartments = () => {
    const depts = [...new Set(appointments.map(a => a.departmentLabel))];
    return depts;
  };

  const exportToCSV = () => {
    if (filteredAppointments.length === 0) {
      alert('No data to export');
      return;
    }

    const headers = ['Department', 'Service', 'Facility', 'Date', 'Amount', 'Status', 'Citizen'];
    const rows = filteredAppointments.map(a => [
      a.departmentLabel,
      a.serviceType,
      a.facility,
      new Date(a.date).toLocaleDateString(),
      a.amount.toString(),
      a.paymentStatus,
      users[a.user] || 'Unknown'
    ]);

    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
      csv += row.join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `appointments_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const printPage = () => {
    window.print();
  };

  const totalAppointments = appointments.length;
  const totalPaid = appointments.filter(a => a.paymentStatus === 'Paid').length;
  const totalPending = appointments.filter(a => a.paymentStatus === 'Pending').length;
  const totalRevenue = appointments
    .filter(a => a.paymentStatus === 'Paid')
    .reduce((sum, a) => sum + a.amount, 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Loading appointments...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition mb-2"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="w-4 h-4" />
              Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold">📅 Appointments</h1>
            <p className="text-gray-400 mt-1">Manage all city department appointments</p>
          </div>
          <div className="flex gap-3 no-print">
            <button 
              onClick={exportToCSV}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition flex items-center gap-2"
            >
              <FontAwesomeIcon icon={faDownload} className="w-4 h-4" />
              Export CSV
            </button>
            <button 
              onClick={printPage}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition flex items-center gap-2"
            >
              <FontAwesomeIcon icon={faPrint} className="w-4 h-4" />
              Print
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
            <p className="text-sm text-gray-400">Total Appointments</p>
            <p className="text-2xl font-bold text-blue-400">{totalAppointments}</p>
          </div>
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
            <p className="text-sm text-gray-400">Paid</p>
            <p className="text-2xl font-bold text-green-400">{totalPaid}</p>
          </div>
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
            <p className="text-sm text-gray-400">Pending</p>
            <p className="text-2xl font-bold text-yellow-400">{totalPending}</p>
          </div>
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
            <p className="text-sm text-gray-400">Total Revenue</p>
            <p className="text-2xl font-bold text-emerald-400">${totalRevenue.toFixed(2)}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-slate-800 rounded-2xl p-6 mb-8 border border-slate-700 no-print">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <FontAwesomeIcon 
                icon={faSearch} 
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4"
              />
              <input
                type="text"
                placeholder="Search appointments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
            >
              <option value="All">All Status</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <select
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value)}
              className="px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
            >
              <option value="All">All Departments</option>
              {getDepartments().map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Appointments Table */}
        <div className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left py-4 px-6 text-sm text-gray-400">Department</th>
                  <th className="text-left py-4 px-6 text-sm text-gray-400">Service</th>
                  <th className="text-left py-4 px-6 text-sm text-gray-400">Facility</th>
                  <th className="text-left py-4 px-6 text-sm text-gray-400">Date</th>
                  <th className="text-left py-4 px-6 text-sm text-gray-400">Amount</th>
                  <th className="text-left py-4 px-6 text-sm text-gray-400">Status</th>
                  <th className="text-left py-4 px-6 text-sm text-gray-400">Citizen</th>
                  <th className="text-left py-4 px-6 text-sm text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-gray-400">
                      No appointments found
                    </td>
                  </tr>
                ) : (
                  filteredAppointments.map((appointment) => (
                    <tr key={appointment._id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition">
                      <td className="py-4 px-6">{appointment.departmentLabel}</td>
                      <td className="py-4 px-6 text-gray-300">{appointment.serviceType}</td>
                      <td className="py-4 px-6 text-gray-300">{appointment.facility}</td>
                      <td className="py-4 px-6 text-gray-300">
                        {new Date(appointment.date).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6 font-medium text-blue-400">
                        ${appointment.amount.toFixed(2)}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-xs ${getStatusBadge(appointment.paymentStatus)}`}>
                          <FontAwesomeIcon icon={getStatusIcon(appointment.paymentStatus)} className="mr-1" />
                          {appointment.paymentStatus}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-gray-300">
                        {users[appointment.user] || 'Unknown'}
                      </td>
                      <td className="py-4 px-6">
                        <Link
                          href={`/admin/appointments/${appointment._id}`}
                          className="text-blue-400 hover:text-blue-300 transition"
                        >
                          <FontAwesomeIcon icon={faEye} className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}