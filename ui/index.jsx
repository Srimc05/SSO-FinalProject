import React from "react";

/* ── Spinner ─────────────────────────────────────────────────── */
function Spinner() {
  return (
    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
    </svg>
  );
}

/* ── Button ──────────────────────────────────────────────────── */
const VARIANT_CLS = {
  primary:   "bg-primary text-white hover:bg-primary-dark active:bg-primary-dark",
  secondary: "bg-white text-primary border border-primary hover:bg-primary-light",
  cta:       "bg-accent text-ink font-bold hover:bg-accent-dark",
  ghost:     "bg-transparent text-primary hover:bg-primary-light",
};

export function Button({ variant = "primary", loading = false, disabled = false, icon, children, onClick, type = "button", className = "", ...rest }) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 px-4 h-11 rounded-sm text-body font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLS[variant]} ${className}`}
      {...rest}
    >
      {loading ? <Spinner /> : icon ? <span aria-hidden="true">{icon}</span> : null}
      {children}
    </button>
  );
}

/* ── Field ───────────────────────────────────────────────────── */
export function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-small font-semibold text-ink">{label}</label>
      {children}
    </div>
  );
}

/* ── Input ───────────────────────────────────────────────────── */
export const Input = React.forwardRef(({ className = "", ...props }, ref) => (
  <input
    ref={ref}
    className={`w-full h-11 px-4 rounded-sm border border-line bg-white text-body text-ink placeholder:text-ink-muted/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    {...props}
  />
));
Input.displayName = "Input";

/* ── Loader ──────────────────────────────────────────────────── */
export function Loader({ text }) {
  return (
    <div className="flex flex-col items-center gap-3" role="status">
      <svg className="animate-spin h-8 w-8 text-primary" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
      </svg>
      {text && <p className="text-body text-ink-muted">{text}</p>}
    </div>
  );
}

export const CHART_PALETTE = ["#07514D", "#D6DF27", "#2E8B84", "#8FB920", "#5C7272"];
