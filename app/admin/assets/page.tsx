const assets = [
  { name: "Road Network", count: 1240, status: "Healthy" },
  { name: "Street Lights", count: 890, status: "Monitoring" },
  { name: "Parks", count: 64, status: "Well Maintained" },
  { name: "Water Pipelines", count: 312, status: "Needs Inspection" },
];

export default function AssetsPage() {
  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-400">Public Asset Management</p>
          <h1 className="mt-2 text-4xl font-bold">Track critical city infrastructure and assets</h1>
          <p className="mt-3 max-w-2xl text-slate-400">
            Monitor the condition and usage of roads, utilities, buildings, and public facilities from one hub.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {assets.map((asset) => (
            <div key={asset.name} className="rounded-2xl border border-slate-800 bg-slate-800/80 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">{asset.name}</h2>
                <span className="rounded-full bg-blue-600 px-3 py-1 text-sm">{asset.status}</span>
              </div>
              <p className="mt-3 text-slate-300">Tracked assets: {asset.count}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
