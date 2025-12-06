import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import api from "../api";

export default function ClassDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [classInfo, setClassInfo] = useState(null);
  const [students, setStudents] = useState([]);
  const [loadingClass, setLoadingClass] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(true);

  useEffect(() => {
    async function loadClass() {
      try {
        const res = await api.get(`/classes/${id}`);
        setClassInfo(res.data);
      } catch (err) {
        console.error(err);
        alert("Error loading class");
      } finally {
        setLoadingClass(false);
      }
    }
    loadClass();
  }, [id]);

  useEffect(() => {
    async function loadStudents() {
      try {
        const res = await api.get(`/classes/${id}/students`);
        setStudents(res.data);
      } catch (err) {
        console.error(err);
        alert("Error loading students for this class");
      } finally {
        setLoadingStudents(false);
      }
    }
    loadStudents();
  }, [id]);

  if (loadingClass) {
    return (
      <AppLayout>
        <p className="text-sm text-slate-500">Loading class...</p>
      </AppLayout>
    );
  }

  if (!classInfo) {
    return (
      <AppLayout>
        <p className="text-sm text-red-500">Class not found.</p>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <button
        onClick={() => navigate("/classes")}
        className="mb-4 text-sm text-slate-600 hover:underline"
      >
        ← Back to classes
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Class summary */}
        <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 p-6">
          <h1 className="text-2xl font-semibold text-slate-800 mb-1">
            {classInfo.name}
            {classInfo.section ? ` - ${classInfo.section}` : ""}
          </h1>

          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Class teacher</span>
              <span className="font-medium text-slate-800">
                {classInfo.teacherName || "Not assigned"}
              </span>
            </div>
            {classInfo.teacherEmail && (
              <div className="flex justify-between">
                <span className="text-slate-500">Teacher email</span>
                <span className="font-medium text-slate-800">
                  {classInfo.teacherEmail}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500">Students</span>
              <span className="font-medium text-slate-800">
                {classInfo.studentsCount}
              </span>
            </div>
          </div>
        </div>

        {/* Students in this class */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-3">
            Students in this class
          </h2>

          {loadingStudents ? (
            <p className="text-sm text-slate-500">Loading students...</p>
          ) : students.length === 0 ? (
            <p className="text-sm text-slate-500">
              No students enrolled in this class.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium">
                      Name
                    </th>
                    <th className="text-left px-3 py-2 font-medium">
                      Email
                    </th>
                    <th className="text-left px-3 py-2 font-medium">
                      Roll No
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, idx) => (
                    <tr
                      key={s.id}
                      className={
                        idx % 2 === 0 ? "bg-white" : "bg-slate-50/40"
                      }
                    >
                      <td className="px-3 py-2">{s.name}</td>
                      <td className="px-3 py-2">{s.email}</td>
                      <td className="px-3 py-2">{s.rollNo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
