"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type Complaint = {
  _id: string;
  category: string;
  description: string;
  location: string;
  status: string;
  createdAt: string;
};

export default function RateComplaintPage() {
  const params = useParams();
  const router = useRouter();
  const complaintId = params.id as string;

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchComplaint();
  }, [complaintId]);

  async function fetchComplaint() {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/complaints/${complaintId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch complaint");
      }

      const data = await response.json();
      setComplaint(data);
    } catch (error) {
      console.error("Error fetching complaint:", error);
      setError("Complaint not found");
    } finally {
      setLoading(false);
    }
  }

  async function submitRating() {
    if (rating === 0) {
      setError("Please select a rating");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/complaints/${complaintId}/rate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          score: rating,
          feedback: feedback || "",
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to submit rating");
      }

      setSubmitted(true);
    } catch (error) {
      console.error("Error submitting rating:", error);
      setError(error instanceof Error ? error.message : "Failed to submit rating");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-red-400 text-xl">{error || "Complaint not found"}</div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
        <div className="bg-slate-800 rounded-2xl p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="text-2xl font-bold text-white mb-2">Thank You for Your Feedback!</h1>
          <p className="text-slate-400 mb-6">
            Your rating helps us improve city services for everyone in Lahore.
          </p>
          <Link
            href="/citizen"
            className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 flex items-center justify-center px-4 py-10">
      <div className="bg-slate-800 rounded-2xl p-8 max-w-lg w-full">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">⭐</div>
          <h1 className="text-2xl font-bold text-white">Rate Your Experience</h1>
          <p className="text-slate-400 text-sm">
            Your complaint has been resolved. How satisfied are you?
          </p>
        </div>

        {/* Complaint Info */}
        <div className="bg-slate-700/50 rounded-xl p-4 mb-6">
          <p className="text-sm text-slate-400">Complaint</p>
          <p className="text-white font-semibold">{complaint.category}</p>
          <p className="text-sm text-slate-400 mt-1">{complaint.description}</p>
          <p className="text-xs text-slate-500 mt-1">📍 {complaint.location}</p>
        </div>

        {/* Stars */}
        <div className="text-center mb-6">
          <p className="text-sm text-slate-400 mb-3">How would you rate the resolution?</p>
          <div className="flex justify-center gap-2 text-4xl">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredStar(star)}
                onMouseLeave={() => setHoveredStar(0)}
                className="transition transform hover:scale-125"
              >
                <span
                  className={`${
                    star <= (hoveredStar || rating)
                      ? 'text-yellow-400'
                      : 'text-slate-600'
                  }`}
                >
                  ★
                </span>
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            {rating === 1 && '😞 Very Dissatisfied'}
            {rating === 2 && '😕 Dissatisfied'}
            {rating === 3 && '😐 Neutral'}
            {rating === 4 && '😊 Satisfied'}
            {rating === 5 && '🌟 Very Satisfied'}
          </p>
        </div>

        {/* Feedback */}
        <div className="mb-6">
          <label className="block text-sm text-slate-400 mb-2">
            Additional Feedback (Optional)
          </label>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Tell us more about your experience..."
            className="w-full px-4 py-3 rounded-xl bg-slate-700 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 h-24 resize-none"
          />
        </div>

        {error && (
          <div className="bg-red-600/20 border border-red-600 rounded-xl p-3 mb-4 text-red-400 text-sm">
            {error}
          </div>
        )}

        <button
          onClick={submitRating}
          disabled={submitting || rating === 0}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold transition"
        >
          {submitting ? 'Submitting...' : 'Submit Rating'}
        </button>

        <p className="text-xs text-slate-500 text-center mt-4">
          Your feedback helps us improve city services for everyone in Lahore 🇵🇰
        </p>
      </div>
    </main>
  );
}