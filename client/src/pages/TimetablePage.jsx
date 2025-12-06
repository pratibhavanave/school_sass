import React, { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import api, {
  getTimetable,
  createTimetableEntry,
  deleteTimetableEntry,
} from "../api";

const DAYS = [
  { value: "MON", label: "Monday" },
  { value: "TUE", label: "Tuesday" },
  { value: "WED", label: "Wednesday" },
  { value: "THU", label: "Thursday" },
  { value: "FRI", label: "Friday" },
  { value: "SAT", label: "Saturday" },
];

export default function TimetablePage() {
  const [role, setRole] = useState(null);

  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);

  // filters (mainly for admin)
  const [filterClassId, setFilterClassId] = useState("");
  const [filterDay, setFilterDay] = useState("");

  // create form (admin)
  const [classId, setClassId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [day, setDay] = useState("MON");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("09:45");
  const [subject, setSubject] = useState("");
  const [saving, setSaving] = useState(false);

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
  const isStudent = role === "STUDENT";

  async function loadTimetable() {
    setLoading(true);
    try {
      const params = {};
      if (isAdmin && filterClassId) params.classId = filterClassId;
      if (filterDay) params.day = filterDay;

      const res = await getTimetable(params);
      setEntries(res.data || []);
    } catch (err) {
      console.error(err);
      alert("Failed to load timetable");
    } finally {
      setLoading(false);
    }
  }

  async function loadAuxData() {
    // only admin needs classes + teachers
    if (!isAdmin) return;
    try {
      const [classesRes, teachersRes] = await Promise.all([
        api.get("/classes"),
        api.get("/teachers"),
      ]);
      setClasses(classesRes.data || []);
      setTeachers(teachersRes.data || []);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    if (!role) return;
    loadTimetable();
    loadAuxData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  useEffect(() => {
    if (role) {
      loadTimetable();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterClassId, filterDay]);

  async function handleCreate(e) {
    e.preventDefault();
    if (!classId || !day || !startTime || !endTime || !subject.trim()) return;

    setSaving(true);
    try {
      await createTimetableEntry({
        classId,
        teacherId: teacherId || null,
        day,
        startTime,
        endTime,
        subject,
      });

      setClassId("");
      setTeacherId("");
      setDay("MON");
      setStartTime("09:00");
      setEndTime("09:45");
      setSubject("");

      await loadTimetable();
    } catch (err) {
      console.error(err);
      alert("Failed to create entry");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this timetable entry?")) return;
    try {
      await deleteTimetableEntry(id);
      await loadTimetable();
    } catch (err) {
      console.error(err);
      alert("Failed to delete entry");
    }
  }

  // Group entries by day for nicer view
  const entriesByDay = DAYS.map((d) => ({
    day: d,
    items: entries.filter((e) => e.day === d.value),
  })).filter((group) => group.items.length > 0);

  const title =
    isStudent ? "My Timetable" : isTeacher ? "My Timetable" : "Timetable";

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold text-slate-900">{title}</h1>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <span className="inline-flex items-center rounded-full bg-slate-900 text-white text-[11px] px-3 py-1">
                Admin can edit
              </span>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3 mb-4 flex flex-wrap gap-3 items-end">
          {isAdmin && (
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">
                Class filter
              </label>
              <select
                value={filterClassId}
                onChange={(e) => setFilterClassId(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-slate-900/10"
              >
                <option value="">All classes</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-[11px] text-slate-500 mb-1">
              Day filter
            </label>
            <select
              value={filterDay}
              onChange={(e) => setFilterDay(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-slate-900/10"
            >
              <option value="">All days</option>
              {DAYS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Create form (admin only) */}
        {isAdmin && (
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-2xl border border-slate-200 p-4 mb-6"
          >
            <p className="text-sm font-semibold text-slate-800 mb-3">
              Add timetable entry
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

              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Teacher (optional)
                </label>
                <select
                  value={teacherId}
                  onChange={(e) => setTeacherId(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-slate-900/10"
                >
                  <option value="">None</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.user?.name || t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Day
                </label>
                <select
                  value={day}
                  onChange={(e) => setDay(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-slate-900/10"
                >
                  {DAYS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Subject
                </label>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900/10"
                  placeholder="Maths, Science..."
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Start time
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900/10"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  End time
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900/10"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Add entry"}
              </button>
            </div>
          </form>
        )}

        {/* Timetable view */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          {loading ? (
            <p className="text-sm text-slate-500">Loading timetable...</p>
          ) : entries.length === 0 ? (
            <p className="text-sm text-slate-500">No entries yet.</p>
          ) : (
            <div className="space-y-4">
              {entriesByDay.map((group) => (
                <div key={group.day.value}>
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-sm font-semibold text-slate-800">
                      {group.day.label}
                    </h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs md:text-sm">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500">
                          {isAdmin && (
                            <th className="text-left px-3 py-2 font-medium">
                              Class
                            </th>
                          )}
                          <th className="text-left px-3 py-2 font-medium">
                            Time
                          </th>
                          <th className="text-left px-3 py-2 font-medium">
                            Subject
                          </th>
                          <th className="text-left px-3 py-2 font-medium">
                            Teacher
                          </th>
                          {isAdmin && (
                            <th className="text-left px-3 py-2 font-medium">
                              Actions
                            </th>
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {group.items.map((e) => (
                          <tr
                            key={e.id}
                            className="border-t border-slate-50"
                          >
                            {isAdmin && (
                              <td className="px-3 py-2">
                                {e.class?.name || "-"}
                              </td>
                            )}
                            <td className="px-3 py-2">
                              {e.startTime} - {e.endTime}
                            </td>
                            <td className="px-3 py-2">{e.subject}</td>
                            <td className="px-3 py-2">
                              {e.teacher?.user?.name || "-"}
                            </td>
                            {isAdmin && (
                              <td className="px-3 py-2">
                                <button
                                  type="button"
                                  onClick={() => handleDelete(e.id)}
                                  className="text-[11px] text-red-500 hover:text-red-700"
                                >
                                  Delete
                                </button>
                              </td>
                            )}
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
      </div>
    </AppLayout>
  );
}
