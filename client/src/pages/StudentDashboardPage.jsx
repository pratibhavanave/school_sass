import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";

export default function StudentDashboardPage() {
  const [user, setUser] = useState(null);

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

  const name = user?.name || "Student";
  const firstName = name.split(" ")[0];

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "short",
  });

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
              Student Dashboard
            </p>
            <h1 className="text-2xl font-semibold text-slate-900 mt-1">
              Hi, {firstName}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Here’s a quick view of your school information.
            </p>
          </div>
          <div className="flex flex-col items-end text-right">
            <p className="text-xs text-slate-400">Today</p>
            <p className="text-sm font-medium text-slate-800">{today}</p>
          </div>
        </div>

        {/* Quick links cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <DashboardCard
            title="My Profile"
            description="View your personal and academic details."
            to="/my/profile"
          />
          <DashboardCard
            title="My Attendance"
            description="Track your daily attendance record."
            to="/my/attendance"
          />
          <DashboardCard
            title="My Report Card"
            description="View exam-wise marks and grades."
            to="/my/report"
          />
          <DashboardCard
            title="My Homework"
            description="Check upcoming and past assignments."
            to="/assignments"
          />
          <DashboardCard
            title="My Fees"
            description="See fee status and payments."
            to="/my/fees"
          />
          <DashboardCard
            title="My Timetable"
            description="See your class timetable."
            to="/timetable"
          />
          <DashboardCard
            title="My Leaves"
            description="Apply for leave and track status."
            to="/my/leaves"
          />
          <DashboardCard
            title="Announcements"
            description="Read latest school announcements."
            to="/announcements"
          />
        </div>
      </div>
    </AppLayout>
  );
}

function DashboardCard({ title, description, to }) {
  return (
    <Link
      to={to}
      className="group bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-900/20 hover:shadow-sm transition-all"
    >
      <div>
        <h2 className="text-sm font-semibold text-slate-900 mb-1">
          {title}
        </h2>
        <p className="text-xs text-slate-500">{description}</p>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-[11px] font-medium text-slate-500 group-hover:text-slate-900">
          Open
        </span>
        <span className="text-slate-300 group-hover:text-slate-900 text-xs">
          ↗
        </span>
      </div>
    </Link>
  );
}
