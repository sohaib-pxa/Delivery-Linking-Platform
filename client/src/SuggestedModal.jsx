import { useState, useEffect, useRef } from "react";
import { X, Users, Package, MapPin, Search } from "lucide-react";
import "./SuggestedModal.css";
import API_URL from "./services/http"
const statusColors = {
  pending:      { bg: "#fff7ed", color: "#c2410c", dot: "#f97316" },
  "in-transit": { bg: "#eff6ff", color: "#1d4ed8", dot: "#3b82f6" },
  delivered:    { bg: "#f0fdf4", color: "#166534", dot: "#22c55e" },
};

export default function SuggestedModal({ open, onClose, origin, destination, waypoints, postType }) {
  const [query, setQuery]         = useState("");
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");
  const inputRef = useRef(null);

  const bothFilled =
    postType === "originDestination" &&
    origin?.trim() &&
    destination?.trim();

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setError("");

    if (!bothFilled) {
      setShipments([]);
      return;
    }

    const fetchShipments = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const params = new URLSearchParams({
          origin: origin.trim(),
          destination: destination.trim(),
          waypoints: JSON.stringify(waypoints || []),
        });
        const res = await fetch(`${API_URL}/match/shipments?${params.toString()}`, {
          method: "GET",
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        if (!res.ok) throw new Error("Failed to load suggestions");
        const data = await res.json();
        setShipments(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Something went wrong");
        setShipments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchShipments();
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [open, origin, destination]);

  if (!open) return null;

  const filtered = shipments.filter(
    (s) =>
      s.label?.toLowerCase().includes(query.toLowerCase()) ||
      s.code?.toLowerCase().includes(query.toLowerCase()) ||
      s.origin?.toLowerCase().includes(query.toLowerCase()) ||
      s.destination?.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="sm-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sm-sheet">
        <div className="sm-handle" />

        <div className="sm-header">
          <div className="sm-header-left">
            <Users size={18} className="sm-header-icon" />
            <span className="sm-header-title">Suggested Shipments</span>
          </div>
          <button className="sm-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {bothFilled && (
          <div className="sm-route-pill">
            <MapPin size={12} />
            <span>{origin}</span>
            <span className="sm-tag-arrow">→</span>
            <MapPin size={12} />
            <span>{destination}</span>
          </div>
        )}

        {!bothFilled && (
          <div className="sm-warning">
            Please select both an origin and a destination first to see suggested shipments.
          </div>
        )}

        {bothFilled && (
          <>
            <div className="sm-search-row">
              <Search size={15} className="sm-search-icon" />
              <input
                ref={inputRef}
                className="sm-search"
                placeholder="Search shipments, codes, cities..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button className="sm-search-clear" onClick={() => setQuery("")}>
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="sm-list">
              {loading && <div className="sm-empty">Loading...</div>}

              {!loading && error && (
                <div className="sm-empty sm-empty--error">{error}</div>
              )}

              {!loading && !error && filtered.length === 0 && (
                <div className="sm-empty">No shipments found</div>
              )}

              {!loading && !error && filtered.map((s) => {
                const sc = statusColors[s.status] ?? statusColors.pending;
                return (
                  <div key={s.id} className="sm-item">
                    <div className="sm-shipment-icon">
                      <Package size={18} />
                    </div>
                    <div className="sm-item-body">
                      <div className="sm-shipment-top">
                        <span className="sm-item-name">{s.label}</span>
                        <span className="sm-shipment-code">{s.code}</span>
                      </div>
                      <div className="sm-item-tags">
                        <span className="sm-tag"><MapPin size={11} />{s.origin}</span>
                        <span className="sm-tag-arrow">→</span>
                        <span className="sm-tag"><MapPin size={11} />{s.destination}</span>
                      </div>
                      <div className="sm-item-tags" style={{ marginTop: 2 }}>
                        {s.weight && <span className="sm-tag"><Package size={11} />{s.weight}</span>}
                        {s.date   && <span className="sm-tag">{s.date}</span>}
                        <span className="sm-badge" style={{ background: sc.bg, color: sc.color }}>
                          <span className="sm-badge-dot" style={{ background: sc.dot }} />
                          {s.status === "in-transit"
                            ? "In Transit"
                            : s.status.charAt(0).toUpperCase() + s.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}