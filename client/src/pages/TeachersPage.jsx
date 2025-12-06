import React, { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import api from "../api";
import { useNavigate } from "react-router-dom";

export default function TeachersPage() {
  const navigate = useNavigate();
  const [teachers, setTeachers] = useState([]);
  const [form, setForm] = useState({
    id: null,
    name: "",
    email: "",
    subject: "",
  });
  const [loading, setLoading] = useState(false);

  const isEditMode = form.id !== null;

  const fetchTeachers = async () => {
    const res = await api.get("/teachers");
    setTeachers(res.data);
  };

  useEffect(() => {
    fetchTeachers().catch(console.error);
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () =>
    setForm({
      id: null,
      name: "",
      email: "",
      subject: "",
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        subject: form.subject,
      };

      if (isEditMode) {
        await api.put(`/teachers/${form.id}`, payload);
      } else {
        await api.post("/teachers", payload);
      }

      resetForm();
      await fetchTeachers();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error saving teacher");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (t) => {
    setForm({
      id: t.id,
      name: t.name,
      email: t.email,
      subject: t.subject || "",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this teacher?")) return;
    try {
      await api.delete(`/teachers/${id}`);
      await fetchTeachers();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error deleting teacher");
    }
  };

  const handleView = (id) => {
    navigate(`/teachers/${id}`);
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">Teachers</h1>
          <p className="text-sm text-slate-500">
            Manage teacher accounts and assignments.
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
          placeholder="Full name"
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
          required
        />
        <input
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Email"
          type="email"
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
          required
        />
        <input
          name="subject"
          value={form.subject}
          onChange={handleChange}
          placeholder="Subject (optional)"
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
          >
            {loading
              ? "Saving..."
              : isEditMode
              ? "Update Teacher"
              : "Add Teacher"}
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
              <th className="text-left px-4 py-3 font-medium">Name</th>
              <th className="text-left px-4 py-3 font-medium">Email</th>
              <th className="text-left px-4 py-3 font-medium">Subject</th>
              <th className="text-left px-4 py-3 font-medium">Classes</th>
              <th className="text-right px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {teachers.map((t, idx) => (
              <tr
                key={t.id}
                className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/40"}
              >
                <td className="px-4 py-3">{t.name}</td>
                <td className="px-4 py-3">{t.email}</td>
                <td className="px-4 py-3">{t.subject || "-"}</td>
                <td className="px-4 py-3">
                  {t.classesCount > 0 ? `${t.classesCount} class(es)` : "—"}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => handleView(t.id)}
                    className="text-xs px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-100"
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleEditClick(t)}
                    className="text-xs px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-100"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(t.id)}
                    className="text-xs px-3 py-1 rounded-lg text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {teachers.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-slate-400"
                >
                  No teachers yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AppLayout>
  );
}
