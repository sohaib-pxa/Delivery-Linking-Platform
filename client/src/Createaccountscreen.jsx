import React, { useState, useEffect } from "react";
import ThemeToggle from "./ThemeToggle";
import "./Createaccount.css";

const BrandMark = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <circle cx="14" cy="14" r="13" fill="#39ff14" />
    <path d="M8 14.2h6.2l1.6-2.5h3.4" stroke="#0d1117" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="10.5" cy="18.2" r="1.7" fill="#0d1117" />
    <circle cx="17.9" cy="18.2" r="1.7" fill="#0d1117" />
  </svg>
);

const BackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M15 18L9 12L15 6" stroke="var(--text-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const EyeOffIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M1 1l22 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const EyeOnIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
  </svg>
);

const PersonIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8"/>
    <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
  </svg>
);

const BusinessIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M3 21h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M3 10h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M5 10V21M9 10V21M15 10V21M19 10V21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M12 3L3 10h18L12 3z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const BotanicalIcon = () => (
  <svg viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="ca-botanical">
    <circle cx="110" cy="110" r="100" stroke="#C9A84C" strokeWidth="1" strokeDasharray="6 4" opacity="0.4"/>
    <circle cx="110" cy="110" r="70" stroke="#C9A84C" strokeWidth="0.8" opacity="0.2"/>
    <path d="M110 35 C145 65 145 155 110 185 C75 155 75 65 110 35Z" stroke="#C9A84C" strokeWidth="1.6" fill="none" opacity="0.8"/>
    <path d="M110 60 C132 82 132 138 110 160 C88 138 88 82 110 60Z" stroke="#C9A84C" strokeWidth="1" fill="none" opacity="0.45"/>
    <line x1="110" y1="35" x2="110" y2="185" stroke="#C9A84C" strokeWidth="0.6" opacity="0.2"/>
    <circle cx="110" cy="110" r="6" fill="#C9A84C" opacity="0.9"/>
  </svg>
);

export default function CreateAccountScreen({ onBack, onNext, onLogin, typeOnly = false }) {
  const [form, setForm] = useState({
    phone: "", email: "", password: "", confirmPassword: "", role: "Individual"
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 30);
    return () => clearTimeout(t);
  }, []);

  const validate = () => {
    if (typeOnly) return {};
    const e = {};
    if (!form.phone || form.phone.replace(/\D/g, "").length !== 10)
      e.phone = "Phone number must be exactly 10 digits.";
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Enter a valid email address.";
    if (!form.password || form.password.length < 10)
      e.password = "Password must be at least 10 characters.";
    if (form.confirmPassword !== form.password)
      e.confirmPassword = "Passwords do not match.";
    return e;
  };

  const handleNext = async () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitError("");
    setSubmitting(true);
    try {
      if (!typeOnly) {
        const mappedType = form.role === "Business" ? "BUSINESS" : "INDIVIDUAL";
        const cleanPhone = form.phone.replace(/\D/g, "");
        const pendingRegistration = {
          email: form.email.trim(),
          password: form.password,
          phone: cleanPhone,
          type: mappedType,
        };
        sessionStorage.setItem("pendingRegistration", JSON.stringify(pendingRegistration));
      }
      if (onNext) onNext(form.role);
    } catch {
      setSubmitError("Failed to keep registration data. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (field, value) => {
    setForm(p => ({ ...p, [field]: value }));
    setErrors(p => ({ ...p, [field]: undefined }));
    setSubmitError("");
  };

  return (
    <div className="ca-screen">

      {/* Single theme toggle — desktop only, fixed top-right corner */}
      <div className="ca-desktop-theme-wrap">
        <ThemeToggle />
      </div>

      <div className="ca-left-panel">
        <div className={`ca-card ${mounted ? "ca-card--visible" : ""}`}>

          <div className="ca-desktop-brand-lockup" aria-hidden="true">
            <BrandMark />
            <span className="ca-desktop-brand-text">Weeslie</span>
          </div>

          {/* Mobile header — back button + step label only, NO ThemeToggle here */}
          <div className="ca-header">
            <button className="ca-back-btn" onClick={onBack} type="button"><BackIcon /></button>
            <span className="ca-step-label">{typeOnly ? "Google setup" : "Step 1 of 3"}</span>
            {/* Mobile theme toggle lives here, hidden on desktop via CSS */}
            <span className="ca-theme-mobile"><ThemeToggle /></span>
          </div>

          <div className="ca-section-tag">
            Account Setup <span className="ca-step-tag">{typeOnly ? "GOOGLE" : "STEP 1 OF 3"}</span>
          </div>

          <div className="ca-progress-track">
            <div className="ca-progress-bar" style={{ width: mounted ? (typeOnly ? "50%" : "33%") : "0%" }} />
          </div>

          <h1 className="ca-title">{typeOnly ? "Choose Account Type" : "Initiate Membership"}</h1>
          <p className="ca-subtitle">
            {typeOnly
              ? "Select Individual or Business to complete your Google account setup."
              : "Join the circle of Weeslie curators."}
          </p>

          <div className="ca-field-group ca-role-field-group">
            <label className="ca-label">Select Role</label>
            <div className="ca-role-group">
              <button className={`ca-role-btn ${form.role === "Individual" ? "ca-role-btn--active" : ""}`}
                onClick={() => handleChange("role", "Individual")} type="button">
                <span className="ca-role-icon"><PersonIcon /></span>Individual
              </button>
              <button className={`ca-role-btn ${form.role === "Business" ? "ca-role-btn--active" : ""}`}
                onClick={() => handleChange("role", "Business")} type="button">
                <span className="ca-role-icon"><BusinessIcon /></span>Business
              </button>
            </div>
          </div>

          {!typeOnly ? (
            <div className="ca-fields-grid">
              <div className="ca-field-group">
                <label className="ca-label">Email Address</label>
                <input className={`ca-input ${errors.email ? "ca-input--error" : ""}`}
                  type="email" placeholder="curator@weeslie.com"
                  value={form.email} onChange={e => handleChange("email", e.target.value)}/>
                {errors.email && <span className="ca-error ca-error--show">{errors.email}</span>}
              </div>

              <div className="ca-field-group">
                <label className="ca-label">Phone Number</label>
                <input className={`ca-input ${errors.phone ? "ca-input--error" : ""}`}
                  type="tel" placeholder="+1 (555) 000-0000"
                  value={form.phone} onChange={e => handleChange("phone", e.target.value)} maxLength={14}/>
                {errors.phone && <span className="ca-error ca-error--show">{errors.phone}</span>}
              </div>

              <div className="ca-field-group">
                <label className="ca-label">Password</label>
                <div className="ca-input-wrap">
                  <input className={`ca-input ca-input--icon ${errors.password ? "ca-input--error" : ""}`}
                    type={showPassword ? "text" : "password"} placeholder="••••••••"
                    value={form.password} onChange={e => handleChange("password", e.target.value)}/>
                  <button className="ca-eye-btn" onClick={() => setShowPassword(v => !v)} type="button">
                    {showPassword ? <EyeOnIcon /> : <EyeOffIcon />}
                  </button>
                </div>
                {errors.password && <span className="ca-error ca-error--show">{errors.password}</span>}
              </div>

              <div className="ca-field-group">
                <label className="ca-label">Confirm Password</label>
                <div className="ca-input-wrap">
                  <input className={`ca-input ca-input--icon ${errors.confirmPassword ? "ca-input--error" : ""}`}
                    type={showConfirm ? "text" : "password"} placeholder="••••••••"
                    value={form.confirmPassword} onChange={e => handleChange("confirmPassword", e.target.value)}/>
                  <button className="ca-eye-btn" onClick={() => setShowConfirm(v => !v)} type="button">
                    {showConfirm ? <EyeOnIcon /> : <EyeOffIcon />}
                  </button>
                </div>
                {errors.confirmPassword && <span className="ca-error ca-error--show">{errors.confirmPassword}</span>}
              </div>
            </div>
          ) : null}

          {submitError && <span className="ca-error ca-error--show">{submitError}</span>}

          <button className="ca-next-btn" onClick={handleNext} disabled={submitting}>
            {submitting ? "Creating..." : "Next"}
          </button>

          {!typeOnly ? (
            <p className="ca-login-text">
              Already have an account?{" "}
              <button type="button" className="ca-login-link" onClick={onLogin}>Log in</button>
            </p>
          ) : null}

        </div>
      </div>

      <div className="ca-right-panel" aria-hidden="true">
        <div className="ca-brand-wrap">
          <BotanicalIcon />
          <h2 className="ca-brand-title">Weeslie Sanctuary</h2>
          <p className="ca-brand-subtitle">
            A digital ecosystem protected by advanced
            cryptography and minimalist design principles.
          </p>
          <span className="ca-brand-badge">Secured by Weeslie Tech</span>
        </div>
      </div>

      <footer className="ca-footer" aria-hidden="true">
        <div className="ca-footer-brand">WEESLIE</div>
        <nav className="ca-footer-links">
          <a href="/">Privacy Policy</a>
          <a href="/">Terms of Service</a>
          <a href="/">Security Protocols</a>
        </nav>
        <div className="ca-footer-copy">© 2024 WEESLIE TECHNICALITY. ALL RIGHTS RESERVED.</div>
      </footer>
    </div>
  );
}