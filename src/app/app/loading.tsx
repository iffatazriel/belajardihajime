export default function StudentLoading() {
  return (
    <div className="animate-fade-in space-y-6">
      {/* Banner skeleton */}
      <div className="h-36 w-full rounded-[2rem] bg-[#151313]/10 animate-pulse" />
      {/* Cards skeleton */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-44 rounded-3xl bg-white p-6">
          <div className="h-5 w-32 rounded-full bg-[#151313]/8 animate-pulse" />
          <div className="mt-4 h-6 w-3/4 rounded-xl bg-[#151313]/8 animate-pulse" />
          <div className="mt-2 h-4 w-full rounded-xl bg-[#151313]/6 animate-pulse" />
          <div className="mt-6 h-10 w-full rounded-full bg-[#151313]/8 animate-pulse" />
        </div>
        <div className="h-44 rounded-3xl bg-white p-6">
          <div className="h-5 w-32 rounded-full bg-[#ff5734]/15 animate-pulse" />
          <div className="mt-4 h-6 w-3/4 rounded-xl bg-[#151313]/8 animate-pulse" />
          <div className="mt-2 h-4 w-full rounded-xl bg-[#151313]/6 animate-pulse" />
          <div className="mt-6 h-10 w-full rounded-full bg-[#ff5734]/15 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
