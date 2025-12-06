import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import api from "../api";

function gradeFromPercentage(pct) {
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B";
  if (pct >= 60) return "C";
  if (pct >= 50) return "D";
  return "E";
}

export default function StudentReportCardPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReport() {
      try {
        const res = await api.get(`/marks/by-student/${id}`);
        setData(res.data);
      } catch (err) {
        console.error(err);
        alert("Error loading report card");
      } finally {
        setLoading(false);
      }
    }
    loadReport();
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <AppLayout>
        <p className="text-sm text-slate-500">Loading report card...</p>
      </AppLayout>
    );
  }

  if (!data || !data.student) {
    return (
      <AppLayout>
        <p className="text-sm text-red-500">Report card not available.</p>
      </AppLayout>
    );
  }

  const overallGrade = gradeFromPercentage(data.percentage || 0);

return (
  <AppLayout>
    <div className="flex items-center justify-between mb-4 print:hidden">
      <button
        onClick={() => navigate(`/students/${id}`)}
        className="text-xs text-slate-500 hover:text-slate-700"
      >
        ← Back to student profile
      </button>
      <button
        onClick={handlePrint}
        className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
      >
        Print / Save as PDF
      </button>
    </div>


<div className="flex justify-center print:block">
  <div
    className="
      w-full max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-sm p-8
      print:w-full print:max-w-none print:rounded-none print:border-0 print:shadow-none print:p-6
    "
  >

          {/* Header */}
          <div className="text-center mb-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400 mb-1">
              Report Card
            </div>
            <h1 className="text-2xl font-semibold text-slate-900">
              {import.meta.env.VITE_SCHOOL_NAME || "Springfield Public School"}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {import.meta.env.VITE_SCHOOL_ADDRESS ||
                "123, School Lane, City, Country"}
            </p>
          </div>

          {/* Student info stripe */}
          <div className="rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 px-5 py-4 mb-6 text-white">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wide opacity-80">
                  Student
                </p>
                <p className="text-lg font-semibold">
                  {data.student.name}
                </p>
                <p className="text-xs opacity-90 mt-1">
                  Roll No:{" "}
                  <span className="font-medium">
                    {data.student.rollNo || "-"}
                  </span>
                  {data.student.className && (
                    <>
                      {" "}
                      • Class:{" "}
                      <span className="font-medium">
                        {data.student.className}
                      </span>
                    </>
                  )}
                </p>
              </div>

              <div className="flex gap-4 text-xs md:text-sm">
                <div className="text-right">
                  <p className="uppercase tracking-wide opacity-80">
                    Overall %
                  </p>
                  <p className="text-2xl font-semibold leading-tight">
                    {data.percentage || 0}%
                  </p>
                </div>
                <div className="h-[46px] w-px bg-white/30 hidden md:block" />
                <div className="text-right">
                  <p className="uppercase tracking-wide opacity-80">
                    Grade
                  </p>
                  <p className="text-2xl font-semibold leading-tight">
                    {overallGrade}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Terms + exams */}
          {(!data.terms || data.terms.length === 0) ? (
            <p className="text-sm text-slate-500 mb-4">
              No marks have been recorded yet for this student.
            </p>
          ) : (
            <div className="space-y-6 mb-6">
              {data.terms.map((term) => (
                <div
                  key={term.term}
                  className="rounded-2xl border border-slate-100 overflow-hidden"
                >
                  <div className="bg-slate-50 px-4 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        Term
                      </p>
                      <p className="text-sm font-semibold text-slate-800">
                        {term.term}
                      </p>
                    </div>
                    <div className="text-right text-xs">
                      <p className="text-slate-500">Term percentage</p>
                      <p className="text-sm font-semibold text-slate-900">
                        {term.percentage || 0}%
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs md:text-sm">
                      <thead>
                        <tr className="bg-gradient-to-r from-slate-900 to-slate-700 text-xs uppercase tracking-wide text-slate-100">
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
                          <th className="text-left px-3 py-2 font-medium">
                            Grade
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {term.exams.map((e, idx) => {
                          const subjectGrade = gradeFromPercentage(
                            e.percentage || 0
                          );
                          return (
                            <tr
                              key={e.examId + "-" + idx}
                              className={
                                idx % 2 === 0
                                  ? "bg-white"
                                  : "bg-slate-50/70"
                              }
                            >
                              <td className="px-3 py-2">
                                {e.examName}
                              </td>
                              <td className="px-3 py-2">
                                {e.subject}
                              </td>
                              <td className="px-3 py-2">
                                {e.date || "-"}
                              </td>
                              <td className="px-3 py-2">
                                {e.obtained} / {e.maxMarks}
                              </td>
                              <td className="px-3 py-2">
                                {e.percentage}%
                              </td>
                              <td className="px-3 py-2">
                                <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-slate-900/5 text-slate-900">
                                  {subjectGrade}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Summary + signatures */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="md:col-span-1">
              <div className="rounded-2xl border border-slate-100 px-4 py-3 text-xs">
                <p className="text-[11px] uppercase tracking-wide text-slate-500 mb-1">
                  Overall summary
                </p>
                <p className="text-slate-600">
                  Total marks obtained:{" "}
                  <span className="font-semibold text-slate-900">
                    {data.totalObtained || 0}
                  </span>
                </p>
                <p className="text-slate-600">
                  Out of:{" "}
                  <span className="font-semibold text-slate-900">
                    {data.totalMax || 0}
                  </span>
                </p>
                <p className="text-slate-600 mt-1">
                  Overall percentage:{" "}
                  <span className="font-semibold text-slate-900">
                    {data.percentage || 0}%
                  </span>
                </p>
                <p className="text-slate-600">
                  Final grade:{" "}
                  <span className="font-semibold text-slate-900">
                    {overallGrade}
                  </span>
                </p>
              </div>
            </div>

            <div className="md:col-span-2 flex flex-col md:flex-row justify-between gap-6 mt-4 md:mt-0">
              <div className="flex-1 text-xs text-slate-500">
                <div className="border-t border-slate-200 mt-8 mb-1" />
                <p>Class Teacher</p>
              </div>
              <div className="flex-1 text-xs text-slate-500">
                <div className="border-t border-slate-200 mt-8 mb-1" />
                <p>Principal</p>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 mt-6 text-right">
            Generated by School Management System
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
