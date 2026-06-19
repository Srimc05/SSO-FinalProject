import React from "react";
import {
  BarChart3, Users, CreditCard, Package,
  Building2, Activity, ChevronRight, LogOut, CheckCircle2,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import useSignOut from "../hooks/useSignOut";
import { Button } from "../ui";

const SERVICES = [
  { id: 1, name: "HealthCare and Emergency",  description: "Health records & emergency alerts", Icon: BarChart3,  url: "#" },
  { id: 2, name: "Finance and Insurance",      description: "Billing, claims & payments",        Icon: Users,      url: "#" },
  { id: 3, name: "Transport and Logistics",    description: "Fleet tracking & delivery",          Icon: CreditCard, url: "#" },
  { id: 4, name: "Housing and Utilities",      description: "Property & utility management",      Icon: Package,    url: "#" },
  { id: 5, name: "Education and Recreation",   description: "Learning & community programs",      Icon: Building2,  url: "#" },
  { id: 6, name: "Welfare and Community",      description: "Social support & outreach",          Icon: Activity,   url: "#" },
];

export default function Dashboard() {
  const auth    = useAuth();
  const signOut = useSignOut();

  const email       = auth.user?.profile?.email || "user@company.com";
  const displayName = auth.user?.profile?.name  || email.split("@")[0];
  const firstName   = displayName.split(" ")[0];
  const initial     = displayName[0]?.toUpperCase() ?? "U";

  const handleServiceClick = (service) => {
    if (service.url === "#") {
      alert(`"${service.name}" URL not configured yet.\nUpdate the SERVICES array in Dashboard.jsx with the real URL.`);
      return;
    }
    const token = auth.user?.access_token;
    const dest  = new URL(service.url);
    dest.searchParams.set("sso_token", token);
    window.open(dest.toString(), "_blank");
  };

  return (
    <div className="min-h-screen bg-surface-2 font-sans text-ink">

      {/* ── Nav ──────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-8 bg-white border-b border-line">

        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-accent rounded-sm flex items-center justify-center font-bold text-small text-ink tracking-wide shrink-0">
            JP
          </div>
          <span className="text-body-lg font-semibold text-ink">Jamshedpur</span>
        </div>

        {/* User + Sign out */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center text-body font-bold text-white shrink-0">
              {initial}
            </div>
            <div className="hidden sm:flex flex-col gap-px">
              <span className="text-body font-semibold text-ink leading-tight">{displayName}</span>
              <span className="text-caption text-ink-muted leading-tight">{email}</span>
            </div>
          </div>
          <Button variant="secondary" icon={<LogOut size={16} />} onClick={signOut}>
            Sign out
          </Button>
        </div>
      </header>

      {/* ── Main ─────────────────────────────────────────────────── */}
      <main className="max-w-[1200px] mx-auto px-8 py-12 pb-16">

        {/* Welcome */}
        <div className="mb-6">
          <h1 className="text-h1 font-bold text-ink tracking-tight mb-2">
            Good to see you, {firstName} 👋
          </h1>
          <p className="text-body-lg text-ink-muted">
            You're signed in. Access any of your {SERVICES.length}+ connected services below.
          </p>
        </div>

        {/* SSO status pill */}
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-success-light border border-success rounded-full mb-12">
          <CheckCircle2 size={16} className="text-success shrink-0" />
          <span className="text-body font-semibold text-success">SSO Active</span>
          <span className="text-line text-body" aria-hidden="true">·</span>
          <span className="text-body text-ink-muted hidden sm:inline">
            Your session is authenticated across all services
          </span>
        </div>

        {/* Services heading */}
        <div className="flex items-center gap-3 mb-6">
          <h2 className="text-h2 font-bold text-ink m-0">Your services</h2>
          <span className="inline-flex items-center justify-center min-w-[28px] h-6 px-2 bg-primary-light text-primary rounded-full text-small font-bold">
            {SERVICES.length}
          </span>
        </div>

        {/* Services grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SERVICES.map((service) => (
            <button
              key={service.id}
              onClick={() => handleServiceClick(service)}
              className="group flex items-center gap-4 p-6 bg-white border border-line rounded-md shadow-sm text-left font-sans w-full transition-all duration-150 hover:border-primary hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              {/* Icon chip */}
              <div className="w-11 h-11 bg-primary-light text-primary rounded-sm flex items-center justify-center shrink-0">
                <service.Icon size={22} />
              </div>

              {/* Text */}
              <div className="flex-1 flex flex-col gap-1 min-w-0">
                <strong className="text-body-lg font-semibold text-ink truncate block">
                  {service.name}
                </strong>
                <span className="text-body text-ink-muted truncate block">
                  {service.description}
                </span>
              </div>

              {/* Chevron */}
              <ChevronRight
                size={16}
                className="text-line shrink-0 transition-all duration-150 group-hover:text-primary group-hover:translate-x-0.5"
              />
            </button>
          ))}
        </div>

      </main>
    </div>
  );
}
