"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faCreditCard } from '@fortawesome/free-solid-svg-icons';

type Payment = {
  _id: string;
  amount: number;
  method: string;
  reference: string;
  date: string;
  status: string;
};

export default function PaymentsPage() {
  const router = useRouter();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }

    fetchPayments();
  }, []);

  async function fetchPayments() {
    try {
      const token = localStorage.getItem("token");
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      
      if (!user.id) {
        setLoading(false);
        return;
      }

      const response = await fetch(`/api/payments/user/${user.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setPayments(data || []);
      }
    } catch (error) {
      console.error("Error fetching payments:", error);
      setPayments([]);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Loading payments...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen px-6 py-10">
      <div className="mx-auto max-w-4xl">
        {/* Back Button */}
        <Link
          href="/citizen"
          className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition mb-6"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="w-4 h-4" />
          Back to Dashboard
        </Link>

        {/* Payments Card */}
        <div className="bg-black/40 backdrop-blur-md rounded-2xl p-8 border border-white/10 shadow-lg">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-blue-600/30 flex items-center justify-center">
              <FontAwesomeIcon icon={faCreditCard} className="w-5 h-5 text-blue-400" />
            </div>
            <h1 className="text-2xl font-bold text-white">Payments</h1>
          </div>
          
          <p className="text-gray-300">Manage your payments and transactions.</p>
          
          {payments && payments.length === 0 ? (
            <div className="mt-6 text-center py-12">
              <p className="text-gray-400">No payment records found.</p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {payments && payments.map((payment) => (
                <div key={payment._id} className="bg-white/5 rounded-xl p-4 border border-white/5 hover:bg-white/10 transition">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-white font-medium">${payment.amount?.toFixed(2) || '0.00'}</p>
                      <p className="text-sm text-gray-400 capitalize">{payment.method || 'N/A'}</p>
                      <p className="text-xs text-gray-500">Ref: {payment.reference || 'N/A'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-400">{payment.date ? new Date(payment.date).toLocaleDateString() : 'N/A'}</p>
                      <span className={`text-xs px-3 py-1 rounded-full ${
                        payment.status === 'Paid' ? 'bg-emerald-600 text-white' : 
                        payment.status === 'Pending' ? 'bg-yellow-600 text-white' : 'bg-gray-600 text-white'
                      }`}>
                        {payment.status || 'Pending'}
                      </span>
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