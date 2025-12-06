const express = require("express");
const { PrismaClient } = require("@prisma/client");
const { requireRole } = require("../middleware/auth");

const prisma = new PrismaClient();
const router = express.Router();

// GET /api/classes  (list all classes)
router.get("/", async (req, res) => {
  const classes = await prisma.class.findMany({
    include: {
      teacher: {
        include: { user: true },
      },
      students: true,
    },
    orderBy: { id: "asc" },
  });

  res.json(
    classes.map((c) => ({
      id: c.id,
      name: c.name,
      section: c.section,
      teacherId: c.teacherId,
      teacherName: c.teacher ? c.teacher.user.name : null,
      studentsCount: c.students.length,
    }))
  );
});

// GET /api/classes/:id  (class detail / summary)
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const c = await prisma.class.findUnique({
    where: { id },
    include: {
      teacher: {
        include: { user: true },
      },
      students: {
        include: { user: true },
      },
    },
  });

  if (!c) {
    return res.status(404).json({ message: "Class not found" });
  }

  res.json({
    id: c.id,
    name: c.name,
    section: c.section,
    teacherId: c.teacherId,
    teacherName: c.teacher ? c.teacher.user.name : null,
    teacherEmail: c.teacher ? c.teacher.user.email : null,
    studentsCount: c.students.length,
  });
});

// GET /api/classes/:id/students  (used by Attendance + class detail)
router.get("/:id/students", async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const students = await prisma.student.findMany({
    where: { classId: id },
    include: { user: true, class: true },
    orderBy: { id: "asc" },
  });

  res.json(
    students.map((s) => ({
      id: s.id,
      name: s.user.name,
      email: s.user.email,
      rollNo: s.rollNo,
      classId: s.classId,
      className: s.class ? s.class.name : null,
    }))
  );
});

// POST /api/classes  (admin only - create)
router.post("/", requireRole("ADMIN"), async (req, res) => {
  const { name, section, teacherId } = req.body;

  if (!name) {
    return res.status(400).json({ message: "Name is required" });
  }

  const data = {
    name,
    section: section || null,
  };

  if (teacherId) {
    data.teacher = {
      connect: { id: parseInt(teacherId, 10) },
    };
  }

  const c = await prisma.class.create({
    data,
    include: {
      teacher: {
        include: { user: true },
      },
      students: true,
    },
  });

  res.status(201).json({
    id: c.id,
    name: c.name,
    section: c.section,
    teacherId: c.teacherId,
    teacherName: c.teacher ? c.teacher.user.name : null,
    studentsCount: c.students.length,
  });
});

// PUT /api/classes/:id  (admin only - edit)
router.put("/:id", requireRole("ADMIN"), async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { name, section, teacherId } = req.body;

  const data = {
    name,
    section: section || null,
  };

  if (teacherId) {
    data.teacher = {
      connect: { id: parseInt(teacherId, 10) },
    };
  } else {
    data.teacher = {
      disconnect: true,
    };
  }

  const c = await prisma.class.update({
    where: { id },
    data,
    include: {
      teacher: {
        include: { user: true },
      },
      students: true,
    },
  });

  res.json({
    id: c.id,
    name: c.name,
    section: c.section,
    teacherId: c.teacherId,
    teacherName: c.teacher ? c.teacher.user.name : null,
    studentsCount: c.students.length,
  });
});

// DELETE /api/classes/:id (admin only - safe delete)
router.delete("/:id", requireRole("ADMIN"), async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const studentsCount = await prisma.student.count({
    where: { classId: id },
  });

  if (studentsCount > 0) {
    return res.status(400).json({
      message: "Cannot delete class with enrolled students.",
    });
  }

  await prisma.class.delete({
    where: { id },
  });

  res.json({ message: "Class deleted" });
});

module.exports = router;
