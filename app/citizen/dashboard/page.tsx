import Link from "next/link";
export default function CitizenDashboard() {
  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-4xl font-bold">
          Citizen Dashboard
        </h1>

        <p className="mt-2 text-slate-400">
          Manage your city services and requests
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <Link
  href="/citizen/complaints"
  className="block rounded-xl bg-slate-800 p-6 transition hover:bg-slate-700"
>
      <h2 className="text-xl font-semibold">
        Submit Complaint
          </h2>

           <p className="mt-2 text-slate-400">
           Report an issue in your area.
         </p>
         </Link>

          <div className="rounded-xl bg-slate-800 p-6">
            <h2 className="text-xl font-semibold">
              Service Requests
            </h2>

            <p className="mt-2 text-slate-400">
              Request government services.
            </p>
          </div>

          <Link
           href="/citizen/my-complaints"
           className="block rounded-xl bg-slate-800 p-6 transition hover:bg-slate-700"
           >
           <h2 className="text-xl font-semibold">
           My Complaints
           </h2>

           <p className="mt-2 text-slate-400">
           Track the status of your submitted complaints.
           </p>
          </Link>
        </div>
      </div>
    </main>
  );
}