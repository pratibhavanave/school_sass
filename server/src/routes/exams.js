const express = require("express");
const { PrismaClient } = require("@prisma/client");
const { requireRole } = require("../middleware/auth");

const prisma = new PrismaClient();
const router = express.Router();

/**
 * GET /api/exams?classId=1
 * List exams, optionally filtered by classId
 */
router.get("/", async (req, res) => {
  const { classId } = req.query;
  const where = {};

  if (classId) {
    where.classId = parseInt(classId, 10);
  }

  const exams = await prisma.exam.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  res.json(exams);
});

/**
 * POST /api/exams
 * Body: { name, term?, subject, date?, classId? }
 * Allowed for ADMIN and TEACHER
 */
router.post("/", async (req, res) => {
  const { role } = req.user;
  if (role !== "ADMIN" && role !== "TEACHER") {
    return res
      .status(403)
      .json({ message: "Only admin/teacher can create exams" });
  }

  const { name, term, subject, date, classId } = req.body;

  if (!name || !subject) {
    return res
      .status(400)
      .json({ message: "name and subject are required" });
  }

  const data = {
    name,
    subject,
    term: term || null,
    date: date || null,
  };

  if (classId) {
    data.class = { connect: { id: parseInt(classId, 10) } };
  }

  const exam = await prisma.exam.create({ data });

  res.status(201).json(exam);
});

/**
 * PUT /api/exams/:id
 * Update basic fields of an exam
 * Allowed for ADMIN and TEACHER
 */
router.put("/:id", async (req, res) => {
  const { role } = req.user;
  if (role !== "ADMIN" && role !== "TEACHER") {
    return res
      .status(403)
      .json({ message: "Only admin/teacher can update exams" });
  }

  const id = parseInt(req.params.id, 10);
  const { name, term, subject, date } = req.body;

  const exam = await prisma.exam.findUnique({ where: { id } });
  if (!exam) {
    return res.status(404).json({ message: "Exam not found" });
  }

  const updated = await prisma.exam.update({
    where: { id },
    data: {
      name: name ?? exam.name,
      subject: subject ?? exam.subject,
      term: term ?? exam.term,
      date: date ?? exam.date,
    },
  });

  res.json(updated);
});

/**
 * DELETE /api/exams/:id
 * Deletes an exam AND its marks
 * Allowed for ADMIN and TEACHER
 */
router.delete("/:id", async (req, res) => {
  const { role } = req.user;
  if (role !== "ADMIN" && role !== "TEACHER") {
    return res
      .status(403)
      .json({ message: "Only admin/teacher can delete exams" });
  }

  const id = parseInt(req.params.id, 10);

  const exam = await prisma.exam.findUnique({ where: { id } });
  if (!exam) {
    return res.status(404).json({ message: "Exam not found" });
  }

  // First delete marks for this exam (to avoid FK constraint issues)
  await prisma.mark.deleteMany({
    where: { examId: id },
  });

  await prisma.exam.delete({
    where: { id },
  });

  res.json({ message: "Exam and its marks deleted" });
});

module.exports = router;
