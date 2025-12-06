import React, { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import api, { getLeaves, updateLeaveStatus } from "../api";

const STATUS_BADGE = {
  PENDING: "bg-amber-50 text-amber-700",
  APPROVED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-rose-50 text-rose-700",
};

export default function LeaveRequestsPage() {
  const [role, setRole] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filterStatus, setFilterStatus] = useState("PENDING");
  const [filterClassId, setFilterClassId] = useState("");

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

  async function load() {
    if (!role) return;
    setLoading(true);
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterClassId) params.classId = filterClassId;

      const [leavesRes, classesRes] = await Promise.all([
        getLeaves(params),
        api.get("/classes"),
      ]);

      setLeaves(leavesRes.data || []);
      setClasses(classesRes.data || []);
    } catch (err) {
      console.error(err);
      alert("Failed to load leave requests");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, filterStatus, filterClassId]);

  async function handleUpdateStatus(id, status) {
    try {
      await updateLeaveStatus(id, status);
      await load();
    } catch (err) {
      console.error(err);
      alert("Failed to update leave status");
    }
  }

  const title =
    isAdmin ? "Leave Requests" : isTeacher ? "Leave Requests" : "Leaves";

  if (!isAdmin && !isTeacher) {
    return (
      <AppLayout>
        <div className="max-w-4xl mx-auto">
          <h1 className="text-xl font-semibold text-slate-900 mb-4">
            Leave Requests
          </h1>
          <p className="text-sm text-slate-500">
            Only admin and teachers can manage leave requests.
          </p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
          <span className="inline-flex items-center rounded-full bg-slate-900 text-white text-[11px] px-3 py-1">
            {isAdmin ? "Admin" : "Teacher"} can approve / reject
          </span>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3 mb-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">
              Status
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-slate-900/10"
            >
              <option value="">All</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-500 mb-1">
              Class
            </label>
            <select
              value={filterClassId}
              onChange={(e) => setFilterClassId(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-slate-900/10"
            >
              <option value="">All classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* List */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          {loading ? (
            <p className="text-sm text-slate-500">Loading...</p>
          ) : leaves.length === 0 ? (
            <p className="text-sm text-slate-500">
              No leave requests found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs md:text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-500">
                    <th className="text-left px-3 py-2 font-medium">
                      Student
                    </th>
                    <th className="text-left px-3 py-2 font-medium">
                      Class
                    </th>
                    <th className="text-left px-3 py-2 font-medium">
                      Dates
                    </th>
                    <th className="text-left px-3 py-2 font-medium">
                      Reason
                    </th>
                    <th className="text-left px-3 py-2 font-medium">
                      Status
                    </th>
                    <th className="text-left px-3 py-2 font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((l) => (
                    <tr
                      key={l.id}
                      className="border-t border-slate-50 align-top"
                    >
                      <td className="px-3 py-2">
                        <div className="flex flex-col">
                          <span>{l.student?.user?.name || "-"}</span>
                          {l.student?.rollNo && (
                            <span className="text-[11px] text-slate-500">
                              Roll: {l.student.rollNo}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        {l.student?.class?.name || "-"}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex flex-col">
                          <span>
                            {new Date(l.fromDate).toLocaleDateString()} –{" "}
                            {new Date(l.toDate).toLocaleDateString()}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Requested:{" "}
                            {new Date(l.createdAt).toLocaleString(undefined, {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <span className="whitespace-pre-line">
                          {l.reason}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex flex-col gap-1">
                          <span
                            className={
                              "inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium w-max " +
                              (STATUS_BADGE[l.status] ||
                                "bg-slate-100 text-slate-600")
                            }
                          >
                            {l.status}
                          </span>
                          {l.actedByUser && (
                            <span className="text-[11px] text-slate-400">
                              By {l.actedByUser.name}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        {l.status === "PENDING" ? (
                          <div className="flex flex-col gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateStatus(l.id, "APPROVED")
                              }
                              className="px-2 py-1 rounded-lg bg-emerald-600 text-white text-[11px] hover:bg-emerald-700"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateStatus(l.id, "REJECTED")
                              }
                              className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] hover:bg-rose-700"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            No actions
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
