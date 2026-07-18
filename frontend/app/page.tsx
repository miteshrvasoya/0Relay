import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* ── Top Nav ───────────────────────────────────────────────────────── */}
      <nav className="border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl font-semibold tracking-tight">0Relay</span>
          <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full font-mono">
            v0.1.0
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" disabled>
            Docs
          </Button>
          <Button size="sm" disabled>
            New Application
          </Button>
        </div>
      </nav>

      {/* ── Page body ─────────────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-6 py-16">
        {/* Hero */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold tracking-tight mb-3">Dashboard</h1>
          <p className="text-muted-foreground text-lg">
            Your webhook delivery platform. Monitor applications, endpoints, and
            delivery health at a glance.
          </p>
        </div>

        {/* Stats grid — placeholder cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {[
            { label: "Applications", value: "—" },
            { label: "Endpoints", value: "—" },
            { label: "Events (24 h)", value: "—" },
            { label: "Delivery Rate", value: "—" },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="rounded-xl border border-border bg-card p-5"
            >
              <p className="text-sm text-muted-foreground mb-1">{label}</p>
              <p className="text-3xl font-bold">{value}</p>
            </div>
          ))}
        </div>

        {/* Empty state */}
        <div className="rounded-xl border border-dashed border-border p-16 text-center">
          <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-muted flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6 text-muted-foreground"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z"
              />
            </svg>
          </div>
          <h2 className="text-lg font-semibold mb-1">No applications yet</h2>
          <p className="text-muted-foreground text-sm mb-6 max-w-sm mx-auto">
            Create your first application to start registering endpoints and
            delivering webhook events.
          </p>
          <Button disabled>Create Application</Button>
        </div>
      </div>
    </main>
  );
}
