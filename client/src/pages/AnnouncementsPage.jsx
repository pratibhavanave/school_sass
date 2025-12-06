import React, { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import api, {
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
} from "../api";

export default function AnnouncementsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState("ALL");
  const [role, setRole] = useState(null);
  const [saving, setSaving] = useState(false);

  // figure out role from localStorage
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

  async function load() {
    try {
      const res = await getAnnouncements();
      setItems(res.data || []);
    } catch (err) {
      console.error(err);
      alert("Failed to load announcements");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const isAdmin = role === "ADMIN";

  async function handleCreate(e) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    setSaving(true);
    try {
      await createAnnouncement({ title, body, audience });
      setTitle("");
      setBody("");
      setAudience("ALL");
      await load();
    } catch (err) {
      console.error(err);
      alert("Failed to create announcement");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this announcement?")) return;

    try {
      await deleteAnnouncement(id);
      await load();
    } catch (err) {
      console.error(err);
      alert("Failed to delete announcement");
    }
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold text-slate-900">
            Announcements
          </h1>
          {isAdmin && (
            <span className="inline-flex items-center rounded-full bg-slate-900 text-white text-[11px] px-3 py-1">
              Admin can post
            </span>
          )}
        </div>

        {/* Create form (admin only) */}
        {isAdmin && (
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-2xl border border-slate-200 p-4 mb-6"
          >
            <p className="text-sm font-semibold text-slate-800 mb-3">
              New announcement
            </p>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
              <div className="md:col-span-3">
                <label className="block text-xs text-slate-500 mb-1">
                  Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900/10"
                  placeholder="e.g. PTM on Saturday, 10th"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Audience
                </label>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900/10 bg-white"
                >
                  <option value="ALL">Everyone</option>
                  <option value="TEACHERS">Teachers only</option>
                  <option value="STUDENTS">Students only</option>
                </select>
              </div>
            </div>

            <div className="mb-3">
              <label className="block text-xs text-slate-500 mb-1">
                Message
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={3}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900/10 resize-y"
                placeholder="Write the announcement details here..."
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
              >
                {saving ? "Posting..." : "Post announcement"}
              </button>
            </div>
          </form>
        )}

        {/* List */}
        <div className="space-y-3">
          {loading ? (
            <p className="text-sm text-slate-500">
              Loading announcements...
            </p>
          ) : items.length === 0 ? (
            <p className="text-sm text-slate-500">
              No announcements yet.
            </p>
          ) : (
            items.map((a) => (
              <div
                key={a.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-start md:justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold text-slate-900">
                      {a.title}
                    </p>
                    <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600 uppercase tracking-wide">
                      {a.audience === "ALL"
                        ? "Everyone"
                        : a.audience === "TEACHERS"
                        ? "Teachers"
                        : "Students"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 whitespace-pre-line">
                    {a.body}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-2">
                    Posted by{" "}
                    <span className="font-medium">
                      {a.createdBy?.name || "Admin"}
                    </span>{" "}
                    •{" "}
                    {new Date(a.createdAt).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>

                {isAdmin && (
                  <button
                    onClick={() => handleDelete(a.id)}
                    className="self-end text-[11px] text-red-500 hover:text-red-700"
                  >
                    Delete
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}
