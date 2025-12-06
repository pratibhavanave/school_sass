import React, { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import api from "../api";

export default function MyAttendancePage() {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [records, setRecords] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/attendance/my-summary");
      const data = res.data || {};
      setSummary(data.summary || null);
      setRecords(data.records || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load attendance summary");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
              My Attendance
            </p>
            <h1 className="text-xl font-semibold text-slate-900 mt-1">
              Attendance Summary
            </h1>
          </div>
          <button
            type="button"
            onClick={load}
            className="text-xs px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50"
          >
            Refresh
          </button>
        </div>

        {loading && (
          <p className="text-sm text-slate-500">Loading...</p>
        )}

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}

        {/* Summary cards */}
        {summary && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <SummaryCard label="Total days" value={summary.totalDays} />
            <SummaryCard label="Present" value={summary.presentDays} />
            <SummaryCard label="Absent" value={summary.absentDays} />
            <SummaryCard label="Leave" value={summary.leaveDays} />
          </div>
        )}

        {/* Records table */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          {records.length === 0 ? (
            <p className="text-xs text-slate-500">
              No attendance recorded for you yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500">
                    <th className="text-left px-3 py-2 font-medium">
                      Date
                    </th>
                    <th className="text-left px-3 py-2 font-medium">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr
                      key={r.id}
                      className="border-t border-slate-50"
                    >
                      <td className="px-3 py-2">
                        {formatDate(r.date)}
                      </td>
                      <td className="px-3 py-2">
                        <StatusBadge status={r.status} />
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

function SummaryCard({ label, value }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-3">
      <p className="text-[11px] text-slate-500 mb-1">{label}</p>
      <p className="text-lg font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  let label = status;
  let base =
    "inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium";

  if (status === "PRESENT") {
    return (
      <span className={`${base} bg-emerald-50 text-emerald-700`}>
        Present
      </span>
    );
  }
  if (status === "ABSENT") {
    return (
      <span className={`${base} bg-rose-50 text-rose-700`}>
        Absent
      </span>
    );
  }
  if (status === "LEAVE") {
    return (
      <span className={`${base} bg-amber-50 text-amber-700`}>
        Leave
      </span>
    );
  }
  return (
    <span className={`${base} bg-slate-50 text-slate-500`}>
      {label}
    </span>
  );
}

function formatDate(dateStr) {
  // Attendance.date is "YYYY-MM-DD"
  try {
    // Safe parse for display
    const [year, month, day] = dateStr.split("-");
    const d = new Date(Number(year), Number(month) - 1, Number(day));
    return d.toLocaleDateString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}
