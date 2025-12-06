import React, { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import api, {
  getAssignments,
  createAssignment,
  deleteAssignment,
} from "../api";

export default function AssignmentsPage() {
  const [role, setRole] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [classId, setClassId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);

  // get role from localStorage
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
  const canCreate = isAdmin || isTeacher;

  async function loadAssignments() {
    try {
      const res = await getAssignments();
      setAssignments(res.data || []);
    } catch (err) {
      console.error(err);
      alert("Failed to load assignments");
    } finally {
      setLoading(false);
    }
  }

  async function loadClasses() {
    if (!canCreate) return;
    try {
      const res = await api.get("/classes");
      setClasses(res.data || []);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadAssignments();
    loadClasses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  async function handleCreate(e) {
    e.preventDefault();
    if (!classId || !title.trim() || !description.trim() || !dueDate) return;

    setSaving(true);
    try {
      await createAssignment({
        classId,
        title,
        description,
        dueDate,
      });
      setClassId("");
      setTitle("");
      setDescription("");
      setDueDate("");
      await loadAssignments();
    } catch (err) {
      console.error(err);
      alert("Failed to create assignment");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this assignment?")) return;

    try {
      await deleteAssignment(id);
      await loadAssignments();
    } catch (err) {
      console.error(err);
      alert("Failed to delete assignment");
    }
  }

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold text-slate-900">
            {role === "STUDENT" ? "My Homework" : "Assignments"}
          </h1>
          {canCreate && (
            <span className="inline-flex items-center rounded-full bg-slate-900 text-white text-[11px] px-3 py-1">
              {isAdmin ? "Admin" : "Teacher"} can create & manage
            </span>
          )}
        </div>

        {/* Create form: admin/teacher only */}
        {canCreate && (
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-2xl border border-slate-200 p-4 mb-6"
          >
            <p className="text-sm font-semibold text-slate-800 mb-3">
              New assignment
            </p>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Class
                </label>
                <select
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-slate-900/10"
                >
                  <option value="">Select class</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs text-slate-500 mb-1">
                  Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900/10"
                  placeholder="e.g. Math Homework - Chapter 3"
                />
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

            <div className="mb-3">
              <label className="block text-xs text-slate-500 mb-1">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900/10 resize-y"
                placeholder="Add homework instructions, questions, or additional notes."
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Create assignment"}
              </button>
            </div>
          </form>
        )}

        {/* List */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          {loading ? (
            <p className="text-sm text-slate-500">Loading assignments...</p>
          ) : assignments.length === 0 ? (
            <p className="text-sm text-slate-500">
              {role === "STUDENT"
                ? "No homework assigned yet."
                : "No assignments yet."}
            </p>
          ) : (
            <div className="space-y-3">
              {assignments.map((a) => (
                <div
                  key={a.id}
                  className="border border-slate-100 rounded-2xl p-3 flex flex-col md:flex-row md:items-start md:justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-slate-900">
                        {a.title}
                      </p>
                      {a.class && (
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600 uppercase tracking-wide">
                          {a.class.name}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 whitespace-pre-line">
                      {a.description}
                    </p>
                    <div className="flex flex-wrap gap-4 mt-2 text-[11px] text-slate-500">
                      <span>
                        Due:{" "}
                        <span className="font-medium text-slate-800">
                          {new Date(a.dueDate).toLocaleDateString()}
                        </span>
                      </span>
                      <span>
                        Posted by:{" "}
                        <span className="font-medium text-slate-800">
                          {a.createdBy?.name || "Teacher"}
                        </span>
                      </span>
                    </div>
                  </div>

                  {canCreate && (
                    <button
                      onClick={() => handleDelete(a.id)}
                      className="self-end text-[11px] text-red-500 hover:text-red-700"
                    >
                      Delete
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
