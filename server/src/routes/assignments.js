const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// GET /api/assignments
// - ADMIN: all assignments (optionally filter by ?classId)
// - TEACHER: assignments they created
// - STUDENT: assignments for their class
router.get("/", async (req, res) => {
  const { id: userId, role } = req.user;

  try {
    let where = {};

    if (role === "ADMIN") {
      // optional filter by classId in query
      if (req.query.classId) {
        const classId = Number(req.query.classId);
        if (!isNaN(classId)) {
          where.classId = classId;
        }
      }
    } else if (role === "TEACHER") {
      // Homework created by this teacher
      where.createdById = userId;
    } else if (role === "STUDENT") {
      // Find the student's class
      const student = await prisma.student.findUnique({
        where: { userId },
      });

      if (!student || !student.classId) {
        return res.status(404).json({ message: "Student or class not found" });
      }

      where.classId = student.classId;
    } else {
      // Unknown roles see nothing
      return res.json([]);
    }

    const items = await prisma.assignment.findMany({
      where,
      orderBy: { dueDate: "asc" },
      include: {
        class: true,
        createdBy: { select: { id: true, name: true, role: true } },
      },
    });

    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load assignments" });
  }
});

// POST /api/assignments  (ADMIN + TEACHER)
router.post("/", async (req, res) => {
  const { id: userId, role } = req.user;

  if (role !== "ADMIN" && role !== "TEACHER") {
    return res.status(403).json({ message: "Only admin/teacher can create assignments" });
  }

  const { title, description, dueDate, classId } = req.body;

  if (!title || !description || !dueDate || !classId) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const classIdNum = Number(classId);
  if (isNaN(classIdNum)) {
    return res.status(400).json({ message: "Invalid classId" });
  }

  try {
    const item = await prisma.assignment.create({
      data: {
        title,
        description,
        dueDate: new Date(dueDate),
        classId: classIdNum,
        createdById: userId,
      },
    });

    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create assignment" });
  }
});

// DELETE /api/assignments/:id  (ADMIN or creator teacher)
router.delete("/:id", async (req, res) => {
  const { id: userId, role } = req.user;
  const id = Number(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ message: "Invalid id" });
  }

  try {
    const assignment = await prisma.assignment.findUnique({ where: { id } });
    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    if (role !== "ADMIN" && assignment.createdById !== userId) {
      return res
        .status(403)
        .json({ message: "You are not allowed to delete this assignment" });
    }

    await prisma.assignment.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete assignment" });
  }
});

module.exports = router;
