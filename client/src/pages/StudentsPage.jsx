import React, { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import api from "../api";
import { useNavigate } from "react-router-dom";

export default function StudentsPage() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);

  const [form, setForm] = useState({
    id: null,
    name: "",
    email: "",
    rollNo: "",
    classId: "",
  });
  const [loading, setLoading] = useState(false);

  const isEditMode = form.id !== null;

  const fetchData = async () => {
    const [sRes, cRes] = await Promise.all([
      api.get("/students"),
      api.get("/classes"),
    ]);
    setStudents(sRes.data);
    setClasses(cRes.data);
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
      email: "",
      rollNo: "",
      classId: "",
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        rollNo: form.rollNo,
        classId: form.classId ? parseInt(form.classId, 10) : null,
      };

      if (isEditMode) {
        await api.put(`/students/${form.id}`, payload);
      } else {
        await api.post("/students", payload);
      }

      resetForm();
      await fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error saving student");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (s) => {
    setForm({
      id: s.id,
      name: s.name,
      email: s.email,
      rollNo: s.rollNo,
      classId: s.classId ? String(s.classId) : "",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student?")) return;
    try {
      await api.delete(`/students/${id}`);
      await fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error deleting student");
    }
  };

  const handleView = (id) => {
    navigate(`/students/${id}`);
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">Students</h1>
          <p className="text-sm text-slate-500">
            Manage student records and enrollment.
          </p>
        </div>
      </div>

      {/* Create / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="mb-6 grid grid-cols-1 md:grid-cols-5 gap-3 bg-white rounded-2xl border border-slate-200 p-4"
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
          name="rollNo"
          value={form.rollNo}
          onChange={handleChange}
          placeholder="Roll no."
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
          required
        />
        <select
          name="classId"
          value={form.classId}
          onChange={handleChange}
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option value="">Select class (optional)</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
              {c.section ? ` - ${c.section}` : ""}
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
              ? "Update Student"
              : "Add Student"}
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
              <th className="text-left px-4 py-3 font-medium">Class</th>
              <th className="text-left px-4 py-3 font-medium">Roll No</th>
              <th className="text-right px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s, idx) => (
              <tr
                key={s.id}
                className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/40"}
              >
                <td className="px-4 py-3">{s.name}</td>
                <td className="px-4 py-3">{s.email}</td>
                <td className="px-4 py-3">{s.className || "-"}</td>
                <td className="px-4 py-3">{s.rollNo}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => handleView(s.id)}
                    className="text-xs px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-100"
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleEditClick(s)}
                    className="text-xs px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-100"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="text-xs px-3 py-1 rounded-lg text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-slate-400"
                >
                  No students yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AppLayout>
  );
}
