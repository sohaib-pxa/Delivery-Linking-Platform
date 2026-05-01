import React, { useState, useEffect, useRef } from "react";
import ThemeToggle from "./ThemeToggle";
import "./individualregscreen.css";
import { IndividualProfile } from "./services/profileService";
import { uploadPhoto } from "./services/uploadService";

const BackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M15 18L9 12L15 6" stroke="var(--text-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const wilayas = [
  "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Béjaïa", "Biskra", "Béchar", "Blida", "Bouira",
  "Tamanrasset", "Tébessa", "Tlemcen", "Tiaret", "Tizi Ouzou", "Algiers", "Djelfa", "Jijel", "Sétif", "Saïda",
  "Skikda", "Sidi Bel Abbès", "Annaba", "Guelma", "Constantine", "Médéa", "Mostaganem", "M'Sila", "Mascara",
  "Ouargla", "Oran", "El Bayadh", "Illizi", "Bordj Bou Arréridj", "Boumerdès", "El Tarf", "Tindouf", "Tissemsilt",
  "El Oued", "Khenchela", "Souk Ahras", "Tipaza", "Mila", "Aïn Defla", "Naâma", "Aïn Témouchent", "Ghardaïa",
  "Relizane", "Timimoun", "Bordj Badji Mokhtar", "Ouled Djellal", "Béni Abbès", "In Salah", "In Guezzam",
  "Touggourt", "Djanet", "El M'Ghair", "El Menia"
];

const filterWilayas = (query) => {
  const normalized = String(query || "").trim().toLowerCase();
  if (!normalized) return [];
  return wilayas.filter((wilaya) => wilaya.toLowerCase().includes(normalized)).slice(0, 10);
};

const WilayaAutocomplete = ({ value, onChange, placeholder, hasError }) => {
  const [inputValue, setInputValue] = useState(value || "");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setInputValue(value || "");
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const updateValue = (nextValue) => {
    setInputValue(nextValue);
    setSelectedIndex(-1);
    const filtered = filterWilayas(nextValue);
    setSuggestions(filtered);
    setShowSuggestions(filtered.length > 0);
    onChange(nextValue);
  };

  const handleSelectWilaya = (wilaya) => {
    setInputValue(wilaya);
    setSuggestions([]);
    setShowSuggestions(false);
    onChange(wilaya);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (event.key === "Enter" && selectedIndex >= 0) {
      event.preventDefault();
      handleSelectWilaya(suggestions[selectedIndex]);
    } else if (event.key === "Escape") {
      setShowSuggestions(false);
    }
  };

  return (
    <div className="ir-wilaya-autocomplete" ref={wrapperRef}>
      <div className="ir-wilaya-input-wrap">
        <input
          ref={inputRef}
          className={`ir-input ir-wilaya-input ${hasError ? "ir-input--error" : ""}`}
          type="text"
          placeholder={placeholder}
          value={inputValue}
          onChange={(event) => updateValue(event.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            const filtered = filterWilayas(inputValue);
            setSuggestions(filtered);
            setShowSuggestions(filtered.length > 0);
          }}
          autoComplete="off"
        />
        {inputValue ? (
          <button
            type="button"
            className="ir-wilaya-clear-btn"
            onClick={() => updateValue("")}
            aria-label="Clear wilaya"
          >
            ×
          </button>
        ) : null}
      </div>

      {showSuggestions && suggestions.length > 0 ? (
        <ul className="ir-wilaya-suggestions">
          {suggestions.map((wilaya, index) => (
            <li
              key={wilaya}
              className={`ir-wilaya-suggestion-item ${index === selectedIndex ? "selected" : ""}`}
              onClick={() => handleSelectWilaya(wilaya)}
            >
              <span className="ir-wilaya-suggestion-icon">⌂</span>
              <span>{wilaya}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};

export default function IndividualRegScreen({ onBack, onNext, onLogin }) {
  const [form, setForm] = useState({ fullName: "", nationalId: "", location: "" });
  const [photoFile, setPhotoFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 30);
    return () => clearTimeout(t);
  }, []);

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required.";
    if (!form.nationalId || form.nationalId.replace(/\D/g, "").length !== 10)
      e.nationalId = "National ID must contain exactly 10 digits.";
    return e;
  };

  const handleNext = async () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setSubmitError("");
    setSubmitting(true);

    try {
      const uploadedPhotoPath = photoFile ? await uploadPhoto(photoFile) : undefined;

      await IndividualProfile({
        full_Name: form.fullName.trim(),
        nin: form.nationalId.replace(/\D/g, ""),
        location: form.location.trim() || "Not provided",
        photo: uploadedPhotoPath,
      });

      if (onNext) onNext(form);
    } catch (err) {
      setSubmitError(err.message || "Failed to save individual profile.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (field, value) => {
    setForm(p => ({ ...p, [field]: value }));
    setErrors(p => ({ ...p, [field]: undefined }));
    setSubmitError("");
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0] || null;

    if (!file) {
      setPhotoFile(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      setSubmitError("Please choose a valid image file.");
      setPhotoFile(null);
      return;
    }

    setPhotoFile(file);
    setSubmitError("");
  };

  return (
    <div className="ir-screen">
      <div className={`ir-card ${mounted ? "ir-card--visible" : ""}`}>

        <div className="ir-header">
          <button className="ir-back-btn" onClick={onBack} type="button"><BackIcon /></button>
          <span className="ir-step-label">Step 2 of 3</span>
          <ThemeToggle />
        </div>

        <div className="ir-section-tag">
          Account Setup <span className="ir-step-tag">STEP 2 OF 3</span>
        </div>

        <div className="ir-progress-track">
          <div className="ir-progress-bar" style={{ width: mounted ? "66%" : "0%" }} />
        </div>

        <h1 className="ir-title">Individual Account</h1>
        <p className="ir-subtitle">Enter your personal details to complete your registration.</p>

        <div className="ir-field-group">
          <label className="ir-label">Full Name</label>
          <input className={`ir-input ${errors.fullName ? "ir-input--error" : ""}`}
            type="text" placeholder="e.g. Ahmed Benali"
            value={form.fullName} onChange={e => handleChange("fullName", e.target.value)} />
          {errors.fullName && <span className="ir-error ir-error--show">{errors.fullName}</span>}
        </div>

        <div className="ir-field-group">
          <label className="ir-label">National Identification Number</label>
          <input className={`ir-input ${errors.nationalId ? "ir-input--error" : ""}`}
            type="text" placeholder="e.g. 1000024568997503"
            value={form.nationalId} onChange={e => handleChange("nationalId", e.target.value)} maxLength={24} />
          {errors.nationalId && <span className="ir-error ir-error--show">{errors.nationalId}</span>}
        </div>

        <div className="ir-field-group">
          <label className="ir-label">Location</label>
          <WilayaAutocomplete
            value={form.location}
            onChange={(value) => handleChange("location", value)}
            placeholder="Search wilaya"
          />
        </div>

        <div className="ir-field-group">
          <label className="ir-label" htmlFor="individual-profile-photo">Profile Photo (optional)</label>
          <label className="ir-upload-box" htmlFor="individual-profile-photo">
            <span className="ir-upload-main">Choose profile photo</span>
            <span className="ir-upload-sub">PNG, JPG, WEBP</span>
          </label>
          <input
            id="individual-profile-photo"
            className="ir-file-input"
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
          />
          {photoFile ? <span className="ir-upload-selected">Selected: {photoFile.name}</span> : null}
        </div>

        <div className="ir-spacer" />

        {submitError && <span className="ir-error ir-error--show">{submitError}</span>}

        <button className="ir-next-btn" onClick={handleNext} disabled={submitting}>
          {submitting ? "Saving..." : "Next"}
        </button>

        <p className="ir-login-text">
          Already have an account?{" "}
          <button type="button" className="ir-login-link" onClick={onLogin}>Log in</button>
        </p>

      </div>
    </div>
  );
}