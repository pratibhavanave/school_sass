import React, { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import api from "../api";
import StudentCommunicationsSection from "../components/StudentCommunicationsSection";


export default function MyProfilePage() {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get("/students/me");
        setStudent(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <AppLayout>
      {loading ? (
        <p className="text-sm text-slate-500">Loading profile...</p>
      ) : !student ? (
        <p className="text-sm text-red-500">
          Could not load your profile. Please contact school admin.
        </p>
      ) : (
        <div className="max-w-3xl mx-auto">
          <h1 className="text-xl font-semibold text-slate-900 mb-4">
            My Profile
          </h1>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4">
            <p className="text-sm font-semibold text-slate-800 mb-1">
              Basic details
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-slate-500">Name</p>
                <p className="text-slate-800">{student.name}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="text-slate-800">{student.email}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Roll No</p>
                <p className="text-slate-800">{student.rollNo || "-"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Class</p>
                <p className="text-slate-800">
                  {student.className || "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">DOB</p>
                <p className="text-slate-800">
                  {student.dob ? student.dob.slice(0, 10) : "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Gender</p>
                <p className="text-slate-800">{student.gender || "-"}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4">
            <p className="text-sm font-semibold text-slate-800 mb-1">
              Contact
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-slate-500">Phone</p>
                <p className="text-slate-800">{student.phone || "-"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Address</p>
                <p className="text-slate-800">
                  {student.address || "-"}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-sm font-semibold text-slate-800 mb-1">
              Parent / Guardian
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-slate-500">Name</p>
                <p className="text-slate-800">
                  {student.parentName || "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Phone</p>
                <p className="text-slate-800">
                  {student.parentPhone || "-"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
          {/* New section: notes visible to this student */}
    {student && (
      <StudentCommunicationsSection studentId={student.id} />
    )}
    </AppLayout>
  );
}
