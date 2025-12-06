import React, { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import api, { getFees, saveFee, updateFee } from "../api";

export default function FeesPage() {
  const [role, setRole] = useState(null);
  const [students, setStudents] = useState([]);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);

  const [studentId, setStudentId] = useState("");
  const [academicYear, setAcademicYear] = useState("2025-26");
  const [term, setTerm] = useState("Term 1");
  const [amountDue, setAmountDue] = useState("");
  const [amountPaid, setAmountPaid] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);

  const [editPaid, setEditPaid] = useState({}); // { feeId: value }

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

  async function loadData() {
    try {
      if (isAdmin) {
        const [studentsRes, feesRes] = await Promise.all([
          api.get("/students"),
          getFees(),
        ]);

        setStudents(studentsRes.data || []);
        setFees(feesRes.data || []);
      } else {
        // Currently only admin is intended to use this
        setFees([]);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to load fees data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (role) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  async function handleCreate(e) {
    e.preventDefault();
    if (!studentId || !academicYear || !term || !amountDue) return;

    setSaving(true);
    try {
      await saveFee({
        studentId,
        academicYear,
        term,
        amountDue: Number(amountDue),
        amountPaid: amountPaid ? Number(amountPaid) : 0,
        dueDate: dueDate || null,
      });

      setStudentId("");
      setAcademicYear("2025-26");
      setTerm("Term 1");
      setAmountDue("");
      setAmountPaid("");
      setDueDate("");

      await loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to save fee record");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdatePaid(feeId) {
    const value = editPaid[feeId];
    if (value == null || value === "") return;

    const amountPaid = Number(value);
    if (isNaN(amountPaid)) {
      alert("Invalid amount");
      return;
    }

    try {
      await updateFee(feeId, { amountPaid });
      await loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to update paid amount");
    }
  }

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold text-slate-900">Fees</h1>
          {isAdmin && (
            <span className="inline-flex items-center rounded-full bg-slate-900 text-white text-[11px] px-3 py-1">
              Admin only
            </span>
          )}
        </div>

        {!isAdmin ? (
          <p className="text-sm text-slate-500">
            Only admin can manage fees.
          </p>
        ) : (
          <>
            {/* Create / upsert fee record */}
            <form
              onSubmit={handleCreate}
              className="bg-white rounded-2xl border border-slate-200 p-4 mb-6"
            >
              <p className="text-sm font-semibold text-slate-800 mb-3">
                Create / update fee record
              </p>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Student
                  </label>
                  <select
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-slate-900/10"
                  >
                    <option value="">Select student</option>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.user?.name || s.name}{" "}
                        {s.class?.name ? `(${s.class.name})` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Academic year
                  </label>
                  <input
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900/10"
                    placeholder="2025-26"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Term
                  </label>
                  <select
                    value={term}
                    onChange={(e) => setTerm(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-slate-900/10"
                  >
                    <option value="Term 1">Term 1</option>
                    <option value="Term 2">Term 2</option>
                    <option value="Annual">Annual</option>
                    <option value="GENERAL">General</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Due date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900/10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Amount due
                  </label>
                  <input
                    type="number"
                    value={amountDue}
                    onChange={(e) => setAmountDue(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900/10"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Amount paid (optional)
                  </label>
                  <input
                    type="number"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900/10"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save fee"}
                </button>
              </div>
            </form>

            {/* List of fee records */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              {loading ? (
                <p className="text-sm text-slate-500">
                  Loading fee records...
                </p>
              ) : fees.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No fee records yet.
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
                          Year / Term
                        </th>
                        <th className="text-left px-3 py-2 font-medium">
                          Due date
                        </th>
                        <th className="text-left px-3 py-2 font-medium">
                          Amount
                        </th>
                        <th className="text-left px-3 py-2 font-medium">
                          Paid
                        </th>
                        <th className="text-left px-3 py-2 font-medium">
                          Status
                        </th>
                        <th className="text-left px-3 py-2 font-medium">
                          Update paid
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {fees.map((f) => {
                        const statusColor =
                          f.status === "PAID"
                            ? "bg-emerald-50 text-emerald-700"
                            : f.status === "PARTIAL"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-rose-50 text-rose-700";

                        return (
                          <tr
                            key={f.id}
                            className="border-t border-slate-50"
                          >
                            <td className="px-3 py-2">
                              {f.student?.user?.name || "-"}
                            </td>
                            <td className="px-3 py-2">
                              {f.student?.class?.name || "-"}
                            </td>
                            <td className="px-3 py-2">
                              <div className="flex flex-col">
                                <span>{f.academicYear}</span>
                                <span className="text-[11px] text-slate-500">
                                  {f.term}
                                </span>
                              </div>
                            </td>
                            <td className="px-3 py-2">
                              {f.dueDate
                                ? new Date(f.dueDate).toLocaleDateString()
                                : "-"}
                            </td>
                            <td className="px-3 py-2">
                              ₹{f.amountDue}
                            </td>
                            <td className="px-3 py-2">
                              ₹{f.amountPaid}
                            </td>
                            <td className="px-3 py-2">
                              <span
                                className={
                                  "inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium " +
                                  statusColor
                                }
                              >
                                {f.status}
                              </span>
                            </td>
                            <td className="px-3 py-2">
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  className="w-20 border border-slate-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900/10"
                                  value={
                                    editPaid[f.id] ?? f.amountPaid ?? ""
                                  }
                                  onChange={(e) =>
                                    setEditPaid((prev) => ({
                                      ...prev,
                                      [f.id]: e.target.value,
                                    }))
                                  }
                                />
                                <button
                                  type="button"
                                  onClick={() => handleUpdatePaid(f.id)}
                                  className="px-2 py-1 rounded-lg bg-slate-900 text-white text-[11px] hover:bg-slate-800"
                                >
                                  Save
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
