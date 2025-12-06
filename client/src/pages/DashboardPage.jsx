import React, { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import api from "../api";

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await api.get("/dashboard");
        setDashboard(res.data);
      } catch (err) {
        console.error(err);
        alert("Error loading dashboard");
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <AppLayout>
        <p className="text-sm text-slate-500">Loading dashboard...</p>
      </AppLayout>
    );
  }

  if (!dashboard) {
    return (
      <AppLayout>
        <p className="text-sm text-red-500">No dashboard data.</p>
      </AppLayout>
    );
  }

  const { role } = dashboard;

  if (role === "ADMIN") {
    const { cards, todayAttendance, classStats } = dashboard;
    return (
      <AppLayout>
        <h1 className="text-2xl font-semibold text-slate-800 mb-4">
          Admin Dashboard
        </h1>

        {/* Top stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <StatCard label="Total Students" value={cards.totalStudents} />
          <StatCard label="Total Teachers" value={cards.totalTeachers} />
          <StatCard label="Total Classes" value={cards.totalClasses} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Overall today's attendance */}
          <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-xs text-slate-400 mb-1">Today's Attendance</p>
            <p className="text-sm text-slate-500 mb-3">
              {todayAttendance.date}
            </p>
            <div className="flex gap-6 text-sm">
              <div>
                <p className="text-slate-500">Marked</p>
                <p className="text-xl font-semibold text-slate-800">
                  {todayAttendance.totalMarked}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Present</p>
                <p className="text-xl font-semibold text-emerald-700">
                  {todayAttendance.present}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Absent</p>
                <p className="text-xl font-semibold text-red-600">
                  {todayAttendance.absent}
                </p>
              </div>
            </div>
          </div>

          {/* Class-wise attendance */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-xs text-slate-400 mb-1">
              Class-wise attendance today
            </p>
            {(!classStats || classStats.length === 0) ? (
              <p className="mt-2 text-sm text-slate-500">
                No attendance recorded for today yet.
              </p>
            ) : (
              <div className="mt-2 overflow-x-auto max-h-72">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium">
                        Class
                      </th>
                      <th className="text-left px-3 py-2 font-medium">
                        Students
                      </th>
                      <th className="text-left px-3 py-2 font-medium">
                        Present
                      </th>
                      <th className="text-left px-3 py-2 font-medium">
                        Absent
                      </th>
                      <th className="text-left px-3 py-2 font-medium">
                        Marked
                      </th>
                      <th className="text-left px-3 py-2 font-medium">
                        % Present
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {classStats.map((c, idx) => (
                      <tr
                        key={c.id}
                        className={
                          idx % 2 === 0 ? "bg-white" : "bg-slate-50/60"
                        }
                      >
                        <td className="px-3 py-2">
                          {c.name}
                          {c.section ? ` - ${c.section}` : ""}
                        </td>
                        <td className="px-3 py-2">{c.totalStudents}</td>
                        <td className="px-3 py-2 text-emerald-700">
                          {c.presentCount}
                        </td>
                        <td className="px-3 py-2 text-red-600">
                          {c.absentCount}
                        </td>
                        <td className="px-3 py-2">{c.totalMarked}</td>
                        <td className="px-3 py-2">
                          <span className="inline-flex items-center gap-1">
                            <span className="font-semibold">
                              {c.percentage}%
                            </span>
                            <span className="h-1.5 w-20 rounded-full bg-slate-100 overflow-hidden">
                              <span
                                className="block h-full bg-emerald-500"
                                style={{ width: `${c.percentage}%` }}
                              />
                            </span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </AppLayout>
    );
  }

  if (role === "TEACHER") {
    const { cards, todayAttendance, classes, classStats } = dashboard;
    return (
      <AppLayout>
        <h1 className="text-2xl font-semibold text-slate-800 mb-4">
          Teacher Dashboard
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <StatCard label="My Classes" value={cards.myClasses} />
          <StatCard label="My Students" value={cards.myStudents} />
          <StatCard label="Today Marked" value={todayAttendance.totalMarked} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-xs text-slate-400 mb-1">Today's Attendance</p>
            <p className="text-sm text-slate-500 mb-3">
              {todayAttendance.date}
            </p>
            <div className="flex gap-6 text-sm">
              <div>
                <p className="text-slate-500">Present</p>
                <p className="text-xl font-semibold text-emerald-700">
                  {todayAttendance.present}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Absent</p>
                <p className="text-xl font-semibold text-red-600">
                  {todayAttendance.absent}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-xs text-slate-400 mb-1">
              My classes & attendance today
            </p>
            {(!classStats || classStats.length === 0) ? (
              <p className="mt-2 text-sm text-slate-500">
                No attendance recorded for your classes today yet.
              </p>
            ) : (
              <div className="mt-2 overflow-x-auto max-h-72">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium">
                        Class
                      </th>
                      <th className="text-left px-3 py-2 font-medium">
                        Students
                      </th>
                      <th className="text-left px-3 py-2 font-medium">
                        Present
                      </th>
                      <th className="text-left px-3 py-2 font-medium">
                        Absent
                      </th>
                      <th className="text-left px-3 py-2 font-medium">
                        % Present
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {classStats.map((c, idx) => (
                      <tr
                        key={c.id}
                        className={
                          idx % 2 === 0 ? "bg-white" : "bg-slate-50/60"
                        }
                      >
                        <td className="px-3 py-2">
                          {c.name}
                          {c.section ? ` - ${c.section}` : ""}
                        </td>
                        <td className="px-3 py-2">{c.totalStudents}</td>
                        <td className="px-3 py-2 text-emerald-700">
                          {c.presentCount}
                        </td>
                        <td className="px-3 py-2 text-red-600">
                          {c.absentCount}
                        </td>
                        <td className="px-3 py-2">
                          <span className="inline-flex items-center gap-1">
                            <span className="font-semibold">
                              {c.percentage}%
                            </span>
                            <span className="h-1.5 w-20 rounded-full bg-slate-100 overflow-hidden">
                              <span
                                className="block h-full bg-emerald-500"
                                style={{ width: `${c.percentage}%` }}
                              />
                            </span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* My classes basic list (from earlier) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-700 mb-3">
            My Classes
          </p>
          {(!classes || classes.length === 0) && (
            <p className="text-sm text-slate-500">
              You are not assigned to any class yet.
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {classes?.map((c) => (
              <div
                key={c.id}
                className="border border-slate-200 rounded-xl p-3 text-sm"
              >
                <p className="font-semibold text-slate-800">
                  {c.name} {c.section ? `- ${c.section}` : ""}
                </p>
                <p className="text-slate-500 text-xs mt-1">
                  {c.studentsCount} students
                </p>
              </div>
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  // fallback for other roles
  return (
    <AppLayout>
      <h1 className="text-2xl font-semibold text-slate-800 mb-2">
        Dashboard
      </h1>
      <p className="text-sm text-slate-500">
        Limited dashboard for role: {role}
      </p>
    </AppLayout>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4">
      <p className="text-xs text-slate-400 mb-1">{label}</p>
      <p className="text-2xl font-semibold text-slate-800">{value}</p>
    </div>
  );
}
