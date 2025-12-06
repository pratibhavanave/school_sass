import React, { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import api from "../api";

export default function AttendancePage() {
  const [role, setRole] = useState(null);

  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [date, setDate] = useState(() => {
    const d = new Date();
    return d.toISOString().slice(0, 10); // YYYY-MM-DD
  });

  const [rows, setRows] = useState([]); // [{ id, name, rollNo, status, hasApprovedLeave }]
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem("user");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setRole(parsed.role || null);
      } catch {
        setRole(null);
      }
    }
  }, []);

  const isAdmin = role === "ADMIN";
  const isTeacher = role === "TEACHER";

  async function loadClasses() {
    try {
      const res = await api.get("/classes");
      setClasses(res.data || []);
    } catch (err) {
      console.error(err);
      alert("Failed to load classes");
    }
  }

  async function loadAttendance(currentClassId = selectedClassId, currentDate = date) {
    if (!currentClassId || !currentDate) return;
    setLoading(true);
    try {
      const res = await api.get("/attendance", {
        params: {
          classId: currentClassId,
          date: currentDate,
        },
      });

      const data = res.data || {};
      const students = data.students || [];

      setRows(
        students.map((s) => ({
          id: s.id,
          name: s.name,
          rollNo: s.rollNo,
          status: s.status || "ABSENT",
          hasApprovedLeave: !!s.hasApprovedLeave,
        }))
      );
    } catch (err) {
      console.error(err);
      alert("Failed to load attendance");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadClasses();
  }, []);

  useEffect(() => {
    if (selectedClassId && date) {
      loadAttendance(selectedClassId, date);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClassId, date]);

  function updateStatus(studentId, newStatus) {
    setRows((prev) =>
      prev.map((r) =>
        r.id === studentId ? { ...r, status: newStatus } : r
      )
    );
  }

  async function handleSave() {
    if (!selectedClassId || !date) return;
    setSaving(true);
    try {
      await api.post("/attendance/bulk", {
        classId: Number(selectedClassId),
        date,
        records: rows.map((r) => ({
          studentId: r.id,
          status: r.status,
        })),
      });

      // Reload from server to ensure we see what's actually saved
      await loadAttendance(selectedClassId, date);
      alert("Attendance saved");
    } catch (err) {
      console.error(err);
      alert("Failed to save attendance");
    } finally {
      setSaving(false);
    }
  }

  const canEdit = isAdmin || isTeacher;

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold text-slate-900">
            Attendance
          </h1>
          {canEdit && (
            <span className="inline-flex items-center rounded-full bg-slate-900 text-white text-[11px] px-3 py-1">
              {isAdmin ? "Admin" : "Teacher"} can update
            </span>
          )}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3 mb-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">
              Class
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-slate-900/10"
            >
              <option value="">Select class</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-500 mb-1">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-slate-900/10"
            />
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !selectedClassId || !date}
              className="ml-auto px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          )}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          {loading ? (
            <p className="text-sm text-slate-500">Loading...</p>
          ) : rows.length === 0 ? (
            <p className="text-sm text-slate-500">
              Select class and date to view attendance.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs md:text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-500">
                    <th className="text-left px-3 py-2 font-medium">
                      Roll
                    </th>
                    <th className="text-left px-3 py-2 font-medium">
                      Student
                    </th>
                    <th className="text-left px-3 py-2 font-medium">
                      Status
                    </th>
                    <th className="text-left px-3 py-2 font-medium">
                      Approved Leave
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr
                      key={r.id}
                      className="border-t border-slate-50 align-middle"
                    >
                      <td className="px-3 py-2">{r.rollNo}</td>
                      <td className="px-3 py-2">{r.name}</td>
                      <td className="px-3 py-2">
                        <select
                          value={r.status}
                          onChange={(e) =>
                            updateStatus(r.id, e.target.value)
                          }
                          disabled={!canEdit}
                          className={
                            "border border-slate-200 rounded-xl px-2 py-1 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-slate-900/10"
                          }
                        >
                          <option value="PRESENT">Present</option>
                          <option value="ABSENT">Absent</option>
                          <option value="LEAVE">Leave</option>
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        {r.hasApprovedLeave ? (
                          <span className="inline-flex px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[11px] font-medium">
                            Approved leave
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            &nbsp;
                          </span>
                        )}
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
