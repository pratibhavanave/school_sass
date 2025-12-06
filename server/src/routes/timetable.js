const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// GET /api/timetable
// ADMIN: can filter by ?classId, ?day
// TEACHER: own timetable (optional ?day)
// STUDENT: class timetable (optional ?day)
router.get("/", async (req, res) => {
  const { id: userId, role } = req.user;
  const { classId, day } = req.query;

  try {
    let where = {};

    if (role === "ADMIN") {
      if (classId) {
        const cid = Number(classId);
        if (!isNaN(cid)) where.classId = cid;
      }
    } else if (role === "TEACHER") {
      const teacher = await prisma.teacher.findUnique({
        where: { userId },
      });
      if (!teacher) {
        return res.status(404).json({ message: "Teacher not found" });
      }
      where.teacherId = teacher.id;
    } else if (role === "STUDENT") {
      const student = await prisma.student.findUnique({
        where: { userId },
      });
      if (!student || !student.classId) {
        return res
          .status(404)
          .json({ message: "Student or class not found" });
      }
      where.classId = student.classId;
    } else {
      return res.json([]);
    }

    if (day) {
      // Expect MON/TUE/WED/THU/FRI/SAT
      where.day = day;
    }

    const entries = await prisma.timetableEntry.findMany({
      where,
      orderBy: [
        { day: "asc" },
        { startTime: "asc" },
      ],
      include: {
        class: true,
        teacher: {
          include: {
            user: true,
          },
        },
      },
    });

    res.json(entries);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load timetable" });
  }
});

// POST /api/timetable (ADMIN only)
router.post("/", async (req, res) => {
  const { role } = req.user;

  if (role !== "ADMIN") {
    return res
      .status(403)
      .json({ message: "Only admin can create timetable entries" });
  }

  const { classId, teacherId, day, startTime, endTime, subject } = req.body;

  if (!classId || !day || !startTime || !endTime || !subject) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const cid = Number(classId);
  const tid = teacherId ? Number(teacherId) : null;

  if (isNaN(cid) || (teacherId && isNaN(tid))) {
    return res.status(400).json({ message: "Invalid classId/teacherId" });
  }

  try {
    const entry = await prisma.timetableEntry.create({
      data: {
        classId: cid,
        teacherId: tid,
        day,
        startTime,
        endTime,
        subject,
      },
    });

    res.status(201).json(entry);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create entry" });
  }
});

// DELETE /api/timetable/:id  (ADMIN only)
router.delete("/:id", async (req, res) => {
  const { role } = req.user;

  if (role !== "ADMIN") {
    return res
      .status(403)
      .json({ message: "Only admin can delete timetable entries" });
  }

  const id = Number(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ message: "Invalid id" });
  }

  try {
    await prisma.timetableEntry.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete entry" });
  }
});

module.exports = router;
