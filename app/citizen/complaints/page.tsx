"use client";

import { FormEvent, useState } from "react";
import LocationPicker from "@/components/LocationPicker";

export default function ComplaintsPage() {
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Get the logged-in user from localStorage
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      setMessage("You must be logged in to submit a complaint.");
      return;
    }

    const user = JSON.parse(storedUser);

    const complaintData = {
      category,
      description,
      location: location || "Location not available",
      user: user.id,
    };

    try {
      const response = await fetch(`/api/complaints`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(complaintData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message);
        return;
      }

      setMessage(data.message);

      console.log("Backend response:", data);

      // Clear the form after successful submission
      setCategory("");
      setDescription("");
      setLocation("");
    } catch (error) {
      console.error(
        "Error submitting complaint:",
        error
      );

      setMessage(
        "Something went wrong. Please try again."
      );
    }
  }

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold">
          Submit a Complaint
        </h1>

        <p className="mt-2 text-slate-400">
          Report an issue and help improve your city.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-2xl bg-slate-800 p-8"
        >
          {/* Complaint Category */}
          <div>
            <label className="mb-2 block font-medium">
              Complaint Category
            </label>

            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value)
              }
              className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3"
              required
            >
              <option value="">
                Select a category
              </option>

              <option value="roads">
                Roads & Infrastructure
              </option>

              <option value="street-lights">
                Street Lights
              </option>

              <option value="water">
                Water Supply
              </option>

              <option value="electricity">
                Electricity
              </option>

              <option value="waste">
                Waste Management
              </option>

              <option value="other">
                Other
              </option>
            </select>
          </div>

          {/* Complaint Description */}
          <div>
            <label className="mb-2 block font-medium">
              Description
            </label>

            <textarea
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Describe your complaint..."
              rows={5}
              className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3"
              required
            />
          </div>

          {/* Location */}
          <div>
            <label className="mb-2 block font-medium">
              Choose a Location
            </label>

            <LocationPicker
              value={location}
              onChange={(nextValue) => setLocation(nextValue)}
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="mb-2 block font-medium">
              Upload Image
            </label>

            <input
              type="file"
              accept="image/*"
              className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold hover:bg-blue-700"
          >
            Submit Complaint
          </button>

          {message && (
            <p className="text-center text-green-400">
              {message}
            </p>
          )}
        </form>
      </div>
    </main>
  );
}