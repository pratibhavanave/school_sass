import React, { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import api from "../api";

export default function MarksEntryPage() {
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");

  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState("");

  const [students, setStudents] = useState([]);
  const [rows, setRows] = useState([]);

  const [loadingClasses, setLoadingClasses] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [loadingExams, setLoadingExams] = useState(false);
  const [loadingMarks, setLoadingMarks] = useState(false);
  const [saving, setSaving] = useState(false);

  const [newExam, setNewExam] = useState({
    name: "",
    term: "",
    subject: "",
    date: "",
  });
  const [creatingExam, setCreatingExam] = useState(false);

  const [editExam, setEditExam] = useState(null);
  const [updatingExam, setUpdatingExam] = useState(false);
  const [deletingExam, setDeletingExam] = useState(false);

  // Load classes on mount
  useEffect(() => {
    async function loadClasses() {
      try {
        const res = await api.get("/classes");
        setClasses(res.data || []);
      } catch (err) {
        console.error(err);
        alert("Error loading classes");
      } finally {
        setLoadingClasses(false);
      }
    }
    loadClasses();
  }, []);

  // When class changes, load students + exams
  useEffect(() => {
    if (!selectedClassId) {
      setStudents([]);
      setExams([]);
      setRows([]);
      setSelectedExamId("");
      setEditExam(null);
      return;
    }

    async function loadStudentsAndExams() {
      setLoadingStudents(true);
      setLoadingExams(true);

      try {
        const [studentsRes, examsRes] = await Promise.all([
          api.get("/students", { params: { classId: selectedClassId } }),
          api.get("/exams", { params: { classId: selectedClassId } }),
        ]);

        const studentsList = studentsRes.data || [];
        setStudents(studentsList);

        const examsList = examsRes.data || [];
        setExams(examsList);

        setRows(
          studentsList.map((s) => ({
            studentId: s.id,
            studentName: s.name,
            rollNo: s.rollNo,
            obtained: "",
            maxMarks: "",
          }))
        );
        setSelectedExamId("");
        setEditExam(null);
      } catch (err) {
        console.error(err);
        alert("Error loading students/exams");
      } finally {
        setLoadingStudents(false);
        setLoadingExams(false);
      }
    }

    loadStudentsAndExams();
  }, [selectedClassId]);

  // When exam changes, load existing marks (if any) & prepare editExam
  useEffect(() => {
    if (!selectedExamId || !students.length) {
      setRows(
        students.map((s) => ({
          studentId: s.id,
          studentName: s.name,
          rollNo: s.rollNo,
          obtained: "",
          maxMarks: "",
        }))
      );
      setEditExam(null);
      return;
    }

    const exam = exams.find((e) => String(e.id) === String(selectedExamId));
    if (exam) {
      setEditExam({
        id: exam.id,
        name: exam.name || "",
        term: exam.term || "",
        subject: exam.subject || "",
        date: exam.date || "",
      });
    } else {
      setEditExam(null);
    }

    async function loadMarks() {
      setLoadingMarks(true);
      try {
        const res = await api.get(`/marks/by-exam/${selectedExamId}`);
        const marksByStudent = new Map();
        (res.data?.rows || []).forEach((r) => {
          marksByStudent.set(r.studentId, {
            obtained: r.obtained,
            maxMarks: r.maxMarks,
          });
        });

        setRows(
          students.map((s) => {
            const existing = marksByStudent.get(s.id);
            return {
              studentId: s.id,
              studentName: s.name,
              rollNo: s.rollNo,
              obtained: existing ? String(existing.obtained) : "",
              maxMarks: existing ? String(existing.maxMarks) : "",
            };
          })
        );
      } catch (err) {
        console.error(err);
        // ignore if none yet
      } finally {
        setLoadingMarks(false);
      }
    }

    loadMarks();
  }, [selectedExamId, students, exams]);

  const onChangeClass = (e) => {
    setSelectedClassId(e.target.value || "");
  };

  const onChangeExam = (e) => {
    setSelectedExamId(e.target.value || "");
  };

  const onChangeCell = (idx, field, value) => {
    setRows((prev) => {
      const copy = [...prev];
      copy[idx] = {
        ...copy[idx],
        [field]: value,
      };
      return copy;
    });
  };

  const handleCreateExam = async (e) => {
    e.preventDefault();
    if (!selectedClassId) {
      alert("Select a class before creating an exam");
      return;
    }
    if (!newExam.name || !newExam.subject) {
      alert("Exam name and subject are required");
      return;
    }

    setCreatingExam(true);
    try {
      const res = await api.post("/exams", {
        name: newExam.name,
        term: newExam.term || null,
        subject: newExam.subject,
        date: newExam.date || null,
        classId: Number(selectedClassId),
      });

      const created = res.data;
      setExams((prev) => [created, ...prev]);
      setSelectedExamId(String(created.id));
      setNewExam({
        name: "",
        term: "",
        subject: "",
        date: "",
      });
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error creating exam");
    } finally {
      setCreatingExam(false);
    }
  };

  const handleSaveMarks = async () => {
    if (!selectedClassId) {
      alert("Select a class first.");
      return;
    }
    if (!selectedExamId) {
      alert("Select an exam or create one first.");
      return;
    }

    const marksPayload = rows
      .map((r) => {
        const obtained = String(r.obtained || "").trim();
        const maxMarks = String(r.maxMarks || "").trim();
        if (!obtained && !maxMarks) return null;
        return {
          studentId: r.studentId,
          obtained: Number(obtained),
          maxMarks: Number(maxMarks || 0),
        };
      })
      .filter(Boolean);

    if (marksPayload.length === 0) {
      alert("No marks entered.");
      return;
    }

    setSaving(true);
    try {
      const res = await api.post("/marks/bulk", {
        examId: Number(selectedExamId),
        marks: marksPayload,
      });

      alert(
        `Marks saved: ${res.data.savedCount}. Skipped students: ${
          (res.data.skippedInvalidStudents || []).length
        }`
      );
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error saving marks");
    } finally {
      setSaving(false);
    }
  };

  const handleEditExamChange = (field, value) => {
    setEditExam((prev) =>
      prev ? { ...prev, [field]: value } : prev
    );
  };

  const handleUpdateExam = async (e) => {
    e.preventDefault();
    if (!editExam || !editExam.id) return;

    setUpdatingExam(true);
    try {
      const res = await api.put(`/exams/${editExam.id}`, {
        name: editExam.name,
        term: editExam.term,
        subject: editExam.subject,
        date: editExam.date,
      });

      const updated = res.data;
      setExams((prev) =>
        prev.map((ex) => (ex.id === updated.id ? updated : ex))
      );

      alert("Exam updated");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error updating exam");
    } finally {
      setUpdatingExam(false);
    }
  };

  const handleDeleteExam = async () => {
    if (!editExam || !editExam.id) return;

    if (
      !window.confirm(
        "Delete this exam and all its marks? This cannot be undone."
      )
    ) {
      return;
    }

    setDeletingExam(true);
    try {
      await api.delete(`/exams/${editExam.id}`);

      setExams((prev) => prev.filter((ex) => ex.id !== editExam.id));
      setSelectedExamId("");
      setEditExam(null);
      setRows(
        students.map((s) => ({
          studentId: s.id,
          studentName: s.name,
          rollNo: s.rollNo,
          obtained: "",
          maxMarks: "",
        }))
      );

      alert("Exam deleted");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error deleting exam");
    } finally {
      setDeletingExam(false);
    }
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Marks entry
          </h1>
          <p className="text-xs text-slate-500">
            Select a class & exam, then enter marks for each student.
          </p>
        </div>
      </div>

      {/* Top filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-xs text-slate-500 mb-1">
            Class
          </label>
          <select
            value={selectedClassId}
            onChange={onChangeClass}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
          >
            <option value="">
              {loadingClasses ? "Loading classes..." : "Select class"}
            </option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.section ? ` - ${c.section}` : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-500 mb-1">
            Exam
          </label>
          <select
            value={selectedExamId}
            onChange={onChangeExam}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
            disabled={!selectedClassId || loadingExams}
          >
            <option value="">
              {loadingExams
                ? "Loading exams..."
                : "Select exam (or create below)"}
            </option>
            {exams.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} — {e.subject}
                {e.term ? ` (${e.term})` : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Create exam */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4">
        <p className="text-sm font-medium text-slate-800 mb-2">
          Create a new exam for this class
        </p>
        <form
          onSubmit={handleCreateExam}
          className="grid grid-cols-1 md:grid-cols-4 gap-3 text-sm"
        >
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Exam name *
            </label>
            <input
              value={newExam.name}
              onChange={(e) =>
                setNewExam((x) => ({ ...x, name: e.target.value }))
              }
              placeholder="Unit Test 1"
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
              disabled={!selectedClassId}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Term
            </label>
            <input
              value={newExam.term}
              onChange={(e) =>
                setNewExam((x) => ({ ...x, term: e.target.value }))
              }
              placeholder="Term 1 / Mid Term"
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
              disabled={!selectedClassId}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Subject *
            </label>
            <input
              value={newExam.subject}
              onChange={(e) =>
                setNewExam((x) => ({ ...x, subject: e.target.value }))
              }
              placeholder="Maths"
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
              disabled={!selectedClassId}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Date
            </label>
            <input
              value={newExam.date}
              onChange={(e) =>
                setNewExam((x) => ({ ...x, date: e.target.value }))
              }
              placeholder="YYYY-MM-DD"
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
              disabled={!selectedClassId}
            />
          </div>
          <div className="md:col-span-4 flex justify-end">
            <button
              type="submit"
              disabled={!selectedClassId || creatingExam}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
            >
              {creatingExam ? "Creating..." : "Create exam"}
            </button>
          </div>
        </form>
      </div>

      {/* Edit selected exam */}
      {editExam && (
        <div className="bg-white rounded-2xl border border-amber-200 p-4 mb-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-slate-800">
              Edit selected exam
            </p>
            <button
              type="button"
              onClick={handleDeleteExam}
              disabled={deletingExam}
              className="text-xs px-3 py-1 rounded-full border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-60"
            >
              {deletingExam ? "Deleting..." : "Delete exam"}
            </button>
          </div>
          <form
            onSubmit={handleUpdateExam}
            className="grid grid-cols-1 md:grid-cols-4 gap-3 text-sm"
          >
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Exam name
              </label>
              <input
                value={editExam.name}
                onChange={(e) =>
                  handleEditExamChange("name", e.target.value)
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Term
              </label>
              <input
                value={editExam.term}
                onChange={(e) =>
                  handleEditExamChange("term", e.target.value)
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Subject
              </label>
              <input
                value={editExam.subject}
                onChange={(e) =>
                  handleEditExamChange("subject", e.target.value)
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Date
              </label>
              <input
                value={editExam.date}
                onChange={(e) =>
                  handleEditExamChange("date", e.target.value)
                }
                placeholder="YYYY-MM-DD"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div className="md:col-span-4 flex justify-end">
              <button
                type="submit"
                disabled={updatingExam}
                className="px-4 py-2 rounded-xl bg-amber-500 text-white text-sm font-medium hover:bg-amber-600 disabled:opacity-60"
              >
                {updatingExam ? "Saving..." : "Save exam changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Marks table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-slate-800">
            Enter marks
          </p>
          <button
            onClick={handleSaveMarks}
            disabled={
              saving ||
              !selectedClassId ||
              !selectedExamId ||
              loadingStudents ||
              loadingMarks
            }
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save marks"}
          </button>
        </div>

        {!selectedClassId ? (
          <p className="text-sm text-slate-500">
            Select a class to begin.
          </p>
        ) : loadingStudents || loadingMarks ? (
          <p className="text-sm text-slate-500">Loading students...</p>
        ) : students.length === 0 ? (
          <p className="text-sm text-slate-500">
            No students found for this class.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="text-left px-3 py-2 font-medium">#</th>
                  <th className="text-left px-3 py-2 font-medium">
                    Roll No
                  </th>
                  <th className="text-left px-3 py-2 font-medium">
                    Student
                  </th>
                  <th className="text-left px-3 py-2 font-medium">
                    Obtained
                  </th>
                  <th className="text-left px-3 py-2 font-medium">
                    Max marks
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, idx) => (
                  <tr
                    key={r.studentId}
                    className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/60"}
                  >
                    <td className="px-3 py-2">{idx + 1}</td>
                    <td className="px-3 py-2">{r.rollNo}</td>
                    <td className="px-3 py-2">{r.studentName}</td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        className="w-24 px-2 py-1 rounded-lg border border-slate-200"
                        value={r.obtained}
                        onChange={(e) =>
                          onChangeCell(idx, "obtained", e.target.value)
                        }
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        className="w-24 px-2 py-1 rounded-lg border border-slate-200"
                        value={r.maxMarks}
                        onChange={(e) =>
                          onChangeCell(idx, "maxMarks", e.target.value)
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
