import React, { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import logoSvg from "./photo/Logo.svg";
import "./Dashboard.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:4000/api";
const DASHBOARD_STATS_ENDPOINT = "/dashboard/stats";

const BellIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const SearchIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
        <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
);

const HomeIcon = ({ active }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M3 12L12 3L21 12V21H15V15H9V21H3V12Z" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill={active ? "rgba(34,197,94,0.1)" : "none"} />
    </svg>
);

const TruckIcon = ({ active }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="5.5" cy="18.5" r="2.5" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" />
        <circle cx="18.5" cy="18.5" r="2.5" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" />
    </svg>
);

const RouteIcon = ({ active }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const ProfileIcon = ({ active }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="8" r="4" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" />
        <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" strokeLinecap="round" />
    </svg>
);

const VehicleIcon = ({ active }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <rect x="1" y="7" width="15" height="10" rx="2" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" />
        <path d="M16 10h3l3 3v4h-6v-7z" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="5" cy="18" r="2" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" />
        <circle cx="18" cy="18" r="2" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" />
    </svg>
);

const ChatIcon = ({ active }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const ToolboxIcon = ({ active }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const SubscriptionIcon = ({ active }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <rect x="1" y="4" width="22" height="16" rx="2" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" />
        <line x1="1" y1="10" x2="23" y2="10" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" />
    </svg>
);

const SettingsIcon = ({ active }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="3" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" />
    </svg>
);

const AdminIcon = ({ active }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M12 2L3 7l9 5 9-5-9-5z" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 17l9 5 9-5M3 12l9 5 9-5" stroke={active ? "#22c55e" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

function DonutChart({ delivered = 62, inTransit = 28, pending = 10 }) {
    const r = 54;
    const cx = 64;
    const cy = 64;
    const circ = 2 * Math.PI * r;
    const deliveredLen = (delivered / 100) * circ;
    const transitLen = (inTransit / 100) * circ;
    const pendingLen = (pending / 100) * circ;

    return (
        <svg width="128" height="128" viewBox="0 0 128 128">
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--border-color)" strokeWidth="18" />
            <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke="#22c55e"
                strokeWidth="18"
                strokeDasharray={`${deliveredLen} ${circ - deliveredLen}`}
                strokeDashoffset={circ * 0.25}
                strokeLinecap="butt"
                transform="rotate(-90 64 64)"
            />
            <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke="#166534"
                strokeWidth="18"
                strokeDasharray={`${transitLen} ${circ - transitLen}`}
                strokeDashoffset={circ * 0.25 - deliveredLen}
                strokeLinecap="butt"
                transform="rotate(-90 64 64)"
            />
            <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke="#dcfce7"
                strokeWidth="18"
                strokeDasharray={`${pendingLen} ${circ - pendingLen}`}
                strokeDashoffset={circ * 0.25 - deliveredLen - transitLen}
                strokeLinecap="butt"
                transform="rotate(-90 64 64)"
            />
        </svg>
    );
}

function BarChart({ data }) {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const max = Math.max(...data, 1);

    return (
        <div className="db-bar-chart">
            {data.map((value, index) => (
                <div key={index} className="db-bar-col">
                    <div className="db-bar-wrap">
                        <div className="db-bar" style={{ height: `${(value / max) * 100}%` }} />
                    </div>
                    <span className="db-bar-label">{days[index]}</span>
                </div>
            ))}
        </div>
    );
}

export default function Dashboard({ onNavigate, userName = "User", userRole = "USER", hasUnreadNotifications = false }) {
    const [activeTab, setActiveTab] = useState("home");
    const [activeShipments, setActiveShipments] = useState(0);
    const [activeRoutes, setActiveRoutes] = useState(0);
    const [totalDeliveries, setTotalDeliveries] = useState(0);
    const [recentShipments, setRecentShipments] = useState([]);
    const [weekData, setWeekData] = useState([4, 7, 5, 9, 6, 8, 5]);
    const [chartPeriod, setChartPeriod] = useState("week");
    const [shipmentShare, setShipmentShare] = useState({ delivered: 62, inTransit: 28, pending: 10 });
    const [isStatsLoading, setIsStatsLoading] = useState(true);
    const [statsError, setStatsError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchDashboardStats = async () => {
            setIsStatsLoading(true);
            setStatsError("");

            try {
                const token = localStorage.getItem("token");
                const response = await fetch(`${API_URL}${DASHBOARD_STATS_ENDPOINT}`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    },
                });

                if (!response.ok) {
                    throw new Error(`Failed to load dashboard stats (${response.status})`);
                }

                const data = await response.json();
                if (!isMounted) return;

                setActiveShipments(Number(data?.activeShipments ?? 0));
                setActiveRoutes(Number(data?.activeRoutes ?? 0));
                setTotalDeliveries(Number(data?.totalDeliveries ?? 0));
                setRecentShipments(Array.isArray(data?.recentShipments) ? data.recentShipments : []);
                setWeekData(Array.isArray(data?.weeklyData) && data.weeklyData.length === 7 ? data.weeklyData : [4, 7, 5, 9, 6, 8, 5]);
                if (data?.shipmentShare) {
                    setShipmentShare({
                        delivered: Number(data.shipmentShare.delivered ?? 62),
                        inTransit: Number(data.shipmentShare.inTransit ?? 28),
                        pending: Number(data.shipmentShare.pending ?? 10),
                    });
                }
            } catch (error) {
                if (!isMounted) return;
                setStatsError("Could not load latest stats.");
                setActiveShipments(0);
                setActiveRoutes(0);
                setTotalDeliveries(0);
            } finally {
                if (isMounted) {
                    setIsStatsLoading(false);
                }
            }
        };

        fetchDashboardStats();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleNav = (tab) => {
        setActiveTab(tab);
        const routes = {
            shipments: "shipments",
            routes: "routes",
            profile: "profile",
            vehicles: "vehicles",
            chat: "chat",
            toolbox: "toolbox",
            subscription: "subscription",
            settings: "settings",
            admin: "adminPanel",
            notifications: "notifications",
            createShipment: "createShipment",
            support: "contact",
            terms: "terms",
            security: "security",
            contact: "contact",
            deliveries: "shipments",
            activeShipments: "activeShipments",
            activeRoutes: "activeRoutes",
            activeShipmentsDetail: "activeShipments",
        };

        if (routes[tab]) onNavigate(routes[tab]);
    };

    const isAdmin = String(userRole || "").toUpperCase() === "ADMIN";
    const firstName = String(userName || "User").split(" ")[0] || "User";
    const userEmail = localStorage.getItem("userEmail") || JSON.parse(localStorage.getItem("user") || "{}").email || "user@wesselli.com";

    const sideNavItems = [
        { id: "home", label: "Dashboard", Icon: HomeIcon },
        { id: "shipments", label: "Shipments", Icon: TruckIcon },
        { id: "routes", label: "Routes", Icon: RouteIcon },
        { id: "vehicles", label: "Vehicles", Icon: VehicleIcon },
        { id: "chat", label: "Chat", Icon: ChatIcon },
        { id: "toolbox", label: "Toolbox", Icon: ToolboxIcon },
        { id: "subscription", label: "Subscription", Icon: SubscriptionIcon },
        { id: "settings", label: "Settings", Icon: SettingsIcon },
        ...(isAdmin ? [{ id: "admin", label: "Admin Panel", Icon: AdminIcon }] : []),
    ];

    const quickAccess = [
        { id: "activeShipments", label: "Active Shipments", desc: "Track live parcels in motion", meta: `${activeShipments} active`, icon: "📦", featured: true },
        { id: "activeRoutes", label: "Active Routes", desc: "Monitor all running routes", meta: `${activeRoutes} routes`, icon: "🗺️" },
        { id: "shipments", label: "Explore Shipments/Routes", desc: "Browse history & insights", meta: "Discover", icon: "🔍" },
        { id: "subscription", label: "Manage Subscription", desc: "Plans, billing & invoices", meta: "Business", icon: "💳" },
        { id: "chat", label: "Chat", desc: "Message drivers & clients", meta: "3 unread", icon: "💬" },
        { id: "vehicles", label: "Vehicles", desc: "Fleet health & assignments", meta: "18 vehicles", icon: "🚛" },
        { id: "toolbox", label: "Toolbox", desc: "Utilities & integrations", meta: "12 tools", icon: "🔧" },
    ];

    const filteredRecentShipments = recentShipments.filter((shipment) => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return true;
        const haystack = [shipment?.id, shipment?.origin, shipment?.destination, shipment?.driver, shipment?.status]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
        return haystack.includes(query);
    });

    const MobileLayout = () => (
        <div className="db-mobile-layout">
            <div className="db-header">
                <div className="db-logo-row">
                    <div className="db-logo-box">
                        <img src={logoSvg} alt="Wesselli logo" className="db-logo-mark" />
                    </div>
                    <span className="db-brand">WESSELLI</span>
                </div>
                <div className="db-header-icons">
                    <button type="button" className="db-icon-btn db-bell" onClick={() => onNavigate("notifications")}>
                        <BellIcon />
                        {hasUnreadNotifications && <span className="db-notif-dot" />}
                    </button>
                    <ThemeToggle />
                </div>
            </div>

            <div className="db-body">
                <div className="db-greeting">
                    <h1 className="db-greeting-title">Hello, {userName}!</h1>
                    <p className="db-greeting-sub">Welcome back to your logistics dashboard.</p>
                </div>

                <button type="button" className="db-cta-btn" onClick={() => onNavigate("createShipment")}>
                    <span className="db-cta-icon">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                            <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="2" />
                            <path d="M12 8v8M8 12h8" stroke="white" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                    </span>
                    Post a New Shipment
                    <svg className="db-cta-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path d="M9 18l6-6-6-6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>

                {statsError && <div className="db-mobile-status">{statsError}</div>}

                {isAdmin && (
                    <div className="db-card" onClick={() => onNavigate("adminPanel")} role="button" tabIndex={0}>
                        <div
                            className="db-card-img"
                            style={{
                                backgroundImage: 'url("https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=900&q=80")',
                                backgroundSize: "cover",
                                backgroundPosition: "center",
                            }}
                        />
                        <div className="db-card-body">
                            <div className="db-card-row">
                                <h3 className="db-card-title">Admin panel</h3>
                                <span className="db-badge db-badge--transit">ADMIN</span>
                            </div>
                            <p className="db-card-desc">Manage users, routes, shipments, and more.</p>
                            <p className="db-card-time">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ marginRight: 4 }}>
                                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
                                    <path d="M12 7v5l3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                </svg>
                                Administrative controls
                            </p>
                            <button type="button" className="db-view-btn">Open</button>
                        </div>
                    </div>
                )}

                <div className="db-card" onClick={() => onNavigate("subscription")} role="button" tabIndex={0}>
                    <div className="db-card-img" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80")', backgroundSize: "cover", backgroundPosition: "center" }} />
                    <div className="db-card-body">
                        <div className="db-card-row">
                            <h3 className="db-card-title">Subscription Plans</h3>
                            <span className="db-badge db-badge--transit">UPGRADE</span>
                        </div>
                        <p className="db-card-desc">Unlock premium features with our flexible plans.</p>
                        <p className="db-card-time">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ marginRight: 4 }}>
                                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
                                <path d="M12 7v5l3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                            Choose your momentum
                        </p>
                        <button type="button" className="db-view-btn">View Plans</button>
                    </div>
                </div>

                <div className="db-card" onClick={() => onNavigate("activeShipments")} role="button" tabIndex={0}>
                    <div className="db-card-img db-card-img--containers" />
                    <div className="db-card-body">
                        <div className="db-card-row">
                            <h3 className="db-card-title">Active Shipments</h3>
                            <span className="db-badge db-badge--transit">IN TRANSIT</span>
                        </div>
                        <p className="db-card-desc">
                            You have <strong>{isStatsLoading ? "..." : `${activeShipments} ${activeShipments === 1 ? "shipment" : "shipments"}`}</strong> currently moving.
                        </p>
                        <p className="db-card-time">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ marginRight: 4 }}>
                                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
                                <path d="M12 7v5l3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                            {statsError || "Live from backend"}
                        </p>
                        <button type="button" className="db-view-btn">View Details</button>
                    </div>
                </div>

                <div className="db-card" onClick={() => onNavigate("activeRoutes")} role="button" tabIndex={0}>
                    <div className="db-card-img db-card-img--truck" />
                    <div className="db-card-body">
                        <h3 className="db-card-title">Active Routes</h3>
                        <p className="db-card-desc">
                            You have <strong>{isStatsLoading ? "..." : `${activeRoutes} ${activeRoutes === 1 ? "route" : "routes"}`}</strong> currently published.
                        </p>
                        <p className="db-card-time">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ marginRight: 4 }}>
                                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
                                <path d="M12 7v5l3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                            {statsError || "Live from backend"}
                        </p>
                        <button type="button" className="db-view-btn">View Details</button>
                    </div>
                </div>
            </div>

            <div className="db-bottom-nav">
                {[
                    { id: "home", label: "HOME", Icon: HomeIcon },
                    { id: "shipments", label: "SHIPMENTS", Icon: TruckIcon },
                    { id: "routes", label: "ROUTES", Icon: RouteIcon },
                    { id: "profile", label: "PROFILE", Icon: ProfileIcon },
                ].map(({ id, label, Icon }) => (
                    <button key={id} type="button" className={`db-nav-item ${activeTab === id ? "db-nav-item--active" : ""}`} onClick={() => handleNav(id)}>
                        <Icon active={activeTab === id} />
                        <span>{label}</span>
                    </button>
                ))}
            </div>
        </div>
    );

    const DesktopLayout = () => (
        <div className="db-desktop-layout">
            <aside className="db-sidebar">
                <div className="db-sidebar-profile">
                    <div className="db-sidebar-avatar">
                        <span>{userName?.charAt(0)?.toUpperCase() || "U"}</span>
                    </div>
                    <div className="db-sidebar-user-info">
                        <span className="db-sidebar-name">{userName}</span>
                        <span className="db-sidebar-email">{userEmail}</span>
                    </div>
                </div>

                <nav className="db-sidebar-nav">
                    {sideNavItems.map(({ id, label, Icon }) => (
                        <button key={id} type="button" className={`db-sidebar-nav-item ${activeTab === id ? "db-sidebar-nav-item--active" : ""}`} onClick={() => handleNav(id)}>
                            <Icon active={activeTab === id} />
                            <span>{label}</span>
                        </button>
                    ))}
                </nav>

                <div className="db-sidebar-support">
                    <p className="db-sidebar-support-label">Need help?</p>
                    <p className="db-sidebar-support-title">Support 24/7</p>
                    <button type="button" className="db-sidebar-contact-btn" onClick={() => onNavigate("contact")}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Contact
                    </button>
                </div>
            </aside>

            <div className="db-main">
                <header className="db-topbar">
                    <div className="db-topbar-left">
                        <div className="db-logo-row">
                            <div className="db-logo-box">
                                <img src={logoSvg} alt="Wesselli" className="db-logo-mark" />
                            </div>
                            <span className="db-brand">Wesselli</span>
                        </div>
                        <nav className="db-topbar-links">
                            <button type="button" className="db-topbar-link db-topbar-link--active" onClick={() => handleNav("home")}>Main Page</button>
                            <button type="button" className="db-topbar-link" onClick={() => onNavigate("terms")}>Terms of Service</button>
                            <button type="button" className="db-topbar-link" onClick={() => onNavigate("security")}>Security</button>
                            <button type="button" className="db-topbar-link" onClick={() => onNavigate("contact")}>Contact</button>
                        </nav>
                    </div>

                    <div className="db-topbar-right">
                        <div className="db-search-bar">
                            <SearchIcon />
                            <input
                                type="text"
                                placeholder="Search shipments, routes..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="db-search-input"
                            />
                        </div>
                        <button type="button" className="db-icon-btn db-bell" onClick={() => onNavigate("notifications")}>
                            <BellIcon />
                            {hasUnreadNotifications && <span className="db-notif-dot" />}
                        </button>
                        <ThemeToggle />
                        <div className="db-topbar-user">
                            <div className="db-topbar-avatar">{userName?.charAt(0)?.toUpperCase() || "U"}</div>
                            <div className="db-topbar-user-info">
                                <span className="db-topbar-username">{userName}</span>
                                <span className="db-topbar-role">{isAdmin ? "Admin account" : "Business account"}</span>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="db-content">
                    <div className="db-content-top">
                        <div>
                            <p className="db-desktop-welcome">Welcome back,</p>
                            <h1 className="db-desktop-title">{firstName}'s Logistics Hub</h1>
                        </div>
                        <button type="button" className="db-cta-btn db-cta-btn--desktop" onClick={() => onNavigate("createShipment")}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="2" />
                                <path d="M12 8v8M8 12h8" stroke="white" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                            + New Shipment
                        </button>
                    </div>

                    {statsError && <div className="db-desktop-status">{statsError}</div>}

                    <div className="db-stat-cards">
                        <div className="db-stat-card db-stat-card--dark" onClick={() => onNavigate("activeShipments")} role="button" tabIndex={0}>
                            <div className="db-stat-card-top">
                                <span className="db-stat-label">Active Shipments</span>
                                <div className="db-stat-icon-box">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" /></svg>
                                </div>
                            </div>
                            <div className="db-stat-value">{isStatsLoading ? "..." : activeShipments.toLocaleString()}</div>
                            <div className="db-stat-sub">+12 today</div>
                            <div className="db-stat-wave" />
                        </div>

                        <div className="db-stat-card db-stat-card--dark" onClick={() => onNavigate("activeRoutes")} role="button" tabIndex={0}>
                            <div className="db-stat-card-top">
                                <span className="db-stat-label">Active Routes</span>
                                <div className="db-stat-icon-box">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                </div>
                            </div>
                            <div className="db-stat-value">{isStatsLoading ? "..." : activeRoutes.toLocaleString()}</div>
                            <div className="db-stat-sub">{activeRoutes === 1 ? "1 in transit" : `${activeRoutes} in transit`}</div>
                            <div className="db-stat-wave" />
                        </div>

                        <div className="db-stat-card db-stat-card--dark" onClick={() => onNavigate("deliveries")} role="button" tabIndex={0}>
                            <div className="db-stat-card-top">
                                <span className="db-stat-label">Total Deliveries</span>
                                <div className="db-stat-icon-box">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><polyline points="22 4 12 14.01 9 11.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                </div>
                            </div>
                            <div className="db-stat-value">{isStatsLoading ? "..." : totalDeliveries.toLocaleString()}</div>
                            <div className="db-stat-sub">This month</div>
                            <div className="db-stat-wave" />
                        </div>
                    </div>

                    <div className="db-section">
                        <div className="db-section-header">
                            <div>
                                <h2 className="db-section-title">Quick Access</h2>
                                <p className="db-section-sub">Jump to any workspace</p>
                            </div>
                            <button type="button" className="db-view-all-btn" onClick={() => onNavigate("shipments")}>View all</button>
                        </div>
                        <div className="db-quick-grid">
                            {quickAccess.map((item) => {
                                const query = searchQuery.trim().toLowerCase();
                                const matches = !query || `${item.label} ${item.desc} ${item.meta}`.toLowerCase().includes(query);
                                if (!matches) return null;

                                return (
                                    <button key={item.id} type="button" className={`db-quick-card ${item.featured ? "db-quick-card--featured" : ""}`} onClick={() => onNavigate(item.id)}>
                                        <div className="db-quick-card-top">
                                            <span className="db-quick-icon">{item.icon}</span>
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="db-quick-arrow">
                                                <path d="M7 17L17 7M17 7H7M17 7v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </div>
                                        <span className="db-quick-label">{item.label}</span>
                                        <span className="db-quick-desc">{item.desc}</span>
                                        <span className="db-quick-meta">{isStatsLoading && (item.id === "activeShipments" || item.id === "activeRoutes") ? "..." : item.meta}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="db-bottom-row">
                        <div className="db-recent-section">
                            <div className="db-section-header">
                                <div>
                                    <h2 className="db-section-title">Recent Shipments</h2>
                                    <p className="db-section-sub">Overview of latest {chartPeriod}</p>
                                </div>
                                <div className="db-period-toggle">
                                    <button type="button" className={`db-period-btn ${chartPeriod === "week" ? "db-period-btn--active" : ""}`} onClick={() => setChartPeriod("week")}>Week</button>
                                    <button type="button" className={`db-period-btn ${chartPeriod === "month" ? "db-period-btn--active" : ""}`} onClick={() => setChartPeriod("month")}>Month</button>
                                </div>
                            </div>

                            <BarChart data={weekData} />

                            <div className="db-shipment-list">
                                {(filteredRecentShipments.length > 0 ? filteredRecentShipments.slice(0, 4) : []).map((shipment, index) => {
                                    const shipmentId = shipment?.id || `SH-${2041 - index}`;
                                    const routeLabel = shipment?.origin && shipment?.destination
                                        ? `${shipment.origin} → ${shipment.destination}`
                                        : shipment?.route || "—";
                                    const driverLabel = shipment?.driver || "—";
                                    const status = String(shipment?.status || "Pending");
                                    return (
                                        <div key={`${shipmentId}-${index}`} className="db-shipment-row" onClick={() => onNavigate("shipmentDetail", shipment?.id)} role="button" tabIndex={0}>
                                            <div className="db-shipment-row-left">
                                                <span className="db-shipment-id">#{shipmentId}</span>
                                                <span className="db-shipment-route">{routeLabel} • {driverLabel}</span>
                                            </div>
                                            <span className={`db-status-badge db-status-badge--${status.toLowerCase().replace(/\s+/g, "")}`}>{status}</span>
                                        </div>
                                    );
                                })}

                                {filteredRecentShipments.length === 0 && (
                                    <>
                                        <div className="db-shipment-row" onClick={() => onNavigate("activeShipments")} role="button" tabIndex={0}>
                                            <div className="db-shipment-row-left">
                                                <span className="db-shipment-id">#SH-2041</span>
                                                <span className="db-shipment-route">Berlin → Paris • John Doe</span>
                                            </div>
                                            <span className="db-status-badge db-status-badge--intransit">In Transit</span>
                                        </div>
                                        <div className="db-shipment-row" onClick={() => onNavigate("activeShipments")} role="button" tabIndex={0}>
                                            <div className="db-shipment-row-left">
                                                <span className="db-shipment-id">#SH-2039</span>
                                                <span className="db-shipment-route">NYC → Boston • Martin Loiness</span>
                                            </div>
                                            <span className="db-status-badge db-status-badge--delivered">Delivered</span>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="db-share-section">
                            <h2 className="db-section-title">Shipment Share</h2>
                            <p className="db-section-sub">Live status distribution</p>
                            <div className="db-donut-wrap">
                                <DonutChart delivered={shipmentShare.delivered} inTransit={shipmentShare.inTransit} pending={shipmentShare.pending} />
                            </div>
                            <div className="db-legend">
                                <div className="db-legend-item"><span className="db-legend-dot" style={{ background: "#22c55e" }} /><span>Delivered</span><span className="db-legend-pct">{shipmentShare.delivered}%</span></div>
                                <div className="db-legend-item"><span className="db-legend-dot" style={{ background: "#166534" }} /><span>In Transit</span><span className="db-legend-pct">{shipmentShare.inTransit}%</span></div>
                                <div className="db-legend-item"><span className="db-legend-dot" style={{ background: "#dcfce7" }} /><span>Pending</span><span className="db-legend-pct">{shipmentShare.pending}%</span></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="db-screen">
            <div className="db-container">
                <div className="db-show-mobile">
                    <MobileLayout />
                </div>
                <div className="db-show-desktop">
                    <DesktopLayout />
                </div>
            </div>
        </div>
    );
}
