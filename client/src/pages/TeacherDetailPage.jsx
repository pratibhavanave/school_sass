import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import api from "../api";

export default function TeacherDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [teacher, setTeacher] = useState(null);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadTeacher() {
      try {
        const res = await api.get(`/teachers/${id}`);
        setTeacher(res.data);
        setForm(res.data);
      } catch (err) {
        console.error(err);
        alert("Error loading teacher");
      } finally {
        setLoading(false);
      }
    }
    loadTeacher();
  }, [id]);

  const handleChange = (e) => {
    setForm((f) => ({
      ...f,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/teachers/${id}`, {
        name: form.name,
        email: form.email,
        subject: form.subject,
        phone: form.phone,
        address: form.address,
        dob: form.dob,
        qualification: form.qualification,
      });
      alert("Teacher profile updated");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error updating teacher");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <p className="text-sm text-slate-500">Loading teacher...</p>
      </AppLayout>
    );
  }

  if (!teacher || !form) {
    return (
      <AppLayout>
        <p className="text-sm text-red-500">Teacher not found.</p>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <button
        onClick={() => navigate("/teachers")}
        className="mb-4 text-sm text-slate-600 hover:underline"
      >
        ← Back to teachers
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Summary card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h1 className="text-xl font-semibold text-slate-800 mb-1">
            {form.name}
          </h1>
          <p className="text-sm text-slate-500 mb-3">
            {form.subject || "Teacher"}
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Email</span>
              <span className="font-medium text-slate-800">
                {form.email}
              </span>
            </div>
            {form.phone && (
              <div className="flex justify-between">
                <span className="text-slate-500">Phone</span>
                <span className="font-medium text-slate-800">
                  {form.phone}
                </span>
              </div>
            )}
            {form.qualification && (
              <div className="flex justify-between">
                <span className="text-slate-500">Qualification</span>
                <span className="font-medium text-slate-800">
                  {form.qualification}
                </span>
              </div>
            )}
          </div>

          <div className="mt-4">
            <p className="text-xs text-slate-400 mb-1">Classes handling</p>
            {teacher.classes && teacher.classes.length > 0 ? (
              <ul className="text-sm text-slate-700 list-disc ml-4">
                {teacher.classes.map((c) => (
                  <li key={c.id}>
                    {c.name}
                    {c.section ? ` - ${c.section}` : ""}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">
                No classes assigned yet.
              </p>
            )}
          </div>
        </div>

        {/* Editable profile form */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-slate-800 mb-3">
            Teacher profile
          </h2>

          <form
            onSubmit={handleSave}
            className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm"
          >
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Full name
              </label>
              <input
                name="name"
                value={form.name || ""}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Email
              </label>
              <input
                name="email"
                type="email"
                value={form.email || ""}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Subject
              </label>
              <input
                name="subject"
                value={form.subject || ""}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Phone
              </label>
              <input
                name="phone"
                value={form.phone || ""}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Date of birth
              </label>
              <input
                name="dob"
                value={form.dob || ""}
                onChange={handleChange}
                placeholder="YYYY-MM-DD"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Qualification
              </label>
              <input
                name="qualification"
                value={form.qualification || ""}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-slate-500 mb-1">
                Address
              </label>
              <textarea
                name="address"
                value={form.address || ""}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 min-h-[60px]"
              />
            </div>

            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
