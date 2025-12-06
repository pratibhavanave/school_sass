const express = require("express");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const router = express.Router();

/**
 * GET /api/dashboard
 * - ADMIN: global counts + today's attendance + per-class attendance
 * - TEACHER: their classes + students + today's attendance per class
 */
router.get("/", async (req, res) => {
  const { role, id: userId } = req.user;

  // IMPORTANT: match whatever you use in Attendance create/fetch
  // Your attendance APIs already use a string like "YYYY-MM-DD"
  const today = new Date().toISOString().split("T")[0]; // e.g. "2025-12-05"

  // =========================
  // ADMIN DASHBOARD
  // =========================
  if (role === "ADMIN") {
    try {
      const [students, teachers, classes, attendanceToday, classList] =
        await Promise.all([
          prisma.student.count(),
          prisma.teacher.count(),
          prisma.class.count(),
          prisma.attendance.findMany({
            where: { date: today }, // 👈 string, same as other routes
            select: { status: true, classId: true },
          }),
          prisma.class.findMany({
            include: {
              students: true,
              // 👇 relation name from your schema: "Attendance" (capital A)
              Attendance: {
                where: { date: today }, // 👈 same string filter
                select: { status: true },
              },
            },
            orderBy: { id: "asc" },
          }),
        ]);

      const present = attendanceToday.filter(
        (a) => a.status === "PRESENT"
      ).length;
      const absent = attendanceToday.filter(
        (a) => a.status === "ABSENT"
      ).length;

      const classStats = classList.map((c) => {
        const totalStudents = c.students.length;
        const presentCount = c.Attendance.filter(
          (a) => a.status === "PRESENT"
        ).length;
        const absentCount = c.Attendance.filter(
          (a) => a.status === "ABSENT"
        ).length;
        const totalMarked = presentCount + absentCount;
        const percentage =
          totalStudents > 0
            ? Math.round((presentCount / totalStudents) * 100)
            : 0;

        return {
          id: c.id,
          name: c.name,
          section: c.section,
          totalStudents,
          presentCount,
          absentCount,
          totalMarked,
          percentage,
        };
      });

      return res.json({
        role: "ADMIN",
        cards: {
          totalStudents: students,
          totalTeachers: teachers,
          totalClasses: classes,
        },
        todayAttendance: {
          date: today,
          totalMarked: attendanceToday.length,
          present,
          absent,
        },
        classStats,
      });
    } catch (err) {
      console.error("ADMIN dashboard error:", err);
      return res.status(500).json({ message: "Dashboard error" });
    }
  }

  // =========================
  // TEACHER DASHBOARD
  // =========================
  if (role === "TEACHER") {
    try {
      // find teacher by userId
      const teacher = await prisma.teacher.findUnique({
        where: { userId },
        include: {
          classes: {
            include: {
              students: true,
              Attendance: {
                where: { date: today },
                select: { status: true },
              },
            },
          },
        },
      });

      if (!teacher) {
        return res.json({
          role: "TEACHER",
          cards: {
            myClasses: 0,
            myStudents: 0,
          },
          todayAttendance: {
            date: today,
            totalMarked: 0,
            present: 0,
            absent: 0,
          },
          classes: [],
          classStats: [],
        });
      }

      const classIds = teacher.classes.map((c) => c.id);
      const totalStudents = teacher.classes.reduce(
        (sum, c) => sum + c.students.length,
        0
      );

      const attendanceToday = classIds.length
        ? await prisma.attendance.findMany({
            where: {
              date: today,
              classId: { in: classIds },
            },
            select: { status: true },
          })
        : [];

      const present = attendanceToday.filter(
        (a) => a.status === "PRESENT"
      ).length;
      const absent = attendanceToday.filter(
        (a) => a.status === "ABSENT"
      ).length;

      const classStats = teacher.classes.map((c) => {
        const totalStudents = c.students.length;
        const presentCount = c.Attendance.filter(
          (a) => a.status === "PRESENT"
        ).length;
        const absentCount = c.Attendance.filter(
          (a) => a.status === "ABSENT"
        ).length;
        const totalMarked = presentCount + absentCount;
        const percentage =
          totalStudents > 0
            ? Math.round((presentCount / totalStudents) * 100)
            : 0;

        return {
          id: c.id,
          name: c.name,
          section: c.section,
          totalStudents,
          presentCount,
          absentCount,
          totalMarked,
          percentage,
        };
      });

      return res.json({
        role: "TEACHER",
        cards: {
          myClasses: teacher.classes.length,
          myStudents: totalStudents,
        },
        todayAttendance: {
          date: today,
          totalMarked: attendanceToday.length,
          present,
          absent,
        },
        classes: teacher.classes.map((c) => ({
          id: c.id,
          name: c.name,
          section: c.section,
          studentsCount: c.students.length,
        })),
        classStats,
      });
    } catch (err) {
      console.error("TEACHER dashboard error:", err);
      return res.status(500).json({ message: "Dashboard error" });
    }
  }

  // =========================
  // OTHER ROLES (e.g. STUDENT)
  // =========================
  return res.json({
    role,
    message: "Limited dashboard for this role.",
  });
});

module.exports = router;
