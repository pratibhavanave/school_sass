import React, { useEffect, useState } from "react";
import api from "../api";

export default function StudentCommunicationsSection({ studentId }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    type: "NOTE",
    channel: "PORTAL",
    subject: "",
    body: "",
    visibility: "INTERNAL",
    followUpDate: "",
    isImportant: false,
  });

  const [role, setRole] = useState(null);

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

  const canCreate = role === "ADMIN" || role === "TEACHER";

  async function loadNotes() {
    if (!studentId) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/communications/student/${studentId}`);
      setNotes(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load communications");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotes();
  }, [studentId]);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.body.trim()) return;

    setSaving(true);
    try {
      await api.post(`/communications/student/${studentId}`, {
        ...form,
        followUpDate: form.followUpDate || undefined,
      });
      // reset body & subject, keep type/channel/visibility
      setForm((prev) => ({
        ...prev,
        subject: "",
        body: "",
        followUpDate: "",
        isImportant: false,
      }));
      await loadNotes();
    } catch (err) {
      console.error(err);
      alert("Failed to add note");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this note?")) return;
    try {
      await api.delete(`/communications/${id}`);
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete note");
    }
  }

  return (
    <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-slate-900">
          Communications / Notes
        </h2>
        <button
          type="button"
          onClick={loadNotes}
          className="text-[11px] px-2 py-1 rounded-lg border border-slate-200 hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p className="text-xs text-red-600 mb-2">{error}</p>
      )}

      {/* Add note form */}
      {canCreate && (
        <form
          onSubmit={handleSubmit}
          className="mb-4 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs"
        >
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-slate-500">
              Type
            </label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className="border border-slate-200 rounded-xl px-2 py-1 bg-white"
            >
              <option value="NOTE">Note</option>
              <option value="CALL">Call</option>
              <option value="MEETING">Meeting</option>
              <option value="WHATSAPP">WhatsApp</option>
              <option value="EMAIL">Email</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-slate-500">
              Channel
            </label>
            <select
              name="channel"
              value={form.channel}
              onChange={handleChange}
              className="border border-slate-200 rounded-xl px-2 py-1 bg-white"
            >
              <option value="PORTAL">Portal</option>
              <option value="PHONE">Phone</option>
              <option value="WHATSAPP">WhatsApp</option>
              <option value="EMAIL">Email</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-slate-500">
              Visibility
            </label>
            <select
              name="visibility"
              value={form.visibility}
              onChange={handleChange}
              className="border border-slate-200 rounded-xl px-2 py-1 bg-white"
            >
              <option value="INTERNAL">Internal (Staff only)</option>
              <option value="STUDENT">Visible to Student</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-slate-500">
              Follow-up date
            </label>
            <input
              type="date"
              name="followUpDate"
              value={form.followUpDate}
              onChange={handleChange}
              className="border border-slate-200 rounded-xl px-2 py-1 bg-white"
            />
          </div>

          <div className="md:col-span-4 flex flex-col gap-1">
            <label className="text-[11px] text-slate-500">
              Subject (optional)
            </label>
            <input
              type="text"
              name="subject"
              value={form.subject}
              onChange={handleChange}
              className="border border-slate-200 rounded-xl px-3 py-1 bg-white"
              placeholder="Short subject"
            />
          </div>

          <div className="md:col-span-4 flex flex-col gap-1">
            <label className="text-[11px] text-slate-500">
              Note
            </label>
            <textarea
              name="body"
              value={form.body}
              onChange={handleChange}
              rows={3}
              className="border border-slate-200 rounded-xl px-3 py-2 bg-white resize-y"
              placeholder="E.g. Called parent, discussed performance..."
            />
          </div>

          <div className="md:col-span-4 flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-[11px] text-slate-600">
              <input
                type="checkbox"
                name="isImportant"
                checked={form.isImportant}
                onChange={handleChange}
                className="rounded border-slate-300"
              />
              Mark as important
            </label>

            <button
              type="submit"
              disabled={saving || !form.body.trim()}
              className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Add note"}
            </button>
          </div>
        </form>
      )}

      {/* Notes list */}
      {loading ? (
        <p className="text-xs text-slate-500">Loading notes...</p>
      ) : notes.length === 0 ? (
        <p className="text-xs text-slate-500">
          No notes recorded yet.
        </p>
      ) : (
        <div className="space-y-2 text-xs">
          {notes.map((n) => (
            <div
              key={n.id}
              className="border border-slate-100 rounded-2xl p-3 flex flex-col gap-1"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="inline-flex px-2 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-medium">
                    {n.type}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {n.channel}
                  </span>
                  {n.visibility === "STUDENT" && (
                    <span className="inline-flex px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-medium">
                      Visible to Student
                    </span>
                  )}
                  {n.isImportant && (
                    <span className="inline-flex px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-medium">
                      Important
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-500">
                  {n.createdBy && (
                    <span>{n.createdBy.name || n.createdBy.email}</span>
                  )}
                  <span>{formatDateTime(n.createdAt)}</span>
                </div>
              </div>

              {n.subject && (
                <p className="font-medium text-[11px] text-slate-800">
                  {n.subject}
                </p>
              )}

              <p className="text-[11px] text-slate-700 whitespace-pre-wrap">
                {n.body}
              </p>

              <div className="flex items-center justify-between mt-1">
                {n.followUpDate && (
                  <span className="text-[10px] text-slate-500">
                    Follow-up: {formatDate(n.followUpDate)}
                  </span>
                )}

                {role === "ADMIN" && (
                  <button
                    type="button"
                    onClick={() => handleDelete(n.id)}
                    className="text-[10px] text-red-600 hover:underline ml-auto"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatDate(dateStr) {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function formatDateTime(dateStr) {
  try {
    const d = new Date(dateStr);
    return d.toLocaleString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}
