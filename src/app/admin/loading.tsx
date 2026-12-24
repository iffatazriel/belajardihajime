export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-[#f7f7f5] p-6 lg:pl-72">
      <div className="mx-auto max-w-6xl animate-fade-in space-y-6">
        <div className="h-8 w-56 rounded-xl bg-[#151313]/10 animate-pulse" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 rounded-3xl bg-white animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-3xl bg-white animate-pulse" />
      </div>
    </div>
  );
}
