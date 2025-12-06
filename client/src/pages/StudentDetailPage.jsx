import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import api from "../api";
import StudentCommunicationsSection from "../components/StudentCommunicationsSection";

export default function StudentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const [report, setReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(true);

  useEffect(() => {
    async function loadStudent() {
      try {
        const res = await api.get(`/students/${id}`);
        setStudent(res.data);
        setForm(res.data);
      } catch (err) {
        console.error(err);
        alert("Error loading student");
      } finally {
        setLoading(false);
      }
    }

    async function loadReport() {
      try {
        const res = await api.get(`/marks/by-student/${id}`);
        setReport(res.data);
      } catch (err) {
        console.error(err);
        // no alert here; just show 'no marks'
      } finally {
        setReportLoading(false);
      }
    }

    loadStudent();
    loadReport();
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
      await api.put(`/students/${id}`, {
        name: form.name,
        email: form.email,
        rollNo: form.rollNo,
        classId: form.classId,
        phone: form.phone,
        address: form.address,
        dob: form.dob,
        gender: form.gender,
        parentName: form.parentName,
        parentPhone: form.parentPhone,
      });
      alert("Student profile updated");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error updating student");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <p className="text-sm text-slate-500">Loading student...</p>
      </AppLayout>
    );
  }

  if (!student || !form) {
    return (
      <AppLayout>
        <p className="text-sm text-red-500">Student not found.</p>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate("/students")}
          className="text-sm text-slate-600 hover:underline"
        >
          ← Back to students
        </button>

        <button
          onClick={() => navigate(`/students/${id}/report`)}
          className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
        >
          View report card
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Summary card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h1 className="text-xl font-semibold text-slate-800 mb-1">
            {form.name}
          </h1>
          <p className="text-sm text-slate-500 mb-3">
            Roll No: {form.rollNo}
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Class</span>
              <span className="font-medium text-slate-800">
                {form.className || "Not assigned"}
              </span>
            </div>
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
            {form.parentPhone && (
              <div className="flex justify-between">
                <span className="text-slate-500">Parent Phone</span>
                <span className="font-medium text-slate-800">
                  {form.parentPhone}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Editable profile form */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-slate-800 mb-3">
            Student profile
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
                Roll No
              </label>
              <input
                name="rollNo"
                value={form.rollNo || ""}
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
                Gender
              </label>
              <input
                name="gender"
                value={form.gender || ""}
                onChange={handleChange}
                placeholder="Male/Female/Other"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Parent name
              </label>
              <input
                name="parentName"
                value={form.parentName || ""}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Parent phone
              </label>
              <input
                name="parentPhone"
                value={form.parentPhone || ""}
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

      {/* Communications / Notes section */}
      <StudentCommunicationsSection studentId={student.id} />

      {/* Marks & Report section */}
      <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-800">
              Marks & report card
            </h2>
            <p className="text-xs text-slate-500">
              Summary of exams, subjects and percentages.
            </p>
          </div>
          {!reportLoading && report && report.totalMax > 0 && (
            <div className="text-right">
              <p className="text-xs text-slate-500">Overall percentage</p>
              <p className="text-xl font-semibold text-slate-900">
                {report.percentage}%
              </p>
            </div>
          )}
        </div>

        {reportLoading ? (
          <p className="text-sm text-slate-500">Loading marks...</p>
        ) : !report || !report.terms || report.terms.length === 0 ? (
          <p className="text-sm text-slate-500">
            No marks recorded yet for this student.
          </p>
        ) : (
          <div className="space-y-6">
            {report.terms.map((term) => (
              <div key={term.term}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-slate-700">
                    {term.term}
                  </p>
                  <p className="text-xs text-slate-500">
                    Term percentage:{" "}
                    <span className="font-semibold text-slate-800">
                      {term.percentage}%
                    </span>
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="text-left px-3 py-2 font-medium">
                          Exam
                        </th>
                        <th className="text-left px-3 py-2 font-medium">
                          Subject
                        </th>
                        <th className="text-left px-3 py-2 font-medium">
                          Date
                        </th>
                        <th className="text-left px-3 py-2 font-medium">
                          Marks
                        </th>
                        <th className="text-left px-3 py-2 font-medium">
                          %
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {term.exams.map((e, idx) => (
                        <tr
                          key={e.examId + "-" + idx}
                          className={
                            idx % 2 === 0 ? "bg-white" : "bg-slate-50/60"
                          }
                        >
                          <td className="px-3 py-2">{e.examName}</td>
                          <td className="px-3 py-2">{e.subject}</td>
                          <td className="px-3 py-2">
                            {e.date || "-"}
                          </td>
                          <td className="px-3 py-2">
                            {e.obtained} / {e.maxMarks}
                          </td>
                          <td className="px-3 py-2">
                            {e.percentage}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
