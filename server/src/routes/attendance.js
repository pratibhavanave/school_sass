const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// Attendance + Leave statuses as plain strings
const ATTENDANCE_PRESENT = "PRESENT";
const ATTENDANCE_ABSENT = "ABSENT";
const ATTENDANCE_LEAVE = "LEAVE";
const LEAVE_APPROVED = "APPROVED";

/**
 * Helpers
 */
function parseDateOnly(value) {
  // Expect "YYYY-MM-DD"
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  d.setHours(0, 0, 0, 0);
  return d;
}

function getDayRange(dateOnly) {
  const start = new Date(dateOnly);
  start.setHours(0, 0, 0, 0);
  const end = new Date(dateOnly);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

/**
 * GET /api/attendance?classId=&date=YYYY-MM-DD
 * Returns students + attendance + LEAVE integration for that class + date
 */
router.get("/", async (req, res) => {
  const { classId, date } = req.query;

  if (!classId || !date) {
    return res.status(400).json({ message: "classId and date are required" });
  }

  const cid = Number(classId);
  if (Number.isNaN(cid)) {
    return res.status(400).json({ message: "Invalid classId" });
  }

  const dateKey = date; // stored as string in Attendance.date
  const dateOnly = parseDateOnly(date);
  if (!dateOnly) {
    return res.status(400).json({ message: "Invalid date format" });
  }
  const { start, end } = getDayRange(dateOnly);

  try {
    // 1) Students in this class
    const students = await prisma.student.findMany({
      where: { classId: cid },
      include: { user: true },
      orderBy: { rollNo: "asc" },
    });

    if (students.length === 0) {
      return res.json({
        classId: cid,
        date: dateKey,
        students: [],
      });
    }

    const studentIds = students.map((s) => s.id);

    // 2) Existing attendance for that class + date
    const attendance = await prisma.attendance.findMany({
      where: {
        classId: cid,
        date: dateKey, // string match "YYYY-MM-DD"
      },
    });

    // 3) Approved leaves covering this date (uses DateTime from/to)
    const leaves = await prisma.leaveRequest.findMany({
      where: {
        status: LEAVE_APPROVED,
        studentId: { in: studentIds },
        fromDate: { lte: end },
        toDate: { gte: start },
      },
    });

    const leaveMap = new Map();
    leaves.forEach((l) => {
      leaveMap.set(l.studentId, l);
    });

    const attendanceMap = new Map();
    attendance.forEach((a) => {
      attendanceMap.set(a.studentId, a);
    });

    const resultStudents = students.map((s) => {
      const existing = attendanceMap.get(s.id) || null;
      const hasApprovedLeave = leaveMap.has(s.id);

      // ✅ Attendance is only from the attendance table
      const status = existing?.status || ATTENDANCE_ABSENT;

      return {
        id: s.id,
        name: s.user?.name || "",
        rollNo: s.rollNo,
        status,
        hasApprovedLeave, // separate flag for UI badge
      };
    });

    res.json({
      classId: cid,
      date: dateKey,
      students: resultStudents,
    });
  } catch (err) {
    console.error("GET /attendance error:", err);
    res.status(500).json({ message: "Failed to load attendance" });
  }
});

/**
 * POST /api/attendance/bulk
 * Body:
 * {
 *   classId,
 *   date: "YYYY-MM-DD",
 *   records: [{ studentId, status }]
 * }
 */
router.post("/bulk", async (req, res) => {
  const { classId, date, records } = req.body;

  if (!classId || !date || !Array.isArray(records)) {
    return res
      .status(400)
      .json({ message: "classId, date, records required" });
  }

  const cid = Number(classId);
  if (Number.isNaN(cid)) {
    return res.status(400).json({ message: "Invalid classId" });
  }

  const dateKey = date; // string in Attendance.date
  const dateOnly = parseDateOnly(date);
  if (!dateOnly) {
    return res.status(400).json({ message: "Invalid date format" });
  }
  const { start, end } = getDayRange(dateOnly);

  const validStatuses = new Set([
    ATTENDANCE_PRESENT,
    ATTENDANCE_ABSENT,
    ATTENDANCE_LEAVE,
  ]);

  try {
    const studentIds = records
      .map((r) => Number(r.studentId))
      .filter((id) => !Number.isNaN(id));

    if (studentIds.length === 0) {
      return res.status(400).json({ message: "No valid studentIds" });
    }

    // We still fetch leaves so GET can show "approved leave" badge,
    // but we no longer auto-force LEAVE here.
    await prisma.leaveRequest.findMany({
      where: {
        status: LEAVE_APPROVED,
        studentId: { in: studentIds },
        fromDate: { lte: end },
        toDate: { gte: start },
      },
    });

    const ops = records.map((rec) => {
      const sid = Number(rec.studentId);
      if (Number.isNaN(sid)) return null;

      // ✅ Trust status from UI, just validate it's one of the allowed ones
      let status = rec.status;
      if (!validStatuses.has(status)) {
        status = ATTENDANCE_PRESENT;
      }

      return prisma.attendance.upsert({
        where: {
          // matches @@unique([date, studentId]) in schema
          date_studentId: {
            date: dateKey,
            studentId: sid,
          },
        },
        update: {
          status,
          classId: cid,
        },
        create: {
          studentId: sid,
          classId: cid,
          date: dateKey,
          status,
        },
      });
    });

    await Promise.all(ops.filter(Boolean));

    res.json({ success: true });
  } catch (err) {
    console.error("POST /attendance/bulk error:", err);
    res.status(500).json({ message: "Failed to save attendance" });
  }
});

/**
 * GET /api/attendance/my-summary
 * Simple summary for logged-in student (ALL records, no date filter)
 */
router.get("/my-summary", async (req, res) => {
  try {
    const userFromReq = req.user;
    if (!userFromReq) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const { id: userId, role } = userFromReq;

    if (role !== "STUDENT") {
      return res
        .status(403)
        .json({ message: "Only students can view their attendance summary" });
    }

    // 1) Find student record for this user
    const student = await prisma.student.findFirst({
      where: { userId: userId },
    });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // 2) Fetch ALL attendance records for this student
    const records = await prisma.attendance.findMany({
      where: {
        studentId: student.id,
      },
      orderBy: {
        date: "asc", // string "YYYY-MM-DD"
      },
    });

    // 3) Compute summary (LEAVE is counted separately)
    let presentDays = 0;
    let absentDays = 0;
    let leaveDays = 0;

    for (const r of records) {
      if (r.status === ATTENDANCE_PRESENT) presentDays++;
      else if (r.status === ATTENDANCE_ABSENT) absentDays++;
      else if (r.status === ATTENDANCE_LEAVE) leaveDays++;
    }

    const totalDays = records.length;
    const effectiveDays = presentDays + absentDays; // LEAVE not counted as "bad"
    const attendancePercentage =
      effectiveDays > 0
        ? Math.round((presentDays * 100) / effectiveDays)
        : 0;

    res.json({
      student: {
        id: student.id,
        name: userFromReq.name || "",
        className: null, // can be filled later if needed
        rollNo: student.rollNo,
      },
      summary: {
        totalDays,
        presentDays,
        absentDays,
        leaveDays,
        attendancePercentage,
      },
      records: records.map((r) => ({
        id: r.id,
        date: r.date, // string
        status: r.status,
        className: null,
      })),
    });
  } catch (err) {
    console.error("GET /attendance/my-summary error:", err);
    res.status(500).json({ message: "Failed to load attendance summary" });
  }
});

module.exports = router;
