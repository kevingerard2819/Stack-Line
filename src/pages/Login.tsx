import { useState, type FormEvent } from "react";
import {
  Layers3,
  ArrowDownToLine,
  Package,
  Plus,
  ShieldCheck,
  LockKeyhole,
  CircleHelp,
} from "lucide-react";
import { request } from "../api";
import type { User } from "../types";
export function Login({
  onLogin,
}: {
  onLogin: (token: string, user: User) => void;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const values = new FormData(e.currentTarget);
    try {
      const result = await request<{ token: string; user: User }>(
        "/auth/login/",
        null,
        { method: "POST", body: JSON.stringify(Object.fromEntries(values)) },
      );
      onLogin(result.token, result.user);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="login-page">
      <section className="login-story">
        <div className="brand">
          <span className="brand-symbol">
            <Layers3 size={28} />
          </span>
          <span>
            stackline<span className="brand-period">.</span>
            <small>WAREHOUSE CONTROL</small>
          </span>
        </div>
        <div className="login-copy">
          <span className="eyebrow">EVERY LOCATION. UNDER CONTROL.</span>
          <h1>
            A clearer view.
            <br />A smoother operation.
          </h1>
          <p>
            Your floor, inventory, and team—connected in one simple workspace.
          </p>
          <div className="login-grid" aria-hidden="true">
            {Array.from({ length: 25 }, (_, i) => (
              <span
                key={i}
                className={
                  i === 0
                    ? "entry"
                    : [2, 3, 6, 8, 10, 11, 14, 16, 18, 21, 24].includes(i)
                      ? "filled"
                      : ""
                }
              >
                {i === 0 ? (
                  <ArrowDownToLine size={22} />
                ) : [2, 3, 6, 8, 10, 11, 14, 16, 18, 21, 24].includes(i) ? (
                  <Package size={21} />
                ) : (
                  <Plus size={15} />
                )}
              </span>
            ))}
          </div>
        </div>
        <div className="login-story-footer">
          <ShieldCheck size={16} />
          Role-based access. Clear accountability.
        </div>
      </section>
      <section className="login-form-section">
        <div className="login-form">
          <span className="login-lock">
            <LockKeyhole size={26} />
          </span>
          <h2>Welcome back</h2>
          <p>Sign in to your warehouse workspace.</p>
          <form onSubmit={submit}>
            <label>
              Username
              <input
                name="username"
                required
                maxLength={150}
                autoComplete="username"
                placeholder="Enter your username"
                autoFocus
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                required
                maxLength={128}
                autoComplete="current-password"
                placeholder="Enter your password"
              />
            </label>
            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}
            <button className="button primary full" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
          <div className="login-help">
            <CircleHelp size={17} />
            <p>
              Need access? Ask your warehouse administrator to create or reset
              your account.
            </p>
          </div>
          <span className="login-caption">Main warehouse · Facility 01</span>
        </div>
      </section>
    </div>
  );
}
