"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft, 
  faCreditCard, 
  faCheckCircle, 
  faClock, 
  faExclamationCircle,
  faFileInvoice,
  faPlus
} from '@fortawesome/free-solid-svg-icons';

type Payment = {
  _id: string;
  appointmentId: string;
  amount: number;
  method: string;
  reference: string;
  date: string;
  status: string;
  billingName?: string;
  billingEmail?: string;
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

export default function PaymentsPage() {
  const router = useRouter();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Payment form state
  const [paymentForm, setPaymentForm] = useState({
    method: 'Credit Card',
    billingName: '',
    billingEmail: '',
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }

    fetchPaymentData();
  }, [router]);

  async function fetchPaymentData() {
    try {
      const token = localStorage.getItem("token");
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      
      // Fetch payments
      const paymentsRes = await fetch(`/api/payments/user/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (paymentsRes.ok) {
        const data = await paymentsRes.json();
        setPayments(data || []);
      }

      // Fetch appointments for payment
      const appointmentsRes = await fetch(`/api/appointments/user/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (appointmentsRes.ok) {
        const data = await appointmentsRes.json();
        setAppointments(data || []);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handlePayment(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      const token = localStorage.getItem("token");
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      const response = await fetch("/api/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          appointmentId: selectedAppointment?._id,
          amount: selectedAppointment?.amount,
          method: paymentForm.method,
          reference: `PAY-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          user: user.id,
          billingName: paymentForm.billingName || user.name,
          billingEmail: paymentForm.billingEmail || user.email,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Payment failed");
        return;
      }

      setMessage("✅ Payment successful!");
      setShowPaymentForm(false);
      setSelectedAppointment(null);
      
      // Refresh data
      await fetchPaymentData();
      
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error("Payment error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      'Paid': 'bg-green-600',
      'Pending': 'bg-yellow-600',
      'Failed': 'bg-red-600',
    };
    return colors[status] || 'bg-gray-600';
  };

  const getStatusIcon = (status: string) => {
    if (status === 'Paid') return faCheckCircle;
    if (status === 'Pending') return faClock;
    return faExclamationCircle;
  };

  const pendingAppointments = appointments.filter(a => a.paymentStatus === 'Pending');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <Link
              href="/citizen"
              className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition mb-2"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="w-4 h-4" />
              Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold">💳 Payments</h1>
            <p className="text-gray-400 mt-1">Manage your payments and transactions</p>
          </div>
          {pendingAppointments.length > 0 && (
            <button
              onClick={() => setShowPaymentForm(true)}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition flex items-center gap-2"
            >
              <FontAwesomeIcon icon={faPlus} className="w-4 h-4" />
              Make Payment
            </button>
          )}
        </div>

        {/* Messages */}
        {error && (
          <div className="bg-red-600/20 border border-red-600 rounded-lg p-4 mb-4 text-red-400">
            {error}
          </div>
        )}
        {message && (
          <div className="bg-green-600/20 border border-green-600 rounded-lg p-4 mb-4 text-green-400">
            {message}
          </div>
        )}

        {/* Payment Form */}
        {showPaymentForm && (
          <div className="bg-slate-800 rounded-2xl p-6 mb-8 border border-slate-700">
            <h2 className="text-xl font-semibold mb-4">Make a Payment</h2>
            
            <div className="mb-4 p-4 bg-slate-700/50 rounded-xl">
              <p className="text-sm text-gray-400">Appointment</p>
              <p className="font-medium">{selectedAppointment?.departmentLabel || 'Select an appointment'}</p>
              <p className="text-sm text-gray-400">
                {selectedAppointment?.facility} - {selectedAppointment?.serviceType}
              </p>
              <p className="text-lg font-bold text-blue-400 mt-1">
                Amount: ${selectedAppointment?.amount || 0}
              </p>
            </div>

            {!selectedAppointment && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Select Appointment to Pay
                </label>
                <select
                  onChange={(e) => {
                    const appt = appointments.find(a => a._id === e.target.value);
                    setSelectedAppointment(appt || null);
                  }}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
                >
                  <option value="">Select an appointment...</option>
                  {pendingAppointments.map((appt) => (
                    <option key={appt._id} value={appt._id}>
                      {appt.departmentLabel} - ${appt.amount} ({appt.date})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {selectedAppointment && (
              <form onSubmit={handlePayment} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentForm.method}
                    onChange={(e) => setPaymentForm({ ...paymentForm, method: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
                    required
                  >
                    <option value="Credit Card">💳 Credit Card</option>
                    <option value="Debit Card">💳 Debit Card</option>
                    <option value="Bank Transfer">🏦 Bank Transfer</option>
                    <option value="EasyPaisa">📱 EasyPaisa</option>
                    <option value="JazzCash">📱 JazzCash</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Billing Name
                  </label>
                  <input
                    type="text"
                    value={paymentForm.billingName}
                    onChange={(e) => setPaymentForm({ ...paymentForm, billingName: e.target.value })}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Billing Email
                  </label>
                  <input
                    type="email"
                    value={paymentForm.billingEmail}
                    onChange={(e) => setPaymentForm({ ...paymentForm, billingEmail: e.target.value })}
                    placeholder="Enter your email"
                    className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
                    required
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-semibold transition disabled:opacity-50"
                  >
                    {submitting ? 'Processing...' : '💳 Pay Now'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPaymentForm(false);
                      setSelectedAppointment(null);
                    }}
                    className="px-6 py-2 bg-slate-600 hover:bg-slate-700 rounded-lg transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Payment History */}
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">📋 Payment History</h2>
            <span className="text-sm text-gray-400">{payments.length} transactions</span>
          </div>

          {payments.length === 0 ? (
            <div className="text-center py-12">
              <FontAwesomeIcon icon={faCreditCard} className="w-16 h-16 text-gray-600 mb-4" />
              <p className="text-gray-400">No payment history</p>
              <p className="text-sm text-gray-500">Your payments will appear here</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="text-left py-3 px-4 text-sm text-gray-400">Transaction</th>
                    <th className="text-left py-3 px-4 text-sm text-gray-400">Amount</th>
                    <th className="text-left py-3 px-4 text-sm text-gray-400">Method</th>
                    <th className="text-left py-3 px-4 text-sm text-gray-400">Reference</th>
                    <th className="text-left py-3 px-4 text-sm text-gray-400">Date</th>
                    <th className="text-left py-3 px-4 text-sm text-gray-400">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment._id} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <FontAwesomeIcon 
                            icon={getStatusIcon(payment.status)} 
                            className={payment.status === 'Paid' ? 'text-green-400' : 'text-yellow-400'}
                          />
                          <span className="text-sm">Payment</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium text-blue-400">
                        ${payment.amount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-300">
                        {payment.method}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-400">
                        {payment.reference}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-400">
                        {new Date(payment.date).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs ${getStatusBadge(payment.status)}`}>
                          {payment.status}
                        </span>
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