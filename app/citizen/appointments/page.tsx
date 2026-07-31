"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

const departments = [
  { value: "health", label: "Health Department" },
  { value: "education", label: "Education Department" },
  { value: "municipal", label: "Municipal Services" },
  { value: "transport", label: "Transport Department" },
  { value: "water", label: "Water Authority" },
];

const departmentDetails: Record<string, { facilities: string[]; subDepartments: string[] }> = {
  health: {
    facilities: ["City General Hospital", "Children's Hospital", "Maternal Care Center"],
    subDepartments: ["Cardiology", "Pediatrics", "Dermatology", "General Medicine"],
  },
  education: {
    facilities: ["Central School Office", "District College Center", "Technical Training Institute"],
    subDepartments: ["Admissions", "Student Affairs", "Examination Office", "Scholarship Desk"],
  },
  municipal: {
    facilities: ["Citizen Service Center", "Permit Office", "Property Registration Desk"],
    subDepartments: ["Licensing", "Building Permits", "Waste Services", "Public Records"],
  },
  transport: {
    facilities: ["Vehicle Registration Center", "Driver License Office", "Transit Authority Desk"],
    subDepartments: ["License Renewal", "Vehicle Inspection", "Transit Passes", "Traffic Complaints"],
  },
  water: {
    facilities: ["Water Supply Center", "Utility Service Desk", "Water Quality Lab"],
    subDepartments: ["Leak Reports", "Connection Requests", "Meter Services", "Water Testing"],
  },
};

const departmentFees: Record<string, number> = {
  health: 45,
  education: 30,
  municipal: 25,
  transport: 35,
  water: 40,
};

type AppointmentRecord = {
  id: string;
  departmentLabel: string;
  facility: string;
  subDepartment: string;
  serviceType: string;
  date: string;
  amount: number;
  paymentStatus: "Pending" | "Paid";
};

export default function AppointmentsPage() {
  const [department, setDepartment] = useState("");
  const [facility, setFacility] = useState("");
  const [subDepartment, setSubDepartment] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [records, setRecords] = useState<AppointmentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Helper function to get user ID
  const getUserId = () => {
    const storedUser = typeof window !== "undefined" ? window.localStorage.getItem("user") : null;
    if (!storedUser) return null;
    
    try {
      const user = JSON.parse(storedUser);
      return user.id || user._id || null;
    } catch (e) {
      console.error("Error parsing user data:", e);
      return null;
    }
  };

  useEffect(() => {
    async function loadAppointments() {
      const userId = getUserId();
      
      if (!userId) {
        setMessage("Please log in to view and book appointments.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/appointments/user/${userId}`);
        const responseText = await response.text();
        if (!response.ok) {
          try {
            const data = JSON.parse(responseText || "{}");
            setMessage(data.message || "Could not load your appointments.");
          } catch (e) {
            setMessage(responseText ? responseText.slice(0, 500) : "Could not load your appointments.");
          }
          setLoading(false);
          return;
        }

        let appointments;
        try {
          appointments = JSON.parse(responseText || "[]");
        } catch (e) {
          console.error("Expected JSON for appointments, got:", responseText);
          setMessage("Unexpected response when loading appointments.");
          setLoading(false);
          return;
        }
        const mappedAppointments: AppointmentRecord[] = appointments.map((appointment: any) => ({
          id: appointment._id || appointment.id,
          departmentLabel: appointment.departmentLabel,
          facility: appointment.facility,
          subDepartment: appointment.subDepartment,
          serviceType: appointment.serviceType,
          date: appointment.date,
          amount: appointment.amount,
          paymentStatus: appointment.paymentStatus || "Pending",
        }));

        setRecords(mappedAppointments);
      } catch (error) {
        console.error("Load appointments error:", error);
        setMessage("Unable to load appointments right now.");
      }

      setLoading(false);
    }

    loadAppointments();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const storedUser = typeof window !== "undefined" ? window.localStorage.getItem("user") : null;
    if (!storedUser) {
      setMessage("You must be logged in to book an appointment.");
      return;
    }

    let user;
    try {
      user = JSON.parse(storedUser);
    } catch (e) {
      setMessage("Invalid user data. Please log in again.");
      return;
    }

    const userId = user.id || user._id;
    if (!userId) {
      setMessage("User ID not found. Please log in again.");
      return;
    }

    const departmentLabel = departments.find((item) => item.value === department)?.label || "Selected Department";
    const amount = departmentFees[department] || 25;

    const appointmentPayload = {
      departmentLabel,
      facility,
      subDepartment,
      serviceType,
      date,
      amount,
      user: userId,
    };

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(appointmentPayload),
      });

      const responseText = await response.text();
      let data: any = {};
      if (!response.ok) {
        try {
          data = JSON.parse(responseText || "{}");
          setMessage(data.message || "Failed to book appointment.");
        } catch (e) {
          setMessage(responseText ? responseText.slice(0, 500) : "Failed to book appointment.");
        }
        return;
      }

      try {
        data = JSON.parse(responseText || "{}");
      } catch (e) {
        console.error("Book appointment expected JSON, got:", responseText);
        setMessage("Unexpected response when booking appointment.");
        return;
      }

      const appointment = data.appointment;
      const newRecord: AppointmentRecord = {
        id: appointment._id || appointment.id,
        departmentLabel: appointment.departmentLabel,
        facility: appointment.facility,
        subDepartment: appointment.subDepartment,
        serviceType: appointment.serviceType,
        date: appointment.date,
        amount: appointment.amount,
        paymentStatus: appointment.paymentStatus || "Pending",
      };

      setRecords((previous) => [newRecord, ...previous]);
      setMessage(`Appointment requested successfully for ${facility} on ${date}.`);
      setDepartment("");
      setFacility("");
      setSubDepartment("");
      setServiceType("");
      setDate("");
    } catch (error) {
      console.error("Book appointment error:", error);
      setMessage("Something went wrong while booking your appointment.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-400">Appointment Booking</p>
        <h1 className="mt-2 text-4xl font-bold">Book a visit with the right city department</h1>
        <p className="mt-3 text-slate-400">
          Choose a department and service type to schedule an appointment for health, education, municipal, or transport-related needs.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5 rounded-2xl bg-slate-800 p-8">
          <div>
            <label className="mb-2 block font-medium">Department</label>
            <select
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3"
              required
            >
              <option value="">Select a department</option>
              {departments.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">Facility / Office</label>
            <select
              value={facility}
              onChange={(event) => {
                setFacility(event.target.value);
                setSubDepartment("");
              }}
              className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3"
              required
              disabled={!department}
            >
              <option value="">Select a facility</option>
              {(departmentDetails[department]?.facilities || []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">Department Unit</label>
            <select
              value={subDepartment}
              onChange={(event) => setSubDepartment(event.target.value)}
              className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3"
              required
              disabled={!department}
            >
              <option value="">Select a unit</option>
              {(departmentDetails[department]?.subDepartments || []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">Service Type</label>
            <input
              type="text"
              value={serviceType}
              onChange={(event) => setServiceType(event.target.value)}
              placeholder="e.g. consultation, registration, permit review"
              className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3"
              required
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Preferred Date</label>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3"
              required
            />
          </div>

          <button type="submit" className="w-full rounded-lg bg-cyan-600 px-4 py-3 font-semibold transition hover:bg-cyan-700">
            Book Appointment
          </button>

          {message && <p className="text-sm text-green-400">{message}</p>}
        </form>

        <div className="mt-8 rounded-2xl bg-slate-800 p-8">
          <h2 className="text-2xl font-semibold">Appointment Records</h2>
          <p className="mt-2 text-slate-400">View your submitted appointment requests and start the payment process from here.</p>

          {loading ? (
            <p className="mt-4 text-slate-400">Loading appointments...</p>
          ) : records.length === 0 ? (
            <p className="mt-4 text-slate-400">No appointments booked yet.</p>
          ) : (
            <div className="mt-6 space-y-4">
              {records.map((record) => (
                <div key={record.id} className="rounded-xl border border-slate-700 bg-slate-700/70 p-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-semibold">{record.departmentLabel}</p>
                      <p className="text-sm text-slate-300">{record.facility} • {record.subDepartment}</p>
                    </div>
                    <div className="text-sm text-slate-400">
                      <p>{record.serviceType}</p>
                      <p>{record.date}</p>
                      <p className="mt-1 font-semibold text-cyan-300">Fee: ${record.amount}</p>
                      <p className={record.paymentStatus === "Paid" ? "text-emerald-400" : "text-amber-400"}>{record.paymentStatus}</p>
                    </div>
                  </div>

                  {record.paymentStatus === "Pending" ? (
                    <Link
                      href={`/citizen/payments?appointmentId=${record.id}`}
                      className="mt-4 inline-flex rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold transition hover:bg-emerald-700"
                    >
                      Make Payment
                    </Link>
                  ) : (
                    <p className="mt-4 text-sm text-emerald-400">Payment completed</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}