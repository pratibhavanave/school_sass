import React, { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import { getMyLeaves, createMyLeave } from "../api";

const STATUS_BADGE = {
  PENDING: "bg-amber-50 text-amber-700",
  APPROVED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-rose-50 text-rose-700",
};

export default function MyLeavesPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await getMyLeaves();
      setData(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load leave requests");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!fromDate || !toDate || !reason.trim()) return;

    setSaving(true);
    try {
      await createMyLeave({
        fromDate,
        toDate,
        reason,
      });
      setFromDate("");
      setToDate("");
      setReason("");
      await load();
    } catch (err) {
      console.error(err);
      alert("Failed to submit leave request");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-xl font-semibold text-slate-900 mb-4">
          My Leave Requests
        </h1>

        {/* New request form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-4 mb-6"
        >
          <p className="text-sm font-semibold text-slate-800 mb-3">
            Apply for leave
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                From date
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900/10"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                To date
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900/10"
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="block text-xs text-slate-500 mb-1">
              Reason
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900/10 resize-y"
              placeholder="Describe why you need leave..."
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
            >
              {saving ? "Submitting..." : "Submit request"}
            </button>
          </div>
        </form>

        {/* List */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <p className="text-sm font-semibold text-slate-800 mb-2">
            History
          </p>

          {loading ? (
            <p className="text-sm text-slate-500">Loading...</p>
          ) : !data ? (
            <p className="text-sm text-red-500">
              Could not load leave data.
            </p>
          ) : data.leaves.length === 0 ? (
            <p className="text-xs text-slate-500">
              No leave requests yet.
            </p>
          ) : (
            <div className="space-y-3">
              {data.leaves.map((l) => (
                <div
                  key={l.id}
                  className="border border-slate-100 rounded-2xl p-3 flex flex-col md:flex-row md:items-center md:justify-between gap-2"
                >
                  <div>
                    <p className="text-xs text-slate-500">
                      {new Date(l.fromDate).toLocaleDateString()} –{" "}
                      {new Date(l.toDate).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-slate-800 mt-1 whitespace-pre-line">
                      {l.reason}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Applied on{" "}
                      {new Date(l.createdAt).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 self-start md:self-end">
                    <span
                      className={
                        "inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium " +
                        (STATUS_BADGE[l.status] ||
                          "bg-slate-100 text-slate-600")
                      }
                    >
                      {l.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
