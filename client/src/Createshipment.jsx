import React, { useEffect, useMemo, useRef, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import "./Createshipment.css";
import { createShipment } from "./services/shipmentService";
import { uploadPhoto } from "./services/uploadService";

const priorities = ["Normal", "High", "Urgent"];

const algerianCities = [
    "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Béjaïa", "Biskra", "Béchar", "Blida", "Bouira",
    "Tamanrasset", "Tébessa", "Tlemcen", "Tiaret", "Tizi Ouzou", "Algiers", "Djelfa", "Jijel", "Sétif", "Saïda",
    "Skikda", "Sidi Bel Abbès", "Annaba", "Guelma", "Constantine", "Médéa", "Mostaganem", "M'Sila", "Mascara",
    "Ouargla", "Oran", "El Bayadh", "Illizi", "Bordj Bou Arréridj", "Boumerdès", "El Tarf", "Tindouf", "Tissemsilt",
    "El Oued", "Khenchela", "Souk Ahras", "Tipaza", "Mila", "Aïn Defla", "Naâma", "Aïn Témouchent", "Ghardaïa",
    "Relizane", "Timimoun", "Bordj Badji Mokhtar", "Ouled Djellal", "Béni Abbès", "In Salah", "In Guezzam",
    "Touggourt", "Djanet", "El M'Ghair", "El Menia"
];

const productTypes = [
    { id: "small_parcels", label: "Small Parcels", sub: "Camionnette", emoji: "📦" },
    { id: "furniture", label: "Furniture", sub: "Fourgon", emoji: "🛋️" },
    { id: "electronics", label: "Electronics / Fragile", sub: "Fourgon Fermé", emoji: "🖥️" },
    { id: "perishables", label: "Perishables / Food", sub: "Frigo", emoji: "🧊" },
    { id: "agricultural", label: "Agricultural Products", sub: "Maraîcher", emoji: "🌾" },
    { id: "construction", label: "Construction Materials", sub: "Camion à ridelles", emoji: "🧱" },
    { id: "industrial", label: "Industrial / Bulk", sub: "Semi-remorque", emoji: "🏭" },
    { id: "liquids", label: "Liquids & Chemicals", sub: "Citerne", emoji: "🧪" },
    { id: "livestock", label: "Livestock", sub: "Camion à Bétail", emoji: "🐄" },
    { id: "towing", label: "Towing & Recovery", sub: "Dépanneuse", emoji: "🔧" },
];

const vehicleTypes = [
    { id: "small_van", label: "Small Van", sub: "Camionnette", emoji: "🚐" },
    { id: "fourgon", label: "Fourgon", sub: "Fourgon", emoji: "🚛" },
    { id: "closed_box", label: "Closed Box Van", sub: "Fourgon Fermé", emoji: "🚚" },
    { id: "refrigerated", label: "Refrigerated Truck", sub: "Frigo", emoji: "❄️" },
    { id: "open_slat", label: "Open-Slat Truck", sub: "Maraîcher", emoji: "🌿" },
    { id: "dropside", label: "Dropside Truck", sub: "Camion à ridelles", emoji: "🏗️" },
    { id: "semi", label: "Semi-trailer", sub: "Semi-remorque", emoji: "🚜" },
    { id: "tanker", label: "Tanker", sub: "Citerne", emoji: "🛢️" },
    { id: "livestock_carrier", label: "Livestock Carrier", sub: "Camion à Bétail", emoji: "🐄" },
    { id: "tow_truck", label: "Tow Truck", sub: "Dépanneuse", emoji: "🔧" },
    { id: "flatbed", label: "Flatbed Truck", sub: "Plateau", emoji: "🚛" },
    { id: "tipper", label: "Tipper Truck", sub: "Benne", emoji: "⛏️" },
    { id: "crane", label: "Crane Truck", sub: "Camion Grue", emoji: "🏗️" },
    { id: "concrete", label: "Concrete Mixer", sub: "Toupie / Malaxeur", emoji: "🔄" },
    { id: "car_transporter", label: "Car Transporter", sub: "Porte-voiture", emoji: "🚗" },
    { id: "motorcycle", label: "Motorcycle Courier", sub: "Coursier Moto", emoji: "🏍️" },
    { id: "pickup", label: "Pickup Truck", sub: "Pick-up", emoji: "🛻" },
    { id: "container", label: "Container Truck", sub: "Porte-conteneur", emoji: "📦" },
    { id: "bulk_carrier", label: "Bulk Carrier", sub: "Vrac", emoji: "⚙️" },
    { id: "medical", label: "Medical Transport", sub: "Transport Médical", emoji: "🏥" },
];

const SidebarIcon = ({ children }) => <span className="cs-sidebar-icon">{children}</span>;

const CityAutocomplete = ({ value, onChange, placeholder }) => {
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

    const handleInputChange = (event) => {
        const newValue = event.target.value;
        setInputValue(newValue);
        setSelectedIndex(-1);

        if (newValue.length > 0) {
            const filtered = algerianCities.filter((city) => city.toLowerCase().includes(newValue.toLowerCase()));
            setSuggestions(filtered.slice(0, 10));
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }

        onChange(newValue);
    };

    const handleSelectCity = (city) => {
        setInputValue(city);
        setSuggestions([]);
        setShowSuggestions(false);
        onChange(city);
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
            handleSelectCity(suggestions[selectedIndex]);
        } else if (event.key === "Escape") {
            setShowSuggestions(false);
        }
    };

    return (
        <div className="city-autocomplete-cs" ref={wrapperRef}>
            <div className="cs-input-icon-wrap">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="cs-input-icon">
                    <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" />
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="currentColor" strokeWidth="2" />
                </svg>
                <input
                    ref={inputRef}
                    type="text"
                    className="cs-input cs-input--with-icon"
                    placeholder={placeholder}
                    value={inputValue}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    onFocus={() => inputValue.length > 0 && setShowSuggestions(true)}
                    autoComplete="off"
                />
            </div>
            {showSuggestions && suggestions.length > 0 && (
                <ul className="city-suggestions-cs">
                    {suggestions.map((city, index) => (
                        <li
                            key={city}
                            className={`city-suggestion-item-cs ${index === selectedIndex ? "selected" : ""}`}
                            onClick={() => handleSelectCity(city)}
                        >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="city-suggestion-icon-cs">
                                <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" />
                                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="currentColor" strokeWidth="2" />
                            </svg>
                            <span>{city}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default function CreateShipment({ onBack, onCreated }) {
    const [form, setForm] = useState({
        title: "",
        category: "",
        weight: "",
        volume: "",
        quantity: "",
        price: "",
        pickup: "",
        delivery: "",
        date: "",
        time: "",
        priority: "Normal",
        description: "",
        vehicles: [],
    });
    const [photos, setPhotos] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setMounted(true), 30);
        return () => clearTimeout(timer);
    }, []);

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        setError("");
    };

    const toggleVehicle = (id) => {
        setForm((prev) => ({
            ...prev,
            vehicles: prev.vehicles.includes(id)
                ? prev.vehicles.filter((vehicleId) => vehicleId !== id)
                : [...prev.vehicles, id],
        }));
    };

    const handlePhotosChange = (event) => {
        const files = Array.from(event.target.files || []);
        setPhotos(files.slice(0, 5));
    };

    const isValidCity = (city) => {
        if (!city || city.trim() === "") return false;
        return algerianCities.some((validCity) => validCity.toLowerCase() === city.toLowerCase().trim());
    };

    const selectedProduct = useMemo(
        () => productTypes.find((product) => product.id === form.category),
        [form.category]
    );

    const selectedVehicles = useMemo(
        () => vehicleTypes.filter((vehicle) => form.vehicles.includes(vehicle.id)),
        [form.vehicles]
    );

    const handleSubmit = async () => {
        const isValid =
            form.title &&
            form.category &&
            form.weight &&
            form.volume &&
            form.pickup &&
            form.delivery &&
            form.date &&
            form.time &&
            form.priority;

        if (!isValid) {
            setError("Please fill in all required fields.");
            return;
        }

        if (!isValidCity(form.pickup)) {
            setError(`"${form.pickup}" is not a valid Algerian city. Please choose from the list.`);
            return;
        }

        if (!isValidCity(form.delivery)) {
            setError(`"${form.delivery}" is not a valid Algerian city. Please choose from the list.`);
            return;
        }

        const volume = Number(form.volume);
        const weight = Number(form.weight);
        const quantity = Number(form.quantity) || 0;
        const token = localStorage.getItem("token");

        if (!token) {
            setError("Please login first.");
            return;
        }

        if (!Number.isFinite(volume) || !Number.isFinite(weight) || volume <= 0 || weight <= 0) {
            setError("Weight and volume must be positive numbers.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setSuccess(false);

            const photoData = photos[0] ? await uploadPhoto(photos[0]) : null;

            const payload = {
                title: form.title.trim(),
                category: selectedProduct?.label || form.category,
                photo: photoData,
                origin: form.pickup.trim(),
                destination: form.delivery.trim(),
                volume,
                weight,
                quantity,
                price: Number(form.price) || 0,
                date: form.date,
                time: form.time,
                priority: form.priority,
                vehicles: form.vehicles,
                special_Information: form.description.trim() || null,
            };

            const createdShipment = await createShipment(payload);

            setSuccess(true);
            setForm({
                title: "",
                category: "",
                weight: "",
                volume: "",
                quantity: "",
                price: "",
                pickup: "",
                delivery: "",
                date: "",
                time: "",
                priority: "Normal",
                description: "",
                vehicles: [],
            });
            setPhotos([]);

            const createdId = createdShipment?.shipment_ID ?? createdShipment?.id ?? createdShipment?._id;
            if (onCreated && createdId != null) {
                onCreated(createdId);
            }
        } catch (requestError) {
            setError(requestError.message || "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const summaryItems = [
        { label: "Title", value: form.title || "Untitled shipment" },
        { label: "Product", value: selectedProduct?.label || "Select a type" },
        { label: "Vehicles", value: selectedVehicles.length ? `${selectedVehicles.length} selected` : "No vehicles selected" },
        { label: "Route", value: form.pickup && form.delivery ? `${form.pickup} → ${form.delivery}` : "Pick a route" },
        { label: "Priority", value: form.priority },
        { label: "Media", value: photos.length ? `${photos.length} photo${photos.length > 1 ? "s" : ""}` : "None" },
    ];

    const DesktopSidebar = () => (
        <aside className="cs-sidebar">
            <div className="cs-sidebar-profile">
                <div className="cs-sidebar-avatar">CS</div>
                <div className="cs-sidebar-user">
                    <span className="cs-sidebar-name">Create Shipment</span>
                    <span className="cs-sidebar-email">Plan a delivery in detail</span>
                </div>
            </div>

            <nav className="cs-sidebar-nav" aria-label="Create shipment sections">
                <button type="button" className="cs-sidebar-nav-item cs-sidebar-nav-item--active">
                    <SidebarIcon>◌</SidebarIcon>
                    <span>Shipment</span>
                </button>
                <button type="button" className="cs-sidebar-nav-item">
                    <SidebarIcon>◌</SidebarIcon>
                    <span>Products</span>
                </button>
                <button type="button" className="cs-sidebar-nav-item">
                    <SidebarIcon>◌</SidebarIcon>
                    <span>Vehicles</span>
                </button>
                <button type="button" className="cs-sidebar-nav-item">
                    <SidebarIcon>◌</SidebarIcon>
                    <span>Schedule</span>
                </button>
                <button type="button" className="cs-sidebar-nav-item">
                    <SidebarIcon>◌</SidebarIcon>
                    <span>Attachments</span>
                </button>
                <button type="button" className="cs-sidebar-nav-item" onClick={onBack}>
                    <SidebarIcon>←</SidebarIcon>
                    <span>Back</span>
                </button>
            </nav>

            <div className="cs-sidebar-support">
                <p className="cs-sidebar-support-label">Need help?</p>
                <p className="cs-sidebar-support-title">Support 24/7</p>
                <button type="button" className="cs-sidebar-contact-btn">Contact</button>
            </div>
        </aside>
    );

    const DesktopLayout = () => (
        <div className="cs-desktop-shell">
            <DesktopSidebar />

            <div className="cs-desktop-main">
                <header className="cs-desktop-header">
                    <div className="cs-desktop-header-left">
                        <button className="cs-back-btn" onClick={onBack} type="button">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>
                        <div>
                            <p className="cs-desktop-kicker">Shipment builder</p>
                            <h2 className="cs-desktop-title">Create Shipment</h2>
                        </div>
                    </div>
                    <ThemeToggle />
                </header>

                <div className="cs-desktop-content">
                    <div className="cs-desktop-grid">
                        <section className="cs-form-panel">
                            <div className="cs-section-header">
                                <span className="cs-section-dot" />
                                <span className="cs-section-label">SHIPMENT INFORMATION</span>
                            </div>

                            <div className="cs-field">
                                <label className="cs-label">Title</label>
                                <input
                                    className="cs-input"
                                    type="text"
                                    placeholder="Shipment title"
                                    value={form.title}
                                    onChange={(event) => handleChange("title", event.target.value)}
                                />
                            </div>

                            <div className="cs-field">
                                <div className="cs-grid-header">
                                    <label className="cs-label">Product Type</label>
                                    <span className="cs-select-one-badge">SELECT ONE</span>
                                </div>
                                <div className="cs-card-grid cs-card-grid--products">
                                    {productTypes.map((product) => (
                                        <button
                                            key={product.id}
                                            type="button"
                                            className={`cs-type-card ${form.category === product.id ? "cs-type-card--selected" : ""}`}
                                            onClick={() => handleChange("category", product.id)}
                                        >
                                            <span className="cs-type-card-emoji">{product.emoji}</span>
                                            <span className="cs-type-card-label">{product.label}</span>
                                            <span className="cs-type-card-sub">{product.sub}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="cs-field">
                                <div className="cs-grid-header">
                                    <label className="cs-label">Possible Vehicles</label>
                                    <span className="cs-select-one-badge">SELECT ONE OR MORE</span>
                                </div>
                                <div className="cs-card-grid cs-card-grid--vehicles">
                                    {vehicleTypes.map((vehicle) => (
                                        <button
                                            key={vehicle.id}
                                            type="button"
                                            className={`cs-type-card ${form.vehicles.includes(vehicle.id) ? "cs-type-card--selected" : ""}`}
                                            onClick={() => toggleVehicle(vehicle.id)}
                                        >
                                            <span className="cs-type-card-emoji">{vehicle.emoji}</span>
                                            <span className="cs-type-card-label">{vehicle.label}</span>
                                            <span className="cs-type-card-sub">{vehicle.sub}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </section>

                        <aside className="cs-summary-panel">
                            <div className="cs-panel-card cs-panel-card--sticky">
                                <div className="cs-summary-card">
                                    <p className="cs-summary-kicker">Live shipment summary</p>
                                    <h3 className="cs-summary-title">Ready to post</h3>
                                    <div className="cs-summary-list">
                                        {summaryItems.map((item) => (
                                            <div key={item.label} className="cs-summary-row">
                                                <span className="cs-summary-label">{item.label}</span>
                                                <span className="cs-summary-value">{item.value}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="cs-field cs-field--compact">
                                    <label className="cs-label">Quantity (units)</label>
                                    <div className="cs-input-suffix-wrap">
                                        <input
                                            className="cs-input"
                                            type="number"
                                            placeholder="0"
                                            value={form.quantity}
                                            onChange={(event) => handleChange("quantity", event.target.value)}
                                        />
                                        <span className="cs-suffix">PCS</span>
                                    </div>
                                </div>

                                <div className="cs-field-row">
                                    <div className="cs-field cs-field--half cs-field--compact">
                                        <label className="cs-label">Weight (kg)</label>
                                        <div className="cs-input-suffix-wrap">
                                            <input
                                                className="cs-input"
                                                type="number"
                                                placeholder="0.0"
                                                value={form.weight}
                                                onChange={(event) => handleChange("weight", event.target.value)}
                                            />
                                            <span className="cs-suffix">KG</span>
                                        </div>
                                    </div>
                                    <div className="cs-field cs-field--half cs-field--compact">
                                        <label className="cs-label">Volume (m³)</label>
                                        <div className="cs-input-suffix-wrap">
                                            <input
                                                className="cs-input"
                                                type="number"
                                                placeholder="0.0"
                                                value={form.volume}
                                                onChange={(event) => handleChange("volume", event.target.value)}
                                            />
                                            <span className="cs-suffix">M³</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="cs-field cs-field--compact">
                                    <label className="cs-label">Price (DZD)</label>
                                    <div className="cs-input-suffix-wrap">
                                        <input
                                            className="cs-input"
                                            type="number"
                                            placeholder="0.00"
                                            value={form.price}
                                            onChange={(event) => handleChange("price", event.target.value)}
                                        />
                                        <span className="cs-suffix">DZD</span>
                                    </div>
                                </div>

                                <div className="cs-field cs-field--compact">
                                    <label className="cs-label">Priority</label>
                                    <div className="cs-select-wrap">
                                        <select className="cs-select" value={form.priority} onChange={(event) => handleChange("priority", event.target.value)}>
                                            {priorities.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
                                        </select>
                                        <svg className="cs-select-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none">
                                            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </div>
                                </div>

                                <div className="cs-field cs-field--compact">
                                    <label className="cs-label">Description / Special Information</label>
                                    <textarea
                                        className="cs-input cs-textarea"
                                        rows={3}
                                        placeholder="Any fragile notes, handling instructions, or extra details"
                                        value={form.description}
                                        onChange={(event) => handleChange("description", event.target.value)}
                                    />
                                </div>

                                <div className="cs-field cs-field--compact">
                                    <label className="cs-label" htmlFor="cs-photos-desktop">Photos</label>
                                    <label className="cs-upload-box" htmlFor="cs-photos-desktop">
                                        <span className="cs-upload-main">Upload photos</span>
                                        <span className="cs-upload-sub">PNG, JPG, WEBP</span>
                                    </label>
                                    <input
                                        id="cs-photos-desktop"
                                        className="cs-file-input"
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={handlePhotosChange}
                                    />
                                    {photos.length > 0 && <p className="cs-upload-selected">{photos.length} photo(s) selected</p>}
                                </div>

                                <div className="cs-section-header cs-section-header--spaced">
                                    <span className="cs-section-dot" />
                                    <span className="cs-section-label">LOGISTICS & SCHEDULE</span>
                                </div>

                                <div className="cs-field cs-field--compact">
                                    <label className="cs-label">Pickup Location</label>
                                    <CityAutocomplete value={form.pickup} onChange={(value) => handleChange("pickup", value)} placeholder="Source address" />
                                </div>

                                <div className="cs-field cs-field--compact">
                                    <label className="cs-label">Delivery Location</label>
                                    <CityAutocomplete value={form.delivery} onChange={(value) => handleChange("delivery", value)} placeholder="Destination address" />
                                </div>

                                <div className="cs-schedule-card">
                                    <div className="cs-schedule-header">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                            <rect x="3" y="4" width="18" height="18" rx="2" stroke="#22c55e" strokeWidth="2" />
                                            <line x1="16" y1="2" x2="16" y2="6" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" />
                                            <line x1="8" y1="2" x2="8" y2="6" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" />
                                            <line x1="3" y1="10" x2="21" y2="10" stroke="#22c55e" strokeWidth="2" />
                                        </svg>
                                        <span className="cs-schedule-title">Schedule Pickup</span>
                                    </div>
                                    <div className="cs-schedule-row">
                                        <div className="cs-schedule-field">
                                            <label className="cs-schedule-label">DATE</label>
                                            <input className="cs-schedule-input" type="date" value={form.date} onChange={(event) => handleChange("date", event.target.value)} />
                                        </div>
                                        <div className="cs-schedule-field">
                                            <label className="cs-schedule-label">TIME</label>
                                            <input className="cs-schedule-input" type="time" value={form.time} onChange={(event) => handleChange("time", event.target.value)} />
                                        </div>
                                    </div>
                                </div>

                                {error && <div className="cs-feedback cs-feedback--error">{error}</div>}
                                {success && <div className="cs-feedback cs-feedback--success">Shipment posted successfully!</div>}

                                <button className="cs-submit-btn" onClick={handleSubmit} disabled={loading}>
                                    Post Shipment
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                        <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </button>
                            </div>
                        </aside>
                    </div>
                </div>
            </div>
        </div>
    );

    const MobileLayout = () => (
        <div className="cs-mobile-layout">
            <div className="cs-body">
                <div className="cs-section-header">
                    <span className="cs-section-dot" />
                    <span className="cs-section-label">SHIPMENT INFORMATION</span>
                </div>

                <div className="cs-field">
                    <label className="cs-label">Shipment Title</label>
                    <input className="cs-input" type="text" placeholder="e.g. Office Desk & Chairs" value={form.title} onChange={(event) => handleChange("title", event.target.value)} />
                </div>

                <div className="cs-field">
                    <label className="cs-label">Category</label>
                    <div className="cs-select-wrap">
                        <select className="cs-select" value={form.category} onChange={(event) => handleChange("category", event.target.value)}>
                            <option value="">Select Category</option>
                            {productTypes.map((product) => <option key={product.id} value={product.id}>{product.label}</option>)}
                        </select>
                        <svg className="cs-select-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                </div>

                <div className="cs-field-row">
                    <div className="cs-field cs-field--half">
                        <label className="cs-label">Weight (kg)</label>
                        <div className="cs-input-suffix-wrap">
                            <input className="cs-input" type="number" placeholder="0.0" value={form.weight} onChange={(event) => handleChange("weight", event.target.value)} />
                            <span className="cs-suffix">KG</span>
                        </div>
                    </div>
                    <div className="cs-field cs-field--half">
                        <label className="cs-label">Volume (m³)</label>
                        <div className="cs-input-suffix-wrap">
                            <input className="cs-input" type="number" placeholder="0.0" value={form.volume} onChange={(event) => handleChange("volume", event.target.value)} />
                            <span className="cs-suffix">M³</span>
                        </div>
                    </div>
                </div>

                <div className="cs-field">
                    <label className="cs-label">Priority</label>
                    <div className="cs-select-wrap">
                        <select className="cs-select" value={form.priority} onChange={(event) => handleChange("priority", event.target.value)}>
                            {priorities.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
                        </select>
                        <svg className="cs-select-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                </div>

                <div className="cs-field">
                    <label className="cs-label">Description / Special Information</label>
                    <textarea className="cs-input cs-textarea" rows={3} placeholder="Any fragile notes, handling instructions, or extra details" value={form.description} onChange={(event) => handleChange("description", event.target.value)} />
                </div>

                <div className="cs-field">
                    <label className="cs-label" htmlFor="cs-photos-mobile">Photos</label>
                    <label className="cs-upload-box" htmlFor="cs-photos-mobile">
                        <span className="cs-upload-main">Upload photos</span>
                    </label>
                    <input id="cs-photos-mobile" className="cs-file-input" type="file" accept="image/*" multiple onChange={handlePhotosChange} />
                    {photos.length > 0 && <p className="cs-upload-selected">{photos.length} photo(s) selected</p>}
                </div>

                <div className="cs-section-header">
                    <span className="cs-section-dot" />
                    <span className="cs-section-label">LOGISTICS & SCHEDULE</span>
                </div>

                <div className="cs-field">
                    <label className="cs-label">Pickup Location</label>
                    <CityAutocomplete value={form.pickup} onChange={(value) => handleChange("pickup", value)} placeholder="Source address" />
                </div>

                <div className="cs-field">
                    <label className="cs-label">Delivery Location</label>
                    <CityAutocomplete value={form.delivery} onChange={(value) => handleChange("delivery", value)} placeholder="Destination address" />
                </div>

                <div className="cs-schedule-card">
                    <div className="cs-schedule-header">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                            <rect x="3" y="4" width="18" height="18" rx="2" stroke="#22c55e" strokeWidth="2" />
                            <line x1="16" y1="2" x2="16" y2="6" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" />
                            <line x1="8" y1="2" x2="8" y2="6" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" />
                            <line x1="3" y1="10" x2="21" y2="10" stroke="#22c55e" strokeWidth="2" />
                        </svg>
                        <span className="cs-schedule-title">Schedule Pickup</span>
                    </div>
                    <div className="cs-schedule-row">
                        <div className="cs-schedule-field">
                            <label className="cs-schedule-label">DATE</label>
                            <input className="cs-schedule-input" type="date" value={form.date} onChange={(event) => handleChange("date", event.target.value)} />
                        </div>
                        <div className="cs-schedule-field">
                            <label className="cs-schedule-label">TIME</label>
                            <input className="cs-schedule-input" type="time" value={form.time} onChange={(event) => handleChange("time", event.target.value)} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="cs-footer">
                {error && <div className="cs-feedback cs-feedback--error">{error}</div>}
                {success && <div className="cs-feedback cs-feedback--success">Shipment posted successfully!</div>}
                <button className="cs-submit-btn" onClick={handleSubmit} disabled={loading}>
                    Post Shipment
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>
            </div>
        </div>
    );

    return (
        <div className="cs-screen">
            <div className={`cs-container ${mounted ? "cs-container--visible" : ""}`}>
                <div className="cs-header cs-mobile-header">
                    <button className="cs-back-btn" onClick={onBack} type="button">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                            <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>
                    <h2 className="cs-title">Create Shipment</h2>
                    <ThemeToggle />
                </div>

                <div className="cs-show-mobile">
                    <MobileLayout />
                </div>
                <div className="cs-show-desktop">
                    <DesktopLayout />
                </div>
            </div>
        </div>
    );
}
