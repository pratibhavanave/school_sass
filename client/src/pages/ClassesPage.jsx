import React, { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import api from "../api";
import { useNavigate } from "react-router-dom";

export default function ClassesPage() {
  const navigate = useNavigate();

  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [form, setForm] = useState({
    id: null,
    name: "",
    section: "",
    teacherId: "",
  });
  const [loading, setLoading] = useState(false);

  const isEditMode = form.id !== null;

  const fetchData = async () => {
    const [cRes, tRes] = await Promise.all([
      api.get("/classes"),
      api.get("/teachers"),
    ]);
    setClasses(cRes.data);
    setTeachers(tRes.data);
  };

  useEffect(() => {
    fetchData().catch(console.error);
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () =>
    setForm({
      id: null,
      name: "",
      section: "",
      teacherId: "",
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        section: form.section || null,
        teacherId: form.teacherId ? parseInt(form.teacherId, 10) : null,
      };

      if (isEditMode) {
        await api.put(`/classes/${form.id}`, payload);
      } else {
        await api.post("/classes", payload);
      }

      resetForm();
      await fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error saving class");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (c) => {
    setForm({
      id: c.id,
      name: c.name,
      section: c.section || "",
      teacherId: c.teacherId ? String(c.teacherId) : "",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this class?")) return;
    try {
      await api.delete(`/classes/${id}`);
      await fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error deleting class");
    }
  };

  const handleView = (id) => {
    navigate(`/classes/${id}`);
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">Classes</h1>
          <p className="text-sm text-slate-500">
            Manage classes, sections, and class teachers.
          </p>
        </div>
      </div>

      {/* Create / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-3 bg-white rounded-2xl border border-slate-200 p-4"
      >
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Class name (e.g. 6th)"
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
          required
        />
        <input
          name="section"
          value={form.section}
          onChange={handleChange}
          placeholder="Section (e.g. A)"
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
        />
        <select
          name="teacherId"
          value={form.teacherId}
          onChange={handleChange}
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option value="">Class teacher (optional)</option>
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} {t.subject ? `- ${t.subject}` : ""}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
          >
            {loading
              ? "Saving..."
              : isEditMode
              ? "Update Class"
              : "Add Class"}
          </button>
          {isEditMode && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm hover:bg-slate-50"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Class</th>
              <th className="text-left px-4 py-3 font-medium">Section</th>
              <th className="text-left px-4 py-3 font-medium">Class Teacher</th>
              <th className="text-left px-4 py-3 font-medium">Students</th>
              <th className="text-right px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {classes.map((c, idx) => (
              <tr
                key={c.id}
                className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/40"}
              >
                <td className="px-4 py-3">{c.name}</td>
                <td className="px-4 py-3">{c.section || "-"}</td>
                <td className="px-4 py-3">{c.teacherName || "—"}</td>
                <td className="px-4 py-3">{c.studentsCount}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => handleView(c.id)}
                    className="text-xs px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-100"
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleEditClick(c)}
                    className="text-xs px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-100"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="text-xs px-3 py-1 rounded-lg text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {classes.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-slate-400"
                >
                  No classes yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AppLayout>
  );
}
