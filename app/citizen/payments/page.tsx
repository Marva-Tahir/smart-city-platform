"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';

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
  }, [router]);

  async function fetchPayments() {
    try {
      const token = localStorage.getItem("token");
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      
      const response = await fetch(`/api/payments/user/${user.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setPayments(data);
      }
    } catch (error) {
      console.error("Error fetching payments:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen px-6 py-10">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/citizen"
          className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition mb-6"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="bg-black/40 backdrop-blur-md rounded-2xl p-8 border border-white/10">
          <h1 className="text-2xl font-bold text-white">Payments</h1>
          <p className="text-gray-300 mt-2">Manage your payments and transactions.</p>
          
          {payments.length === 0 ? (
            <div className="mt-6 text-center py-12">
              <p className="text-gray-400">No payment records found.</p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {payments.map((payment) => (
                <div key={payment._id} className="bg-white/5 rounded-xl p-4 border border-white/5">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-white font-medium">${payment.amount}</p>
                      <p className="text-sm text-gray-400">{payment.method}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-400">{new Date(payment.date).toLocaleDateString()}</p>
                      <span className={`text-xs px-2 py-1 rounded ${
                        payment.status === 'Paid' ? 'bg-green-600' : 'bg-yellow-600'
                      }`}>
                        {payment.status}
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