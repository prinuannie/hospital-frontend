import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { hospitalTheme } from "../theme/hospitalTheme";

const SIDEBAR_EXPANDED_KEY = "dashboardSidebarDesktopExpanded";

function readDesktopSidebarExpanded() {
    if (typeof window === "undefined") return true;
    const v = localStorage.getItem(SIDEBAR_EXPANDED_KEY);
    if (v === "false") return false;
    if (v === "true") return true;
    return true;
}

function persistDesktopExpanded(expanded) {
    localStorage.setItem(SIDEBAR_EXPANDED_KEY, String(expanded));
}

const linkClass = ({ isActive }) =>
    `nav-link rounded px-3 py-2 dashboard-nav-link ${
        isActive ? "active fw-semibold" : "text-secondary"
    }`;

const subLinkClass = ({ isActive }) =>
    `nav-link rounded py-2 small dashboard-nav-link dashboard-nav-link--nested ${
        isActive ? "active fw-semibold" : "text-secondary"
    }`;

function DashboardLayout() {
    const location = useLocation();
    const reportsSectionActive = location.pathname.startsWith(
        "/dashboard/reports"
    );
    const patientsSectionActive = location.pathname.startsWith(
        "/dashboard/patients"
    );
    const toolsSectionActive = location.pathname.startsWith(
        "/dashboard/symptom-checker"
    );

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [desktopExpanded, setDesktopExpanded] = useState(
        readDesktopSidebarExpanded
    );
    const [isLg, setIsLg] = useState(false);

    useEffect(() => {
        const mq = window.matchMedia("(min-width: 992px)");
        const sync = () => setIsLg(mq.matches);
        sync();
        mq.addEventListener("change", sync);
        return () => mq.removeEventListener("change", sync);
    }, []);

    const closeSidebar = () => setSidebarOpen(false);

    /** Large screens: expand/collapse sidebar rail. Small screens: open/close drawer. */
    const toggleNavMenu = () => {
        if (isLg) {
            setDesktopExpanded((prev) => {
                const next = !prev;
                persistDesktopExpanded(next);
                return next;
            });
        } else {
            setSidebarOpen((prev) => !prev);
        }
    };

    return (
        <div
            className="min-vh-100 d-flex flex-column"
            style={{ background: hospitalTheme.dashboardShellBg }}
        >
            <header
                className="navbar navbar-expand shadow-sm"
                style={{
                    background: hospitalTheme.dashboardNavBg,
                    borderBottom: `1px solid ${hospitalTheme.dashboardBorder}`,
                    boxShadow: hospitalTheme.dashboardNavShadow,
                }}
            >
                <div className="container-fluid px-3 px-lg-4">
                    <button
                        type="button"
                        className="btn btn-link text-dark d-lg-none me-2 p-1"
                        aria-label="Open menu"
                        onClick={() => setSidebarOpen(true)}
                    >
                        <span className="navbar-toggler-icon d-inline-block" />
                    </button>
                    <button
                        type="button"
                        className="navbar-brand fw-bold mb-0 btn btn-link text-decoration-none p-0 d-flex align-items-center gap-2 border-0"
                        style={{ color: hospitalTheme.dashboardHeading }}
                        onClick={toggleNavMenu}
                        aria-expanded={isLg ? desktopExpanded : sidebarOpen}
                        aria-label="Toggle sidebar menu"
                    >
                        <span
                            className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                            style={{
                                width: "36px",
                                height: "36px",
                                background: hospitalTheme.dashboardAccentSoft,
                                color: hospitalTheme.dashboardAccent,
                                fontSize: "1.1rem",
                            }}
                            aria-hidden
                        >
                            +
                        </span>
                        Hospital Admin
                    </button>
                    <div className="ms-auto d-flex align-items-center gap-2">
                        <span
                            className="small d-none d-sm-inline"
                            style={{ color: hospitalTheme.dashboardMuted }}
                        >
                            Dashboard
                        </span>
                        <Link
                            to="/login"
                            className="btn btn-sm text-white fw-semibold"
                            style={{
                                background: hospitalTheme.gradientButton,
                                border: "none",
                                borderRadius: "8px",
                            }}
                            onClick={() => {
                                localStorage.removeItem("token");
                                closeSidebar();
                            }}
                        >
                            Log out
                        </Link>
                    </div>
                </div>
            </header>

            <div className="d-flex flex-grow-1 position-relative overflow-hidden">
                {sidebarOpen ? (
                    <button
                        type="button"
                        className="d-lg-none dashboard-sidebar-backdrop position-fixed top-0 start-0 w-100 h-100 border-0 p-0"
                        aria-label="Close menu"
                        onClick={closeSidebar}
                    />
                ) : null}

                <aside
                    className={`dashboard-sidebar d-flex flex-column flex-shrink-0 ${
                        sidebarOpen ? "is-open" : ""
                    } ${
                        desktopExpanded
                            ? "is-desktop-expanded"
                            : "is-desktop-collapsed"
                    }`}
                    style={{
                        background: hospitalTheme.dashboardSidebarBg,
                        borderRight: `1px solid ${hospitalTheme.dashboardBorder}`,
                        boxShadow: "2px 0 12px rgba(15, 23, 42, 0.04)",
                        zIndex: 1050,
                        minHeight: "calc(100svh - 56px)",
                    }}
                >
                    <div
                        className={`d-flex flex-column flex-grow-1 min-h-0 ${
                            !desktopExpanded ? "d-lg-none" : ""
                        }`}
                    >
                        <div className="px-3 pt-3 pb-2 flex-shrink-0">
                            <div
                                className="small fw-semibold text-uppercase mb-0"
                                style={{
                                    color: hospitalTheme.dashboardMuted,
                                    fontSize: "0.7rem",
                                    letterSpacing: "0.06em",
                                }}
                            >
                                Menu
                            </div>
                        </div>
                        <nav className="nav flex-column px-3 pb-3 gap-1 flex-grow-1">
                            <NavLink
                                to="/dashboard"
                                end
                                className={linkClass}
                                onClick={closeSidebar}
                            >
                                Dashboard
                            </NavLink>
                            <div
                                className={`px-2 py-1 rounded small fw-semibold text-uppercase mt-1 ${
                                    patientsSectionActive
                                        ? "dashboard-reports-group-active"
                                        : ""
                                }`}
                                style={{
                                    color: hospitalTheme.dashboardMuted,
                                    fontSize: "0.65rem",
                                    letterSpacing: "0.06em",
                                }}
                            >
                                Patients
                            </div>
                            <NavLink
                                to="/dashboard/patients/admission"
                                end
                                className={subLinkClass}
                                onClick={closeSidebar}
                            >
                                Patient admission details
                            </NavLink>
                            <NavLink
                                to="/dashboard/patients"
                                end
                                className={subLinkClass}
                                onClick={closeSidebar}
                            >
                                View patients
                            </NavLink>
                            <div
                                className={`px-2 py-1 rounded small fw-semibold text-uppercase mt-1 ${
                                    reportsSectionActive
                                        ? "dashboard-reports-group-active"
                                        : ""
                                }`}
                                style={{
                                    color: hospitalTheme.dashboardMuted,
                                    fontSize: "0.65rem",
                                    letterSpacing: "0.06em",
                                }}
                            >
                                Reports
                            </div>
                            <NavLink
                                to="/dashboard/reports/add"
                                end
                                className={subLinkClass}
                                onClick={closeSidebar}
                            >
                                Add report
                            </NavLink>
                            <NavLink
                                to="/dashboard/reports"
                                end
                                className={subLinkClass}
                                onClick={closeSidebar}
                            >
                                View reports
                            </NavLink>
                            <div
                                className={`px-2 py-1 rounded small fw-semibold text-uppercase mt-1 ${
                                    toolsSectionActive
                                        ? "dashboard-reports-group-active"
                                        : ""
                                }`}
                                style={{
                                    color: hospitalTheme.dashboardMuted,
                                    fontSize: "0.65rem",
                                    letterSpacing: "0.06em",
                                }}
                            >
                                Tools
                            </div>
                            <NavLink
                                to="/dashboard/symptom-checker"
                                end
                                className={subLinkClass}
                                onClick={closeSidebar}
                            >
                                Symptom Checker
                            </NavLink>
                        </nav>
                    </div>
                </aside>

                <main
                    className="flex-grow-1 overflow-auto"
                    style={{
                        background: hospitalTheme.dashboardMainBg,
                    }}
                >
                    <div className="container-fluid px-3 px-lg-4 py-4">
                        <Outlet />
                    </div>
                </main>
            </div>

            <style>{`
        .dashboard-sidebar-backdrop {
          z-index: 1040;
          background: rgba(15, 23, 42, 0.35);
        }
        .dashboard-sidebar {
          transition: width 0.22s ease, transform 0.2s ease;
        }
        @media (max-width: 991.98px) {
          .dashboard-sidebar {
            width: min(280px, 92vw);
            position: fixed;
            top: 56px;
            left: 0;
            height: calc(100svh - 56px);
            transform: translateX(-100%);
          }
          .dashboard-sidebar.is-open {
            transform: translateX(0);
          }
        }
        @media (min-width: 992px) {
          .dashboard-sidebar {
            position: relative;
            transform: none !important;
          }
          .dashboard-sidebar.is-desktop-expanded {
            width: min(280px, 92vw);
          }
          .dashboard-sidebar.is-desktop-collapsed {
            width: 56px;
          }
        }
        .dashboard-sidebar .dashboard-nav-link.active {
          background: ${hospitalTheme.dashboardAccentSoft};
          color: ${hospitalTheme.dashboardAccent} !important;
          border-left: 3px solid ${hospitalTheme.dashboardAccent};
          padding-left: calc(0.75rem - 3px);
        }
        .dashboard-sidebar .dashboard-nav-link--nested.active {
          padding-left: calc(1.35rem - 3px) !important;
        }
        .dashboard-sidebar .dashboard-nav-link:not(.active):hover {
          background: #f8fafc;
          color: ${hospitalTheme.dashboardHeading} !important;
        }
        .dashboard-sidebar .dashboard-nav-link--nested {
          padding-left: 1.35rem !important;
          margin-left: 0.35rem;
          border-left: 2px solid ${hospitalTheme.dashboardBorder};
        }
        .dashboard-sidebar .dashboard-nav-link--nested.active {
          border-left-color: ${hospitalTheme.dashboardAccent};
        }
        .dashboard-reports-group-active {
          background: rgba(13, 148, 136, 0.06);
          color: ${hospitalTheme.dashboardAccent} !important;
        }
        .navbar-toggler-icon {
          width: 1.5rem;
          height: 1.5rem;
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 30'%3e%3cpath stroke='rgba%2833, 37, 41, 0.85%29' stroke-linecap='round' stroke-miterlimit='10' stroke-width='2' d='M4 7h22M4 15h22M4 23h22'/%3e%3c/svg%3e");
        }
      `}</style>
        </div>
    );
}

export default DashboardLayout;
