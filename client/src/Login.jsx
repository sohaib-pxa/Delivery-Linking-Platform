import { useState, useEffect } from "react";
import { ArrowLeft, Mail, Lock, Eye, EyeOff, LogIn, Truck } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import "./Login.css";
import { login } from "./services/authService";
import API_URL from "./services/http";
import { toastError, toastInfo, toastSuccess } from "./services/toastService";

export default function Login({ onBack, onSuccess, onCreateAccount, onForgotPassword }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 30);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const userEncoded = params.get("user");
    if (!token) return;
    try {
      localStorage.setItem("token", token);
      if (userEncoded) {
        const user = JSON.parse(decodeURIComponent(userEncoded));
        localStorage.setItem("user", JSON.stringify(user));
      }
      window.history.replaceState({}, "", "/login");
      if (onSuccess) onSuccess();
    } catch {
      toastError("Google login callback was invalid.");
    }
  }, [onSuccess]);

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const showError = (msg) => toastError(msg);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { showError("Please fill in all fields."); return; }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) { showError("Please enter a valid email address."); return; }
    const passwordRegex = /^[A-Za-z0-9]{10,}$/;
    if (!passwordRegex.test(form.password)) {
      showError("Password must be at least 10 alphanumeric characters.");
      return;
    }
    try {
      setLoading(true);
      const data = await login(form.email, form.password);
      if (data.token) localStorage.setItem("token", data.token);
      if (data.user) localStorage.setItem("user", JSON.stringify(data.user));
      toastSuccess("Logged in successfully", { description: "Welcome back to Weeslie." });
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error(err);
      showError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setSocialLoading("google");
      const response = await fetch(`${API_URL}/auth/google`);
      const data = await response.json();
      if (!response.ok || !data?.authUrl) {
        throw new Error(data?.message || "Failed to start Google login.");
      }
      window.location.href = data.authUrl;
    } catch (err) {
      console.error(err);
      showError(err.message || "Google login failed. Please try again.");
      setSocialLoading("");
    }
  };

  const handleAppleLogin = async () => {
    try {
      setSocialLoading("apple");
      toastInfo("Apple login is coming soon", {
        description: "Please use email/password or Google for now.",
      });
      showError("Apple login is not available yet.");
    } catch (err) {
      console.error(err);
      showError("Apple login was cancelled.");
    } finally {
      setSocialLoading("");
    }
  };

  const GoogleIcon = () => (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.17-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.71v2.26h2.91c1.7-1.57 2.69-3.88 2.69-6.61z"/>
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.81 5.96-2.18l-2.91-2.26c-.81.54-1.84.86-3.05.86-2.34 0-4.33-1.58-5.04-3.71H.96v2.33A9 9 0 0 0 9 18z"/>
      <path fill="#FBBC05" d="M3.96 10.71A5.4 5.4 0 0 1 3.68 9c0-.59.1-1.17.28-1.71V4.96H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.04l3-2.33z"/>
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0 5.48 0 2.44 2.02.96 4.96l3 2.33C4.67 5.16 6.66 3.58 9 3.58z"/>
    </svg>
  );

  const AppleIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M16.365 1.43c0 1.14-.41 2.21-1.16 3.04-.84.94-2.2 1.66-3.34 1.57-.13-1.1.43-2.25 1.17-3.05.85-.92 2.32-1.62 3.33-1.56zM20.5 17.36c-.55 1.27-.81 1.83-1.51 2.95-.97 1.57-2.34 3.52-4.05 3.54-1.51.02-1.9-.99-3.96-.98-2.06.01-2.49 1-4 .98-1.71-.02-3.01-1.78-3.98-3.34-2.7-4.36-2.99-9.48-1.32-12.21 1.18-1.94 3.05-3.07 4.81-3.07 1.79 0 2.91.98 4.39.98 1.43 0 2.31-.98 4.38-.98 1.56 0 3.21.85 4.39 2.32-3.86 2.12-3.23 7.65.85 9.81z"/>
    </svg>
  );

  const Botanical = () => (
    <svg className="login-botanical" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
      <ellipse cx="100" cy="100" rx="38" ry="70" strokeDasharray="2 4" />
      <ellipse cx="100" cy="100" rx="28" ry="55" />
      <ellipse cx="100" cy="100" rx="18" ry="38" />
      <circle cx="100" cy="100" r="4" fill="currentColor" />
    </svg>
  );

  /* ── Shared form content (used in both mobile card and desktop panel) ── */
  const formContent = (
    <>
      {/* Desktop-only: brand lockup */}
      <div className="login-desktop-brand-lockup">
        <div className="login-desktop-brand-icon">
          <Truck size={18} color="#22c55e" />
        </div>
        <span className="login-desktop-brand-text">Weeslie</span>
      </div>

      <div className="login-welcome-wrap">
        <h2 className="login-welcome">Welcome Back</h2>
        <p className="login-sub">Continue your journey with Weeslie.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="login-field">
          <label className="login-label" htmlFor="login-email">Email Address</label>
          <div className="login-input-wrapper">
            <Mail size={16} className="login-input-icon" />
            <input
              id="login-email"
              type="email"
              placeholder="curator@weeslie.com"
              value={form.email}
              onChange={handleChange("email")}
              autoComplete="email"
            />
          </div>
        </div>

        <div className="login-field">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label className="login-label" htmlFor="login-password">Password</label>
            <button type="button" className="login-forgot" onClick={onForgotPassword}>
              Forgot Password?
            </button>
          </div>
          <div className="login-input-wrapper">
            <Lock size={16} className="login-input-icon" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange("password")}
              autoComplete="current-password"
            />
            <button
              type="button"
              className="login-eye"
              onClick={() => setShowPassword((p) => !p)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button type="submit" className="login-btn" disabled={loading}>
          {loading ? "Signing in..." : "Login"}
          {!loading && <LogIn size={18} />}
        </button>

        <div className="login-divider"><span>OR LOGIN WITH</span></div>

        <div className="login-social-row">
          <button
            type="button"
            className="login-social-btn"
            onClick={handleGoogleLogin}
            disabled={socialLoading === "google"}
          >
            {socialLoading === "google" ? "Loading..." : (<><GoogleIcon /> Google</>)}
          </button>
          <button
            type="button"
            className="login-social-btn"
            onClick={handleAppleLogin}
            disabled={socialLoading === "apple"}
          >
            {socialLoading === "apple" ? "Loading..." : (<><AppleIcon /> Apple</>)}
          </button>
        </div>

        <p className="login-register">
          New to Weeslie?{" "}
          <button type="button" className="login-register-link" onClick={onCreateAccount}>
            Create an Account
          </button>
        </p>

        <div className="login-secured-bar"><span>Secured by Weeslie Tech</span></div>
      </form>
    </>
  );

  return (
    <>
      {/* ── MOBILE layout (< 1024px) ── */}
      <div className="login-page">
        <div className={`login-card ${mounted ? "login-card--visible" : ""}`}>
          <div className="login-header">
            <button className="login-back" onClick={onBack} aria-label="Go back">
              <ArrowLeft size={18} />
            </button>
            <span className="login-page-title">Login</span>
            <span className="login-theme-mobile"><ThemeToggle /></span>
          </div>

          <div className="login-logo-wrap">
            <div className="login-logo-circle"><Truck size={28} color="#22c55e" /></div>
            <span className="login-brand">Weeslie</span>
          </div>

          {formContent}
        </div>
      </div>

      {/* ── DESKTOP layout (≥ 1024px) ── */}
      <div className="login-desktop-theme-wrap"><ThemeToggle /></div>

      <aside className="login-left-panel">
        {formContent}
      </aside>

      <aside className="login-right-panel">
        <div className="login-brand-wrap">
          <Botanical />
          <h1 className="login-brand-title">Weeslie Sanctuary</h1>
          <p className="login-brand-subtitle">
            A digital ecosystem protected by advanced cryptography and minimalist design principles.
          </p>
        </div>
      </aside>

      <footer className="login-footer">
        <span className="login-footer-brand">WEESLIE</span>
        <nav className="login-footer-links">
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of Service</a>
          <a href="#security">Security Protocols</a>
        </nav>
        <span className="login-footer-copy">© 2024 Weeslie Technicality. All rights reserved.</span>
      </footer>
    </>
  );
}
