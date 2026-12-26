export default function AdminLoading() {
  return (
    <div className="space-y-8" aria-busy="true">
      <div className="space-y-2">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-foreground/10" />
        <div className="h-4 w-72 animate-pulse rounded bg-foreground/10" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {["projects", "featured", "skills", "services"].map((key) => (
          <div key={key} className="card h-32 animate-pulse p-6">
            <div className="h-3 w-24 rounded bg-foreground/10" />
            <div className="mt-6 h-8 w-16 rounded bg-foreground/10" />
          </div>
        ))}
      </div>
    </div>
  );
}
