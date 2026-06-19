import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { Button, Field, Input } from "../ui";

/* ── Password field with show / hide toggle ──────────────────── */
function PasswordField({ label, value, onChange, placeholder = "••••••••", disabled, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <Field label={label}>
      <div className="relative">
        <Input
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required
          disabled={disabled}
          autoComplete={autoComplete}
          className="pr-12"
        />
        <button
          type="button"
          aria-label={show ? "Hide password" : "Show password"}
          onClick={() => setShow(v => !v)}
          tabIndex={-1}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-ink-muted hover:text-primary transition-colors rounded-sm focus:outline-none"
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </Field>
  );
}

/* ── Error banner / success banner ───────────────────────────── */
function ErrorBanner({ msg })    { return <div className="text-body text-danger  bg-danger-light  border border-danger  rounded-sm px-4 py-3 leading-relaxed" role="alert">{msg}</div>; }
function SuccessBanner({ msg })  { return <div className="text-body text-success bg-success-light border border-success rounded-sm px-4 py-3 leading-relaxed" role="status">{msg}</div>; }

/* ── Sign-in form ────────────────────────────────────────────── */
const SIGNIN_ERRORS = {
  NotAuthorizedException:         "Incorrect email or password.",
  UserNotFoundException:          "No account found with this email.",
  UserNotConfirmedException:      "Account not verified — check your email for a code.",
  PasswordResetRequiredException: "Password reset required — contact your admin.",
  NewPasswordRequired:            "New password required — contact your admin.",
};

function SignInForm({ prefillEmail, successBanner }) {
  const { signIn } = useAuth();
  const [email,    setEmail]    = useState(prefillEmail || "");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      await signIn(email, password);
    } catch (err) {
      setError(SIGNIN_ERRORS[err.code] ?? err.message ?? "Sign in failed. Try again.");
      setLoading(false);
    }
  };

  return (
    <form className="flex flex-col gap-4 mb-6" onSubmit={handleSubmit} noValidate>
      {successBanner && <SuccessBanner msg={successBanner} />}
      <Field label="Email address">
        <Input type="email" value={email} onChange={e => setEmail(e.target.value)}
          placeholder="you@company.com" required autoComplete="email"
          autoFocus={!prefillEmail} disabled={loading} />
      </Field>
      <PasswordField label="Password" value={password} onChange={e => setPassword(e.target.value)}
        disabled={loading} autoComplete="current-password" />
      {error && <ErrorBanner msg={error} />}
      <Button variant="cta" type="submit" loading={loading}
        disabled={!email || !password || loading} className="w-full">
        {loading ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}

/* ── Sign-up form ────────────────────────────────────────────── */
const SIGNUP_ERRORS = {
  UsernameExistsException:   "An account with this email already exists.",
  InvalidPasswordException:  "Password must be 8+ characters with uppercase, lowercase, numbers and symbols.",
  InvalidParameterException: "Check your phone number — it must start with + and your country code.",
};

function SignUpForm({ onVerify }) {
  const { signUp } = useAuth();
  const [form, setForm] = useState({ name:"", email:"", phone:"", birthdate:"", password:"", confirm:"" });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const set = field => e => setForm(f => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    if (!form.name.trim())  return "Full name is required.";
    if (!form.email.trim()) return "Email address is required.";
    const phone = form.phone.replace(/\s/g, "");
    if (!phone)             return "Phone number is required.";
    if (!/^\+\d{8,14}$/.test(phone)) return "Include country code (e.g. +91 98765 43210).";
    if (!form.birthdate)    return "Date of birth is required.";
    if (form.password.length < 8)           return "Password must be at least 8 characters.";
    if (form.password !== form.confirm)     return "Passwords don't match.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true); setError("");
    try {
      const phone = "+" + form.phone.replace(/\s/g, "").replace(/^\+/, "");
      await signUp({ ...form, phone });
      onVerify(form.email);
    } catch (err) {
      setError(SIGNUP_ERRORS[err.code] ?? err.message ?? "Sign up failed. Try again.");
      setLoading(false);
    }
  };

  return (
    <form className="flex flex-col gap-4 mb-6" onSubmit={handleSubmit} noValidate>
      <Field label="Full name">
        <Input type="text" value={form.name} onChange={set("name")} placeholder="Jane Smith"
          required disabled={loading} autoFocus autoComplete="name" />
      </Field>
      <Field label="Email address">
        <Input type="email" value={form.email} onChange={set("email")} placeholder="you@company.com"
          required disabled={loading} autoComplete="email" />
      </Field>
      <Field label="Phone number">
        <Input type="tel" value={form.phone} onChange={set("phone")} placeholder="+91 98765 43210"
          required disabled={loading} autoComplete="tel" />
      </Field>
      <Field label="Date of birth">
        <Input type="date" value={form.birthdate} onChange={set("birthdate")}
          max={new Date().toISOString().split("T")[0]} required disabled={loading} />
      </Field>
      <PasswordField label="Password"         value={form.password} onChange={set("password")} disabled={loading} autoComplete="new-password" />
      <PasswordField label="Confirm password" value={form.confirm}  onChange={set("confirm")}  disabled={loading} autoComplete="new-password" />
      {error && <ErrorBanner msg={error} />}
      <Button variant="cta" type="submit" loading={loading} disabled={loading} className="w-full">
        {loading ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}

/* ── Verify form ─────────────────────────────────────────────── */
const VERIFY_ERRORS = {
  CodeMismatchException:  "Invalid code — double-check and try again.",
  ExpiredCodeException:   "Code expired — request a new one below.",
  NotAuthorizedException: "Already confirmed — go ahead and sign in.",
};

function VerifyForm({ email, onSuccess }) {
  const { confirmSignUp, resendCode } = useAuth();
  const [code,     setCode]     = useState("");
  const [loading,  setLoading]  = useState(false);
  const [resending,setResending]= useState(false);
  const [error,    setError]    = useState("");
  const [resent,   setResent]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true); setError("");
    try {
      await confirmSignUp(email, code.trim());
      onSuccess();
    } catch (err) {
      setError(VERIFY_ERRORS[err.code] ?? err.message ?? "Verification failed.");
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true); setResent(false); setError("");
    try {
      await resendCode(email);
      setResent(true);
      setTimeout(() => setResent(false), 6000);
    } catch (err) {
      setError(err.message ?? "Failed to resend code.");
    } finally { setResending(false); }
  };

  return (
    <form className="flex flex-col gap-4 mb-6" onSubmit={handleSubmit} noValidate>
      <p className="text-body text-ink-muted">
        Sent to <span className="font-semibold text-primary">{email}</span>
      </p>
      <Field label="Verification code">
        <Input
          type="text" inputMode="numeric" pattern="[0-9]*" maxLength={6}
          value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ""))}
          placeholder="123456" required autoFocus disabled={loading}
          className="text-center text-h2 font-bold tracking-code font-mono"
        />
      </Field>
      {error  && <ErrorBanner  msg={error} />}
      {resent && <SuccessBanner msg="Code resent — check your inbox." />}
      <Button variant="cta" type="submit" loading={loading} disabled={!code || loading} className="w-full">
        {loading ? "Verifying…" : "Verify & sign in"}
      </Button>
      <p className="text-center text-small text-ink-muted mt-2">
        Didn't receive it?{" "}
        <button type="button" disabled={resending}
          className="font-semibold text-primary underline underline-offset-2 hover:text-primary-dark bg-transparent border-none p-0 disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleResend}>
          {resending ? "Sending…" : "Resend code"}
        </button>
      </p>
    </form>
  );
}

/* ══════════════════════════════════════════════════════════════
   LoginPage
══════════════════════════════════════════════════════════════ */
const VIEW_META = {
  signin: { h2: "Welcome back",     sub: "Sign in to access your workspace" },
  signup: { h2: "Create account",   sub: "Get started — it only takes a minute" },
  verify: { h2: "Check your email", sub: null },
};

export default function LoginPage() {
  const [view,        setView]   = useState("signin");
  const [pendingEmail,setPending]= useState("");
  const [successMsg,  setSuccess]= useState("");

  const meta      = VIEW_META[view];
  const switchTab = v => { setView(v); setSuccess(""); };

  return (
    <div className="flex min-h-screen font-sans">

      {/* ── Left brand panel ───────────────────────────────────── */}
      <div className="hidden lg:flex flex-1 items-center justify-center p-12 bg-primary relative overflow-hidden" aria-hidden="true">
        {/* Decorative blobs */}
        <div className="absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full pointer-events-none"
             style={{ background: "radial-gradient(circle, rgba(255,255,255,.07) 0%, transparent 65%)" }} />
        <div className="absolute -bottom-20 -right-20 w-[380px] h-[380px] rounded-full pointer-events-none"
             style={{ background: "radial-gradient(circle, rgba(214,223,39,.08) 0%, transparent 65%)" }} />

        <div className="relative z-10 max-w-sm w-full">
          {/* Brand */}
          <div className="flex items-center gap-3 mb-16">
            <div className="w-11 h-11 bg-accent rounded-sm flex items-center justify-center font-bold text-small text-ink tracking-wide shrink-0">JP</div>
            <span className="text-body-lg font-semibold text-white">Jamshedpur</span>
          </div>

          {/* Headline */}
          <div className="mb-12">
            <h1 className="text-h1 font-bold text-white leading-tight tracking-tight mb-4">
              One login.<br />Every service.
            </h1>
            <p className="text-body-lg text-white/65 leading-relaxed max-w-[340px]">
              Sign in once and instantly access all your internal tools,
              dashboards, and services — no repeated logins.
            </p>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-6">
            {[
              { number: "6",   label: "Services connected" },
              { number: "1",   label: "Login needed" },
              { number: "SSO", label: "Powered by AWS" },
            ].map((s, i, arr) => (
              <React.Fragment key={s.label}>
                <div className="flex flex-col gap-1">
                  <span className="text-kpi font-bold text-accent leading-none tracking-tight">{s.number}</span>
                  <span className="text-caption font-medium text-white/50 uppercase tracking-wide">{s.label}</span>
                </div>
                {i < arr.length - 1 && <div className="w-px h-9 bg-white/15 shrink-0" />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right form panel ───────────────────────────────────── */}
      <div className="w-full lg:w-[520px] flex items-start justify-center px-6 py-16 bg-white lg:border-l border-line overflow-y-auto">
        <div className="w-full max-w-[400px]">

          {/* Mobile brand */}
          <div className="flex lg:hidden items-center gap-3 mb-6">
            <div className="w-9 h-9 bg-primary rounded-sm flex items-center justify-center font-bold text-small text-white shrink-0">JP</div>
            <span className="text-body-lg font-semibold text-ink">Jamshedpur</span>
          </div>

          {/* Heading */}
          <div className="mb-6">
            <h2 className="text-h1 font-bold text-ink tracking-tight mb-2">{meta.h2}</h2>
            {view === "verify"
              ? <p className="text-body-lg text-ink-muted leading-relaxed">
                  Enter the 6-digit code sent to{" "}
                  <span className="font-semibold text-primary">{pendingEmail}</span>
                </p>
              : <p className="text-body-lg text-ink-muted leading-relaxed">{meta.sub}</p>
            }
          </div>

          {/* Tab bar */}
          {view !== "verify" && (
            <div className="flex border-b border-line mb-6" role="tablist">
              {[
                { key: "signin", label: "Sign in" },
                { key: "signup", label: "Create account" },
              ].map(tab => (
                <button
                  key={tab.key}
                  role="tab"
                  aria-selected={view === tab.key}
                  onClick={() => switchTab(tab.key)}
                  className={`flex-1 py-3 text-body font-semibold border-b-2 -mb-px transition-colors focus:outline-none
                    ${view === tab.key
                      ? "text-primary border-primary"
                      : "text-ink-muted border-transparent hover:text-ink"}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {/* Forms */}
          {view === "signin" && <SignInForm prefillEmail={pendingEmail} successBanner={successMsg} />}
          {view === "signup" && <SignUpForm onVerify={email => { setPending(email); setView("verify"); }} />}
          {view === "verify" && <VerifyForm email={pendingEmail} onSuccess={() => { setSuccess("Account confirmed! Sign in below."); setView("signin"); }} />}

          {/* Back link on verify */}
          {view === "verify" && (
            <p className="text-center text-small text-ink-muted mt-2">
              <button type="button" onClick={() => switchTab("signin")}
                className="font-semibold text-primary underline underline-offset-2 hover:text-primary-dark bg-transparent border-none p-0">
                ← Back to sign in
              </button>
            </p>
          )}

          <p className="mt-6 text-center text-caption text-ink-muted font-medium">
            🔒 Secured by AWS Cognito
          </p>
        </div>
      </div>
    </div>
  );
}
