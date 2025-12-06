import React, { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { logout } from "../api";

export default function AppLayout({ children }) {
  const [user, setUser] = useState(null);

  // Load user from localStorage once on mount
  useEffect(() => {
    const raw = localStorage.getItem("user");
    if (raw) {
      try {
        setUser(JSON.parse(raw));
      } catch {
        setUser(null);
      }
    }
  }, []);

  const role = user?.role || "UNKNOWN";

  return (
    <div className="min-h-screen bg-slate-100 flex print:bg-white">
      {/* Sidebar */}
      <Sidebar role={role} />

      {/* Content area */}
      <div className="flex-1 flex flex-col">
        {/* Top bar */}
        <TopBar user={user} />

        {/* Page content */}
        <div className="p-4 print:p-4">{children}</div>
      </div>
    </div>
  );
}

function TopBar({ user }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const toggleMenu = () => setMenuOpen((v) => !v);
  const closeMenu = () => setMenuOpen(false);

  const initials =
    user?.name
      ?.split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "SM";

  const roleLabel = user?.role || "Account";

  return (
    <div className="relative h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 print:hidden">
      <h1 className="text-lg font-semibold text-slate-800">
        School Management
      </h1>

      {/* User dropdown */}
      <div className="relative">
        <button
          onClick={toggleMenu}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50"
        >
          <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-semibold">
            {initials}
          </div>
          <div className="flex flex-col items-start">
            <span className="text-xs text-slate-400">
              {user?.name || "Logged in"}
            </span>
            <span className="text-xs font-medium text-slate-800">
              {roleLabel}
            </span>
          </div>
          <span className="text-slate-400 text-xs">▼</span>
        </button>

        {menuOpen && (
          <div
            className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-1 text-sm z-50"
            onMouseLeave={closeMenu}
          >
            <button
              type="button"
              className="w-full text-left px-3 py-2 text-slate-400 cursor-default"
            >
              Profile (soon)
            </button>
            <button
              type="button"
              onClick={() => {
                closeMenu();
                navigate("/account/change-password");
              }}
              className="w-full text-left px-3 py-2 text-slate-700 hover:bg-slate-50"
            >
              Change password
            </button>
            <div className="border-t border-slate-100 my-1" />
            <button
              type="button"
              onClick={() => {
                closeMenu();
                logout();
              }}
              className="w-full text-left px-3 py-2 text-red-600 hover:bg-red-50"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Sidebar({ role }) {
  const location = useLocation();

  // Role-based nav items
  let navItems;

  if (role === "ADMIN") {
    navItems = [
      { label: "Dashboard", to: "/" },
      { label: "Students", to: "/students" },
      { label: "Teachers", to: "/teachers" },
      { label: "Classes", to: "/classes" },
      { label: "Attendance", to: "/attendance" },
      { label: "Marks", to: "/marks" },
      { label: "Timetable", to: "/timetable" },      // 👈
      { label: "Assignments", to: "/assignments" },   // 👈
      { label: "Fees", to: "/fees" },           // 👈 here
      { label: "Leave Requests", to: "/leaves" },   // 👈
      { label: "Announcements", to: "/announcements" }, // 👈 add this
    ];
  } else if (role === "TEACHER") {
    navItems = [
      { label: "Dashboard", to: "/" },
      { label: "My Attendance", to: "/attendance" },
      { label: "Students", to: "/students" },
      { label: "Marks", to: "/marks" },
      { label: "Assignments", to: "/assignments" },   // 👈
      { label: "Timetable", to: "/timetable" },      // 👈
      { label: "Leave Requests", to: "/leaves" },   // 👈
      { label: "Announcements", to: "/announcements" }, // 👈

    ];
  } else if (role === "STUDENT") {
    navItems = [
      { label: "Dashboard", to: "/" },
      { label: "My Profile", to: "/my/profile" },
      { label: "My Attendance", to: "/my/attendance" },
      { label: "My Report Card", to: "/my/report" },
      { label: "My Homework", to: "/assignments" },   // 👈 label can be "My Homework"
      { label: "My Fees", to: "/my/fees" },     // 👈 here
      { label: "My Timetable", to: "/timetable" },   // 👈
      { label: "My Leaves", to: "/my/leaves" },     // 👈
      { label: "Announcements", to: "/announcements" }, // 👈

    ];
  } else {
    // Fallback / future roles
    navItems = [{ label: "Dashboard", to: "/" }];
  }

  const title =
    role === "ADMIN"
      ? "Admin Portal"
      : role === "TEACHER"
      ? "Teacher Portal"
      : role === "STUDENT"
      ? "Student Portal"
      : "School Portal";

  return (
    <div className="w-56 bg-slate-900 text-slate-100 flex flex-col print:hidden">
      <div className="h-14 flex items-center px-4 border-b border-slate-800">
        <span className="font-semibold text-sm tracking-wide">{title}</span>
      </div>

      <nav className="flex-1 py-3 space-y-1">
        {navItems.map((item) => {
          const active = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={
                "block px-4 py-2 text-sm rounded-r-full " +
                (active
                  ? "bg-slate-100 text-slate-900 font-medium"
                  : "text-slate-200 hover:bg-slate-800")
              }
            >
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
