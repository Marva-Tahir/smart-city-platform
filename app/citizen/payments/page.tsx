"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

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

type PaymentRecord = {
  id: string;
  appointmentId: string;
  amount: number;
  method: string;
  reference: string;
  date: string;
};

export default function PaymentsPage() {
  const searchParams = useSearchParams();
  const appointmentIdParam = searchParams.get("appointmentId");
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("Card");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [billingName, setBillingName] = useState("");
  const [billingEmail, setBillingEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isPaid, setIsPaid] = useState(false);
  const [successReference, setSuccessReference] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const storedUser = typeof window !== "undefined" ? window.localStorage.getItem("user") : null;
      if (!storedUser) {
        setMessage("Please log in to access payments.");
        setLoading(false);
        return;
      }

      const user = JSON.parse(storedUser);

      try {
        const appointmentsUrl = `/api/appointments/user/${user.id}`;
        const paymentsUrl = `/api/payments/user/${user.id}`;
        console.log("Fetching appointments/payments:", appointmentsUrl, paymentsUrl);
        const [appointmentsRes, paymentsRes] = await Promise.all([
          fetch(appointmentsUrl),
          fetch(paymentsUrl),
        ]);
        const [appointmentsText, paymentsText] = await Promise.all([appointmentsRes.text(), paymentsRes.text()]);
        console.log("Appointments response:", appointmentsRes.status, appointmentsText && appointmentsText.slice(0, 1000));
        console.log("Payments response:", paymentsRes.status, paymentsText && paymentsText.slice(0, 1000));

        if (!appointmentsRes.ok) {
          try {
            const data = JSON.parse(appointmentsText || "{}");
            setMessage(data.message || "Could not load appointments.");
          } catch (e) {
            setMessage(appointmentsText ? appointmentsText.slice(0, 500) : "Could not load appointments.");
          }
          setLoading(false);
          return;
        }

        if (!paymentsRes.ok) {
          try {
            const data = JSON.parse(paymentsText || "{}");
            setMessage(data.message || "Could not load payment history.");
          } catch (e) {
            setMessage(paymentsText ? paymentsText.slice(0, 500) : "Could not load payment history.");
          }
          setLoading(false);
          return;
        }

        let fetchedAppointments;
        let fetchedPayments;
        try {
          fetchedAppointments = JSON.parse(appointmentsText || "[]");
        } catch (e) {
          console.error("Expected JSON for appointments, got:", appointmentsText);
          setMessage("Unexpected response when loading appointments.");
          setLoading(false);
          return;
        }

        try {
          fetchedPayments = JSON.parse(paymentsText || "[]");
        } catch (e) {
          console.error("Expected JSON for payments, got:", paymentsText);
          setMessage("Unexpected response when loading payment history.");
          setLoading(false);
          return;
        }

        setAppointments(
          fetchedAppointments.map((appointment: any) => ({
            id: appointment._id || appointment.id,
            departmentLabel: appointment.departmentLabel,
            facility: appointment.facility,
            subDepartment: appointment.subDepartment,
            serviceType: appointment.serviceType,
            date: appointment.date,
            amount: appointment.amount,
            paymentStatus: appointment.paymentStatus || "Pending",
          })),
        );

        setPayments(
          fetchedPayments.map((payment: any) => ({
            id: payment._id || payment.id,
            appointmentId: payment.appointmentId,
            amount: payment.amount,
            method: payment.method,
            reference: payment.reference,
            date: payment.date,
          })),
        );

        if (appointmentIdParam) {
          const parsedAppointmentId = appointmentIdParam;
          const matchingAppointment = fetchedAppointments.find((appointment: any) => appointment._id === parsedAppointmentId || appointment.id === parsedAppointmentId);
          if (matchingAppointment) {
            setSelectedAppointmentId(parsedAppointmentId);
          }
        }
      } catch (error) {
        console.error("Load payment page data error:", error);
        setMessage("Unable to load payments right now.");
      }

      setLoading(false);
    }

    loadData();
  }, [appointmentIdParam]);

  useEffect(() => {
    if (!selectedAppointmentId && appointments.length > 0) {
      const pending = appointments.find((appointment) => appointment.paymentStatus === "Pending");
      if (pending) {
        setSelectedAppointmentId(pending.id);
      }
    }
  }, [appointments, selectedAppointmentId]);

  const selectedAppointment = useMemo(
    () => appointments.find((appointment) => appointment.id === selectedAppointmentId) || null,
    [appointments, selectedAppointmentId],
  );

  async function handlePaymentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedAppointment) {
      setMessage("Please choose an appointment before paying.");
      return;
    }

    if (!cardName || !cardNumber || !expiry || !cvv || !billingName || !billingEmail) {
      setMessage("Please complete all payment and billing details before submitting.");
      return;
    }

    const storedUser = typeof window !== "undefined" ? window.localStorage.getItem("user") : null;
    if (!storedUser) {
      setMessage("Please log in to complete this payment.");
      return;
    }

    const user = JSON.parse(storedUser);
    const reference = `PAY-${selectedAppointment.id}-${Date.now()}`;
    const paymentPayload = {
      appointmentId: selectedAppointment.id,
      amount: selectedAppointment.amount,
      method: paymentMethod,
      reference,
      date: new Date().toLocaleDateString(),
      user: user.id,
      billingName,
      billingEmail,
    };

    try {
      const response = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(paymentPayload),
      });

      const responseText = await response.text();
      let data: any = {};
      if (!response.ok) {
        try {
          data = JSON.parse(responseText || "{}");
          setMessage(data.message || "Payment failed.");
        } catch (e) {
          setMessage(responseText ? responseText.slice(0, 500) : "Payment failed.");
        }
        return;
      }

      try {
        data = JSON.parse(responseText || "{}");
      } catch (e) {
        console.error("Payment submission expected JSON, got:", responseText);
        setMessage("Unexpected response when submitting payment.");
        return;
      }

      setPayments((previous) => [
        {
          id: data.payment._id || data.payment.id,
          appointmentId: selectedAppointment.id,
          amount: selectedAppointment.amount,
          method: paymentMethod,
          reference,
          date: paymentPayload.date,
        },
        ...previous,
      ]);

      setAppointments((previous) =>
        previous.map((appointment) =>
          appointment.id === selectedAppointment.id ? { ...appointment, paymentStatus: "Paid" } : appointment,
        ),
      );

      setIsPaid(true);
      setSuccessReference(reference);
      setMessage(`Payment completed for ${selectedAppointment.departmentLabel}. Receipt ${reference}.`);
      setCardName("");
      setCardNumber("");
      setExpiry("");
      setCvv("");
      setBillingName("");
      setBillingEmail("");
    } catch (error) {
      console.error("Payment submission error:", error);
      setMessage("Something went wrong while processing your payment.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-400">Online Payments</p>
        <h1 className="mt-2 text-4xl font-bold">Make secure digital payments for your appointments</h1>
        <p className="mt-3 text-slate-400">
          Choose a pending appointment and complete the payment using a debit card, mobile wallet, or bank transfer.
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-2xl bg-slate-800 p-8">
            <h2 className="text-2xl font-semibold">Pending Appointments</h2>
            <p className="mt-2 text-slate-400">Select the appointment you want to pay for.</p>

            {loading ? (
              <p className="mt-4 text-slate-400">Loading appointments...</p>
            ) : appointments.filter((appointment) => appointment.paymentStatus === "Pending").length === 0 ? (
              <p className="mt-4 text-slate-400">No pending appointments to pay for.</p>
            ) : (
              <div className="mt-6 space-y-4">
                {appointments
                  .filter((appointment) => appointment.paymentStatus === "Pending")
                  .map((appointment) => (
                    <button
                      key={appointment.id}
                      type="button"
                      onClick={() => setSelectedAppointmentId(appointment.id)}
                      className={`w-full rounded-xl border p-4 text-left transition ${
                        selectedAppointmentId === appointment.id
                          ? "border-cyan-500 bg-cyan-500/10"
                          : "border-slate-700 bg-slate-700/70"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold">{appointment.departmentLabel}</p>
                          <p className="text-sm text-slate-300">{appointment.facility} • {appointment.subDepartment}</p>
                        </div>
                        <div className="text-sm text-slate-400">
                          <p>{appointment.date}</p>
                          <p className="font-semibold text-cyan-300">${appointment.amount}</p>
                        </div>
                      </div>
                    </button>
                  ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-slate-800 p-8">
            <h2 className="text-2xl font-semibold">Payment Checkout</h2>
            <p className="mt-2 text-slate-400">Complete your secure payment here.</p>

            {selectedAppointment ? (
              <form onSubmit={handlePaymentSubmit} className="mt-6 space-y-4">
                <div className="rounded-xl border border-slate-700 bg-slate-700/70 p-4">
                  <p className="font-semibold">{selectedAppointment.departmentLabel}</p>
                  <p className="mt-1 text-sm text-slate-300">{selectedAppointment.facility} • {selectedAppointment.subDepartment}</p>
                  <p className="mt-2 text-sm text-slate-400">{selectedAppointment.serviceType}</p>
                  <p className="mt-2 font-semibold text-cyan-300">Amount: ${selectedAppointment.amount}</p>
                </div>

                <div>
                  <label className="mb-2 block font-medium">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(event) => setPaymentMethod(event.target.value)}
                    className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3"
                  >
                    <option value="Card">Credit / Debit Card</option>
                    <option value="Wallet">Mobile Wallet</option>
                    <option value="Bank">Bank Transfer</option>
                  </select>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="mb-2 block font-medium">Name on Card</label>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(event) => setCardName(event.target.value)}
                      className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3"
                      placeholder="Amina Hassan"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-2 block font-medium">Card Number</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(event) => setCardNumber(event.target.value)}
                      className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3"
                      placeholder="4242 4242 4242 4242"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-2 block font-medium">Expiry</label>
                    <input
                      type="text"
                      value={expiry}
                      onChange={(event) => setExpiry(event.target.value)}
                      className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3"
                      placeholder="MM/YY"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-2 block font-medium">CVV</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cvv}
                      onChange={(event) => setCvv(event.target.value)}
                      className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3"
                      placeholder="123"
                      required
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-700 bg-slate-700/70 p-4">
                  <h3 className="font-semibold">Billing Details</h3>
                  <div className="mt-3 grid gap-4 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <label className="mb-2 block font-medium">Full Name</label>
                      <input
                        type="text"
                        value={billingName}
                        onChange={(event) => setBillingName(event.target.value)}
                        className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3"
                        placeholder="Amina Hassan"
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="mb-2 block font-medium">Email Address</label>
                      <input
                        type="email"
                        value={billingEmail}
                        onChange={(event) => setBillingEmail(event.target.value)}
                        className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3"
                        placeholder="amina@example.com"
                        required
                      />
                    </div>
                  </div>
                </div>

                <button type="submit" className="w-full rounded-lg bg-rose-600 px-4 py-3 font-semibold transition hover:bg-rose-700">
                  Pay Now
                </button>
              </form>
            ) : (
              <p className="mt-6 text-slate-400">Select an appointment to begin the payment process.</p>
            )}

            {message && (
              <div className={`mt-4 rounded-xl px-4 py-3 ${isPaid ? "bg-emerald-900 text-emerald-200" : "bg-slate-900 text-slate-100"}`}>
                <p>{message}</p>
                {successReference && <p className="mt-1 text-sm text-slate-400">Receipt ID: {successReference}</p>}
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-slate-800 p-8">
          <h2 className="text-2xl font-semibold">Payment History</h2>
          <p className="mt-2 text-slate-400">Your completed online payments are shown below.</p>

          {payments.length === 0 ? (
            <p className="mt-4 text-slate-400">No payments recorded yet.</p>
          ) : (
            <div className="mt-6 space-y-4">
              {payments.map((payment) => (
                <div key={payment.id} className="rounded-xl border border-slate-700 bg-slate-700/70 p-4">
                  <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-semibold">Appointment #{payment.appointmentId}</p>
                      <p className="text-sm text-slate-300">{payment.method} • Ref {payment.reference}</p>
                    </div>
                    <div className="text-sm text-slate-400">
                      <p className="font-semibold text-cyan-300">${payment.amount}</p>
                      <p>{payment.date}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
